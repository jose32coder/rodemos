# 🧪 Guía Rápida de Prueba - Flujo Completo

## ✅ Requisitos Previos

Antes de probar, asegúrate de:

1. ✅ Supabase proyecto creado y configurado
2. ✅ `.env.local` con credenciales de Supabase
3. ✅ Base de datos creada (ejecutar `database.sql`)
4. ✅ Terminal: `npm install` completado
5. ✅ Server: `npm run dev` ejecutándose

---

## 🧪 Test 1: Registro de Usuario

### Paso 1: Abrir página de registro

```
1. http://localhost:3000/register
2. Deberías ver formulario de registro
```

### Paso 2: Completar formulario

```
Nombre Completo:     Juan Pérez
Email:               juan@example.com
Contraseña:          Password123
Confirmar:           Password123
```

### Paso 3: Hacer click en "Registrarse"

```
Esperado:
✅ Mensaje verde: "¡Registro exitoso! Iniciando sesión automáticamente..."
✅ Después de 2 segundos → redirige a /dashboard automáticamente
✅ Dashboard cargado con email del usuario
```

**Si no funciona:**

- ❌ Verifica que Supabase esté conectado (revisa console del navegador)
- ❌ Comprueba que .env.local tiene credenciales correctas
- ❌ Revisa que la tabla `profiles` existe en Supabase

---

## 🧪 Test 2: Login

### Paso 1: Ir a página de login

```
1. http://localhost:3000/login
2. Deberías ver formulario de login
```

### Paso 2: Ingresar credenciales

```
Email:      juan@example.com
Contraseña: Password123
```

### Paso 3: Hacer click en "Iniciar Sesión"

```
Esperado:
✅ Mensaje verde: "¡Inicio de sesión exitoso! Redirigiendo al dashboard..."
✅ Después de 1 segundo → redirige a /dashboard automáticamente
✅ Dashboard muestra: Email del usuario
```

**Si no funciona:**

- ❌ Verifica credenciales
- ❌ Revisa console: `console.log(result)` en login
- ❌ Comprueba que Supabase Auth permite login

---

## 🧪 Test 3: Protección de Rutas

### Test 3a: No autenticado intenta acceder a /dashboard

```
1. Logout (si estabas autenticado)
2. Ir a http://localhost:3000/dashboard
3. Esperado:
   ✅ Redirige automáticamente a /login
   ✅ Mensaje de protección (si hay)
```

### Test 3b: Autenticado intenta volver a /login

```
1. Login con juan@example.com
2. Ir a http://localhost:3000/login
3. Esperado:
   ✅ Redirige automáticamente a /dashboard
   ✅ NO puede quedarse en /login
```

**Si no funciona:**

- ❌ Verifica que useProtectedRoute está en dashboard/page.jsx
- ❌ Comprueba que AuthProvider envuelve toda la app
- ❌ Revisa console para errores de redireccionamiento

---

## 🧪 Test 4: Persistencia de Sesión

### Paso 1: Login normal

```
1. http://localhost:3000/login
2. Haz login con juan@example.com / Password123
3. Redirige a /dashboard ✅
```

### Paso 2: Cerrar navegador COMPLETAMENTE

```
1. Click en X para cerrar el navegador
2. Cerrar TODAS las pestañas
3. Esperar 5 segundos
```

### Paso 3: Reabrír navegador

```
1. Abrir navegador nuevamente
2. Ir a http://localhost:3000
3. Esperado:
   ✅ LoadingScreen "Cargando tu sesión..."
   ✅ Después: Redirige automáticamente a /dashboard
   ✅ Sesión sigue activa (usuario no necesita login nuevamente)
```

**Si no funciona:**

- ❌ localStorage podría estar deshabilitado
- ❌ Supabase podría no estar guardando sesión correctamente
- ❌ Revisa DevTools → Application → localStorage → supabase.auth.token

---

## 🧪 Test 5: Logout

### Paso 1: Estar en dashboard autenticado

```
1. Haz login normalmente
2. Estás en /dashboard ✅
```

### Paso 2: Click en "Cerrar Sesión"

```
1. Botón rojo "Cerrar Sesión" (arriba derecha)
2. Click
3. Esperado:
   ✅ Redirige a /login
   ✅ localStorage está vacío (revisa DevTools)
   ✅ Si intentas /dashboard: redirige a /login
```

**Si no funciona:**

- ❌ Comprueba que logoutUser() está siendo llamado
- ❌ Revisa console para errores
- ❌ Verifica que router.push('/login') se ejecuta

---

## 🔧 Debugging: Verificar Estado

### En la Console del Navegador (F12)

**Ver sesión actual:**

```javascript
// En console:
const {
  data: { session },
} = await supabase.auth.getSession();
console.log(session);
```

**Ver usuario actual:**

```javascript
// En console:
const {
  data: { user },
} = await supabase.auth.getUser();
console.log(user);
```

**Ver localStorage:**

```javascript
// En console:
localStorage.getItem("supabase.auth.token");
localStorage.getItem("supabase.auth.refresh_token");
```

**Limpiar localStorage manualmente:**

```javascript
// Si localStorage está corrupto:
localStorage.clear();
// Luego recarga la página
```

---

## 📊 Estado Esperado en Cada Página

| Página        | No Autenticado       | Autenticado              | Resultado                   |
| ------------- | -------------------- | ------------------------ | --------------------------- |
| `/` (landing) | ✅ Permitido         | ✅ Permitido             | Muestra landing con botones |
| `/login`      | ✅ Permitido         | ❌ Redirige a /dashboard | Login si no autenticado     |
| `/register`   | ✅ Permitido         | ❌ Redirige a /dashboard | Registro si no autenticado  |
| `/dashboard`  | ❌ Redirige a /login | ✅ Permitido             | Dashboard si autenticado    |

---

## 🚨 Errores Comunes

### ❌ "Error: NEXT_PUBLIC_SUPABASE_URL is required"

**Solución:**

- Asegúrate que `.env.local` existe
- Reinicia server: `npm run dev`

### ❌ "Relational database failed" (Error al crear perfil)

**Solución:**

- Tabla `profiles` no existe
- Ejecuta `database.sql` en Supabase SQL Editor

### ❌ "Invalid login credentials"

**Solución:**

- Email/contraseña incorrectos
- Usuario no existe en Supabase Auth
- Reintentar registro

### ❌ "No redirige a /dashboard"

**Solución:**

- Comprueba que router.push() está en login/page.jsx
- Verifica que useRouter está importado: `import { useRouter } from 'next/navigation'`
- Revisa console para errores

### ❌ "localStorage vacío después de login"

**Solución:**

- Supabase debe estar configurado correctamente
- Verifica NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY
- Revisa que no hay CORS bloqueando

### ❌ "Redirige a /login incluso autenticado"

**Solución:**

- AuthProvider podría no estar envolviendo la app
- Comprueba layout.js tiene `<AuthProvider>{children}</AuthProvider>`
- Recarga página completamente (Ctrl+Shift+R)

---

## ✅ Checklist de Verificación

Después de probar, marca lo que funciona:

- [ ] Puedo registrar un usuario nuevo
- [ ] Recibo confirmación de registro exitoso
- [ ] Soy redirigido a /dashboard automáticamente
- [ ] El dashboard muestra mi email
- [ ] Puedo hacer logout
- [ ] Logout me envía a /login
- [ ] localStorage está vacío después de logout
- [ ] Cierro navegador completamente
- [ ] Reabrío y sigo autenticado
- [ ] Intento ir a /login estando autenticado → me redirige a /dashboard
- [ ] Logout y luego intento /dashboard → redirige a /login

---

## 📞 Si Algo No Funciona

1. **Revisar console del navegador (F12)**
   - Errores de JavaScript
   - Errores de red (Supabase)
   - Logs de `console.log()`

2. **Revisar terminal (npm run dev)**
   - Errores al compilar
   - Warnings de Next.js
   - Logs del servidor

3. **Revisar Supabase Dashboard**
   - ¿Credenciales correctas?
   - ¿Tabla profiles existe?
   - ¿Row Level Security configurada?

4. **Limpiar cache**
   - DevTools → Clearing site data
   - O borrar `.next` folder y `npm run dev` nuevamente

---

**¡Buena suerte con las pruebas! 🚀**
