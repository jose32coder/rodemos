# 🔐 Flujo de Autenticación y Navegación - RODEMOS

## Diagrama del Flujo

```
┌─────────────────────────────────────────────────────────────────┐
│                     USUARIO ABRE LA APP                          │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 ▼
    ┌────────────────────────────┐
    │  AuthProvider verifica     │
    │  sesión en localStorage    │
    │  (ejecuta getSession)      │
    └────────────┬───────────────┘
                 │
        ┌────────┴────────┐
        │                 │
        ▼                 ▼
  ¿Tiene sesión?    ¿Tiene sesión?
    (SÍ)              (NO)
        │                 │
        ▼                 ▼
    User != null      User = null
        │                 │
        ├─────┬───────────┤
        │     │           │
        ▼     ▼           ▼
   ¿En /login?  ¿En ruta  ¿En /login,
   o /register? protegida? /register,
        │        como      o /?
        │      /dashboard?
        │         │       │
        ▼         ▼       ▼
    REDIRECT   PERMITE  PERMITE
    A          ACCESO   ACCESO
    /dashboard │        │
              ALLOW    ALLOW
```

## 📋 Componentes Principales

### 1. **AuthProvider** (`src/lib/useAuth.js`)

```javascript
<AuthProvider>{children} // Toda la app envuelta</AuthProvider>
```

**¿Qué hace?**

- Verifica si hay sesión guardada en localStorage (Supabase por defecto)
- Escucha cambios de autenticación con `onAuthStateChange`
- Mantiene estado: `user`, `session`, `loading`, `error`
- Disponible en toda la app mediante `useAuth()`

**Cómo funciona la sesión:**

- **Con checkbox "Recuérdame" ✓:** Sesión persiste en `localStorage`
  - ✅ Al cerrar pestaña/navegador: sesión persiste
  - ✅ Al abrir nueva pestaña: usuario sigue autenticado

- **Sin checkbox (no implementado):** Sesión en `sessionStorage`
  - ❌ Al cerrar pestaña: sesión se pierde
  - ✅ Dentro de la sesión del navegador: sigue autenticado

### 2. **useProtectedRoute** (`src/lib/useProtectedRoute.js`)

```javascript
const { user, loading } = useProtectedRoute();
// Uso en páginas protegidas
```

**¿Qué hace?**

- Verifica si el usuario está autenticado
- Si NO: redirige a `/login`
- Si SÍ: permite acceso a la ruta protegida
- Si está EN `/login` y SÍ autenticado: redirige a `/dashboard`

**Rutas protegidas vs públicas:**

```javascript
// PÚBLICAS (no requieren autenticación):
const publicRoutes = ['/login', '/register', '/'];

// PROTEGIDAS (requieren autenticación):
/dashboard
/profile
/groups
/routes
```

### 3. **Dashboard** (`src/app/dashboard/page.jsx`)

```javascript
"use client";

import { useProtectedRoute } from "@/lib/useProtectedRoute";

export default function DashboardPage() {
  const { user, loading } = useProtectedRoute();

  if (loading) return <LoadingScreen />;

  // Si llega aquí: usuario ESTÁ autenticado
  return <DashboardUI user={user} />;
}
```

**¿Qué hace?**

- Página de inicio después del login
- Información del usuario
- Links a: Perfil, Grupos, Rutas, Notificaciones
- Botón de "Cerrar Sesión"

---

## 🔄 Flujo Paso a Paso

### Escenario 1: Primer acceso (sin sesión previa)

```
1. Usuario entra a http://localhost:3000
   ↓
2. Layout carga → AuthProvider se inicializa
   ↓
3. AuthProvider verifica localStorage (no hay sesión)
   ↓
4. user = null, session = null
   ↓
5. useProtectedRoute permite acceso a /
   ↓
6. Se muestra Landing Page con botones:
   - "Crear cuenta"
   - "Iniciar Sesión"
```

### Escenario 2: Hacer login

```
1. Usuario hace click en "Iniciar Sesión"
   ↓
2. Va a /login
   ↓
3. useProtectedRoute: user = null → PERMITE acceso ✓
   ↓
4. Usuario completa formulario y hace submit
   ↓
5. loginUser() → Supabase Auth procesa
   ↓
6. ✅ Login exitoso → Sesión guardada en localStorage
   ↓
7. AuthProvider dispara onAuthStateChange
   ↓
8. user != null, session != null
   ↓
9. useProtectedRoute: user != null en /login → REDIRIGE A /dashboard
   ↓
10. Dashboard cargado, usuario ve su información ✓
```

### Escenario 3: Usuario cierra navegador y reabre

```
1. Usuario cierra completamente el navegador
   ↓
2. Datos en localStorage persisten en el equipo
   ↓
3. Usuario abre navegador y va a http://localhost:3000
   ↓
4. Layout carga → AuthProvider se inicializa
   ↓
5. AuthProvider verifica localStorage
   ↓
6. 🎉 ENCUENTRA LA SESIÓN GUARDADA
   ↓
7. user != null (datos del usuario persistidos)
   ↓
8. useProtectedRoute redirige automáticamente a /dashboard
   ↓
9. ✅ Usuario accede sin volver a hacer login
```

### Escenario 4: Usuario intenta acceder directamente a /login estando autenticado

```
1. Usuario abre http://localhost:3000/login
   ↓
2. useProtectedRoute en página de login verifica: user != null
   ↓
3. usuario está autenticado EN /login
   ↓
4. → REDIRIGE AUTOMÁTICAMENTE A /dashboard
   ↓
5. Usuario no puede volver atrás al login mientras esté autenticado ✓
```

### Escenario 5: Usuario hace logout

```
1. Usuario hace click en "Cerrar Sesión" en dashboard
   ↓
2. logoutUser() → Supabase Auth limpia sesión
   ↓
3. localStorage se BORRA
   ↓
4. AuthProvider dispara onAuthStateChange (SIGNED_OUT)
   ↓
5. user = null, session = null
   ↓
6. useProtectedRoute redirige a /login
   ↓
7. Sesión completamente cerrada ✓
```

### Escenario 6: Token expirado (después de 1 hora)

```
1. Usuario autenticado en /dashboard
   ↓
2. Token JWT expira (después de 1 hora por defecto en Supabase)
   ↓
3. Supabase intenta refrescar automáticamente el token
   ↓
4. Si hay refresh token válido: obtiene nuevo token
   ↓
5. AuthProvider dispara onAuthStateChange (TOKEN_REFRESHED)
   ↓
6. user sigue siendo válido ✓
   ↓
7. Usuario continúa navegando SIN interrupciones
```

---

## 🔧 Flujo Técnico de Autenticación

### Cuando se carga la app (`useAuth`)

```javascript
useEffect(() => {
  // 1. Obtener sesión inicial
  const { data: { session } } = await supabase.auth.getSession();
  setSession(session);
  setUser(session?.user || null);

  // 2. Escuchar cambios en tiempo real
  const { data: listener } = supabase.auth.onAuthStateChange((event, newSession) => {
    // SIGNED_IN, SIGNED_OUT, TOKEN_REFRESHED, USER_UPDATED
    setSession(newSession);
    setUser(newSession?.user || null);
  });

  return () => listener.subscription.unsubscribe();
}, []);
```

### Cuando usuario hace login

```javascript
const result = await loginUser(email, password);

// ↓ Supabase procesa:
// 1. Verifica email + password en auth.users
// 2. Genera JWT token
// 3. Genera refresh token
// 4. Guarda en localStorage:
//    - supabase.auth.token → JWT con exp de 1 hora
//    - supabase.auth.refresh_token → para renovar token
// 5. Dispara onAuthStateChange('SIGNED_IN', session)

// ↓ AuthProvider actualiza:
setSession(session); // Usuario autenticado
setUser(session.user); // Datos del usuario
```

### Cuando usuario cierra sesión

```javascript
const result = await logoutUser();

// ↓ Supabase procesa:
// 1. Invalida el token en el servidor
// 2. BORRA localStorage
// 3. Dispara onAuthStateChange('SIGNED_OUT', null)

// ↓ AuthProvider actualiza:
setSession(null);
setUser(null);
// → useProtectedRoute redirige a /login
```

---

## 📊 Estado de la App en Cada Escenario

| Escenario                         | `user`             | `session` | `localStorage` | Ubicación                    | Comportamiento                                 |
| --------------------------------- | ------------------ | --------- | -------------- | ---------------------------- | ---------------------------------------------- |
| Nuevo usuario                     | `null`             | `null`    | ❌ vacío       | `/`                          | Landing visible, puede ir a /login o /register |
| En /login                         | `null`             | `null`    | ❌ vacío       | `/login`                     | Página de login visible                        |
| Haciendo login                    | `null`             | `null`    | ❌ vacío       | `/login`                     | Enviando formulario...                         |
| Login exitoso                     | `{id, email, ...}` | `{...}`   | ✅ sesión      | `/dashboard` (auto-redirige) | Dashboard visible                              |
| Navegador cerrado (sesión activa) | `{...}`            | `{...}`   | ✅ persiste    | `/dashboard`                 | Usuario vuelve autenticado                     |
| Intenta /login autenticado        | `{...}`            | `{...}`   | ✅ sesión      | `/login` → `/dashboard`      | Redirige automáticamente                       |
| Después de logout                 | `null`             | `null`    | ❌ borrado     | `/login`                     | Vuelve a página de login                       |

---

## 🛡️ Seguridad Implementada

✅ **Protección de Rutas**

- Las rutas protegidas (`/dashboard`, etc) redirigen a `/login` si no hay sesión
- Las rutas de auth (`/login`, `/register`) redirigen a `/dashboard` si ya hay sesión

✅ **Persistencia de Sesión**

- Sesión se guarda en `localStorage` (Supabase por defecto)
- Persiste entre cierres de navegador
- Se limpia automáticamente al hacer logout

✅ **Tokens JWT**

- Token de acceso (1 hora de expiración)
- Token de refresco (7 días de expiración, por defecto en Supabase)
- Supabase renueva automáticamente antes de expirar

✅ **Validación Backend**

- Todas las solicitudes a Supabase verifican el JWT
- Row Level Security (RLS) protege datos por usuario
- Supabase rechaza solicitudes sin token válido

---

## 💡 Casos de Uso

### ✅ "Quiero que mi usuario se mantenga conectado aunque cierre el navegador"

**Ya funciona por defecto.**

- Supabase guarda sesión en `localStorage`
- Al reabrír, `AuthProvider` restaura la sesión
- Usuario vuelve autenticado automáticamente

### ✅ "Quiero cerrar sesión al cerrar el navegador (sin checkbox)"

**Necesita cambio (no implementado aún):**

```javascript
// En supabase.js, usar sessionStorage en lugar de localStorage
// (Por defecto Supabase usa localStorage)

// O implementar un callback que borre localStorage al cerrar:
useEffect(() => {
  const handleBeforeUnload = () => {
    localStorage.removeItem("supabase.auth.token");
  };
  window.addEventListener("beforeunload", handleBeforeUnload);
  return () => window.removeEventListener("beforeunload", handleBeforeUnload);
}, []);
```

### ✅ "Quiero mostrar un modal si el token expiró"

**Necesita implementación:**

```javascript
const { user, loading, error } = useAuth();

useEffect(() => {
  if (error?.message.includes("token")) {
    showTokenExpiredModal();
    // Redirigir a /login después de 5 segundos
  }
}, [error]);
```

---

## 📝 Resumen de Archivos

| Archivo                | Propósito                       | Ubicación            |
| ---------------------- | ------------------------------- | -------------------- |
| `useAuth.js`           | AuthProvider + contexto de auth | `src/lib/`           |
| `useProtectedRoute.js` | Hook para proteger rutas        | `src/lib/`           |
| `layout.js`            | Envuelve app con AuthProvider   | `src/app/`           |
| `login/page.jsx`       | Formulario de login             | `src/app/login/`     |
| `register/page.jsx`    | Formulario de registro          | `src/app/register/`  |
| `dashboard/page.jsx`   | Dashboard autenticado           | `src/app/dashboard/` |
| `authService.js`       | Funciones de auth backend       | `src/services/`      |

---

## 🚀 Próximos Pasos

1. **Probar el flujo completo**
   - Registrar usuario
   - Hacer login
   - Navegar a /dashboard
   - Cerrar navegador y verificar que sesión persiste

2. **Crear páginas protegidas adicionales**
   - `/profile` - Editar perfil
   - `/groups` - Listar grupos
   - `/routes` - Listar rutas
   - Todas protegidas con `useProtectedRoute`

3. **Agregar refresh de token automático**
   - Ya lo hace Supabase por defecto
   - Solo verificar en logs si se dispara `TOKEN_REFRESHED`

4. **Implementar opciones avanzadas**
   - Modal de sesión expirada
   - Opción "Recuérdame" configurable
   - 2FA (Two-Factor Authentication)

---

**Última actualización:** 1 de Junio de 2026
