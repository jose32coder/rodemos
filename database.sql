-- ============================================================================
-- RODEMOS: Schema SQL para Supabase PostgreSQL
--
-- Este archivo contiene todas las tablas necesarias para el sistema
-- de gestión de moteros independientes y clubes.
--
-- Ejecuta todas estas queries en el SQL Editor de Supabase
-- ============================================================================

-- ============================================================================
-- 1. TABLA: PROFILES (Perfiles de Usuarios)
-- ============================================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name VARCHAR(255) NOT NULL,
  blood_type VARCHAR(3),
  emergency_contact_name VARCHAR(255),
  emergency_contact_phone VARCHAR(20),
  license_url TEXT,
  bike_document_url TEXT,
  is_global_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 2. TABLA: MOTORCYCLE_GROUPS (Clubes/Grupos de Moteros)
-- ============================================================================
CREATE TABLE IF NOT EXISTS motorcycle_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  logo_url TEXT,
  created_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 3. TABLA: GROUP_MEMBERS (Membresías en Grupos)
-- ============================================================================
-- user_range: tipo ENUM para roles (rider, co-rider, admin, observer, etc)
CREATE TYPE user_range AS ENUM (
  'rider',
  'co-rider',
  'admin',
  'observer',
  'moderator'
);

CREATE TABLE IF NOT EXISTS group_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES motorcycle_groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  range user_range DEFAULT 'rider',
  is_approved BOOLEAN DEFAULT FALSE,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(group_id, user_id)
);

-- ============================================================================
-- 4. TABLA: ROUTES (Rutas de Viajes)
-- ============================================================================
-- route_status: ENUM para estados (scheduled, ongoing, completed, cancelled)
CREATE TYPE route_status AS ENUM (
  'scheduled',
  'ongoing',
  'completed',
  'cancelled'
);

CREATE TABLE IF NOT EXISTS routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  start_point VARCHAR(255) NOT NULL,
  end_point VARCHAR(255) NOT NULL,
  start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  status route_status DEFAULT 'scheduled',
  created_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  group_id UUID REFERENCES motorcycle_groups(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 5. TABLA: ROUTE_COORDINATES (Coordenadas de Rutas)
-- ============================================================================
CREATE TABLE IF NOT EXISTS route_coordinates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id UUID NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  latitude FLOAT8 NOT NULL,
  longitude FLOAT8 NOT NULL,
  stop_order INT4 NOT NULL,
  stop_name VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- 6. TABLA: ATTENDANCE (Control de Asistencia)
-- ============================================================================
-- attendance_status: ENUM para estados (present, absent, cancelled, pending)
CREATE TYPE attendance_status AS ENUM (
  'present',
  'absent',
  'cancelled',
  'pending'
);

CREATE TABLE IF NOT EXISTS attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id UUID NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status attendance_status DEFAULT 'pending',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(route_id, user_id)
);

-- ============================================================================
-- 7. TABLA: NOTIFICATIONS (Notificaciones)
-- ============================================================================
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- ============================================================================

-- Índices en group_members para búsquedas rápidas
CREATE INDEX IF NOT EXISTS idx_group_members_group_id ON group_members(group_id);
CREATE INDEX IF NOT EXISTS idx_group_members_user_id ON group_members(user_id);
CREATE INDEX IF NOT EXISTS idx_group_members_approval ON group_members(is_approved);

-- Índices en routes para búsquedas por grupo
CREATE INDEX IF NOT EXISTS idx_routes_group_id ON routes(group_id);
CREATE INDEX IF NOT EXISTS idx_routes_created_by ON routes(created_by);
CREATE INDEX IF NOT EXISTS idx_routes_status ON routes(status);

-- Índices en route_coordinates para búsquedas rápidas
CREATE INDEX IF NOT EXISTS idx_route_coordinates_route_id ON route_coordinates(route_id);

-- Índices en attendance para búsquedas
CREATE INDEX IF NOT EXISTS idx_attendance_route_id ON attendance(route_id);
CREATE INDEX IF NOT EXISTS idx_attendance_user_id ON attendance(user_id);
CREATE INDEX IF NOT EXISTS idx_attendance_status ON attendance(status);

-- Índices en notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) - Seguridad
-- ============================================================================

-- Habilitar RLS en todas las tablas
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE motorcycle_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE route_coordinates ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- POLICIES: PROFILES
-- Usuarios pueden leer su propio perfil
CREATE POLICY "Users can read own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Usuarios pueden actualizar su propio perfil
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Los administradores pueden leer todos los perfiles
CREATE POLICY "Admins can read all profiles" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND is_global_admin = TRUE
    )
  );

-- POLICIES: GROUP_MEMBERS
-- Usuarios miembros pueden leer miembros de sus grupos
CREATE POLICY "Members can read group members" ON group_members
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM group_members gm
      WHERE gm.group_id = group_members.group_id
      AND gm.user_id = auth.uid()
      AND gm.is_approved = TRUE
    )
  );

-- POLICIES: NOTIFICATIONS
-- Usuarios solo pueden leer sus propias notificaciones
CREATE POLICY "Users can read own notifications" ON notifications
  FOR SELECT USING (auth.uid() = user_id);

-- Usuarios solo pueden ver sus notificaciones como leídas
CREATE POLICY "Users can update own notifications" ON notifications
  FOR UPDATE USING (auth.uid() = user_id);

-- ============================================================================
-- TRIGGERS Y FUNCIONES
-- ============================================================================

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para profiles
CREATE TRIGGER update_profiles_timestamp
BEFORE UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Trigger para motorcycle_groups
CREATE TRIGGER update_motorcycle_groups_timestamp
BEFORE UPDATE ON motorcycle_groups
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Trigger para routes
CREATE TRIGGER update_routes_timestamp
BEFORE UPDATE ON routes
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Trigger para group_members
CREATE TRIGGER update_group_members_timestamp
BEFORE UPDATE ON group_members
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Trigger para attendance
CREATE TRIGGER update_attendance_timestamp
BEFORE UPDATE ON attendance
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- ============================================================================
-- NOTAS FINALES
-- ============================================================================
--
-- 1. Las tablas profiles, motorcycle_groups, etc, están configuradas con
--    Row Level Security (RLS) para máxima seguridad.
--
-- 2. Las políticas de RLS aseguran que los usuarios solo puedan acceder
--    a información que les corresponde.
--
-- 3. Los triggers aseguran que los timestamps updated_at se actualicen
--    automáticamente en cada cambio.
--
-- 4. Los índices están optimizados para las consultas más comunes.
--
-- ============================================================================
