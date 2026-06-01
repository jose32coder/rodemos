# 🏍️ RODEMOS - Bitácora de Arquitectura

## 📋 Descripción del Proyecto

**Rodemos** es un sistema de gestión integral para moteros independientes y clubes de motociclismo. Proporciona herramientas para administrar perfiles de usuarios, membresías de clubes, eventos, rutas y comunidad.

## 🛠️ Stack Tecnológico

- **Frontend:** Next.js 15+ (App Router, JSX, React 19)
- **UI:** Tailwind CSS + componentes personalizados
- **Backend:** Servicios desacoplados (Capa de Services)
- **Base de Datos:** Supabase (PostgreSQL)
- **Storage:** Cloudinary (Imágenes de usuarios, eventos, rutas)
- **Autenticación:** Supabase Auth

## 🏗️ Arquitectura de Capas

```
src/
├── app/                    # Next.js App Router (páginas y layouts)
│   ├── page.js            # Landing page
│   ├── login/page.jsx     # Login
│   ├── register/page.jsx  # Register
│   ├── layout.js          # Layout principal
│   └── globals.css        # Estilos globales
├── components/             # Componentes visuales/UI (próximos)
├── services/               # Lógica de negocio (40 funciones implementadas)
│   ├── authService.js              ✅ Autenticación (5 funciones)
│   ├── profileService.js           ✅ Perfiles (7 funciones)
│   ├── groupService.js             ✅ Clubes (6 funciones)
│   ├── membershipService.js        ✅ Membresías (5 funciones)
│   ├── routeService.js             ✅ Rutas (6 funciones)
│   ├── attendanceService.js        ✅ Asistencia (5 funciones)
│   ├── notificationService.js      ✅ Notificaciones (6 funciones)
│   └── index.js                    ✅ Exportador centralizado
├── lib/                    # Configuraciones y clientes
│   └── supabase.js         # Cliente Supabase
└── styles/                 # Estilos globales
```

### Principios de Arquitectura

- **Separación clara:** UI en `components/`, lógica en `services/`, configuración en `lib/`
- **Independencia de capas:** Los services NO dependen de componentes React
- **Reutilización:** Services pueden consumirse desde API routes, webhooks o cron jobs
- **Type Safety:** Preparado para TypeScript en futuro

## ✅ Checklist de Estado

- [x] **Inicialización de repositorio**
  - [x] Next.js 15+ configurado con App Router
  - [x] Tailwind CSS integrado
  - [x] JSX habilitado
  - [x] Estructura de carpetas base creada (lib/, services/, components/)
  - [x] Cliente Supabase inicializado en src/lib/supabase.js
  - [x] Variables de entorno configuradas (.env.local)

- [x] **Backend - Servicios Core (Fase 2 - COMPLETA)**
  - [x] authService.js - Autenticación (5 funciones)
  - [x] profileService.js - Perfiles (7 funciones CRUD)
  - [x] groupService.js - Clubes (6 funciones CRUD)
  - [x] membershipService.js - Membresías (5 funciones)
  - [x] routeService.js - Rutas (6 funciones con GPS)
  - [x] attendanceService.js - Asistencia (5 funciones + stats)
  - [x] notificationService.js - Notificaciones (6 funciones)

- [x] **Frontend - Interfaces (Fase 1)**
  - [x] Página de Login (/login)
  - [x] Página de Registro (/register)
  - [x] Landing Page (Home /)
  - [ ] Cloudinary integrado

- [ ] **Seguridad y DevOps**
  - [ ] Variables de entorno configuradas
  - [ ] Middleware de autenticación
  - [ ] CORS y CSRF configurados

---

## 🔄 Cambios Realizados - Sesión Actual (FASE 2 COMPLETADA)

### ✨ Nuevos Servicios Backend Creados (7 servicios, 40 funciones)

**Autenticación:**

- `src/services/authService.js` - registerUser, loginUser, logoutUser, getCurrentUser, getCurrentSession

**Gestión de Usuarios:**

- `src/services/profileService.js` - getUserProfile, createUserProfile, updateUserProfile, updateLicenseUrl, updateBikeDocumentUrl, updateEmergencyInfo, getAllProfiles (7 funciones)

**Clubes/Grupos:**

- `src/services/groupService.js` - getAllGroups, getGroupById, createGroup, updateGroup, getUserGroups, getGroupMembers (6 funciones)
- `src/services/membershipService.js` - requestGroupMembership, approveMembership, rejectMembership, getPendingMembershipRequests, removeMember (5 funciones)

**Rutas y Control:**

- `src/services/routeService.js` - getAllRoutes, getRouteById, createRoute, updateRoute, getGroupRoutes, addRouteCoordinates (6 funciones)
- `src/services/attendanceService.js` - recordAttendance, updateAttendance, getRouteAttendance, getUserAttendanceHistory, getUserAttendanceStats (5 funciones)

**Comunicación:**

- `src/services/notificationService.js` - createNotification, getUserNotifications, getUnreadNotifications, markAsRead, markAllAsRead, deleteNotification (6 funciones)

### 📦 Base de Datos (PostgreSQL en Supabase)

**Archivo:** `database.sql` (ejecutar en Supabase SQL Editor)

- 7 tablas principales (profiles, motorcycle_groups, group_members, routes, route_coordinates, attendance, notifications)
- 3 ENUMs personalizados (user_range, route_status, attendance_status)
- Row Level Security (RLS) en todas las tablas
- Triggers automáticos para updated_at
- 12 índices optimizados para consultas frecuentes

### 🔧 Archivos Actualizados

- `src/services/authService.js` - Ahora crea perfiles automáticamente
- `src/services/index.js` - Exportador centralizado de todos los servicios
- `SETUP.md` - Documentación completa con guía de instalación

### 📋 Estructura de Capas Implementada

✅ **Capa de Configuración (lib/)**
└── supabase.js con validación de env vars

✅ **Capa de Servicios (services/) - 40 FUNCIONES**
├── authService.js (5)
├── profileService.js (7)
├── groupService.js (6)
├── membershipService.js (5)
├── routeService.js (6)
├── attendanceService.js (5)
├── notificationService.js (6)
└── index.js (exportador centralizado)

✅ **Capa de Presentación (app/ + components/)**
├── page.js (Landing Page con CTA)
├── register/page.jsx (Formulario de registro)
└── login/page.jsx (Formulario de login)

✅ **Base de Datos**
├── database.sql (schema completo con 7 tablas + RLS)
