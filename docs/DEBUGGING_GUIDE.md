# Guía de Depuración - Nuxt Lumen Scan

Esta guía te ayudará a depurar la aplicación Nuxt Lumen Scan paso a paso.

## Tabla de Contenidos

1. [Prerrequisitos](#1-prerrequisitos)
2. [Configuración de VS Code para Depuración](#2-configuración-de-vs-code-para-depuración)
3. [Nuxt DevTools](#3-nuxt-devtools)
4. [Depuración del Cliente (Browser)](#4-depuración-del-cliente-browser)
5. [Depuración de Peticiones API](#5-depuración-de-peticiones-api)
6. [Depuración del Estado (Pinia)](#6-depuración-del-estado-pinia)
7. [Depuración de Autenticación](#7-depuración-de-autenticación)
8. [Depuración de Subida de Archivos](#8-depuración-de-subida-de-archivos)
9. [Comandos Útiles](#9-comandos-útiles)
10. [Problemas Comunes y Soluciones](#10-problemas-comunes-y-soluciones)

---

## 1. Prerrequisitos

### Verificar que el backend está corriendo

```bash
# Verificar que el backend Lumen está disponible
curl http://localhost:3333/health

# O en el navegador
open http://localhost:3333/health
```

### Verificar variables de entorno

```bash
# Ver el archivo .env
cat .env

# Verificar que NUXT_PUBLIC_API_URL está configurado
grep NUXT_PUBLIC_API_URL .env
```

### Iniciar el servidor de desarrollo

```bash
npm run dev
```

El servidor debería iniciar en `http://localhost:3000` (o 3001 si el puerto 3000 está ocupado).

---

## 2. Configuración de VS Code para Depuración

### 2.1 Crear archivo de configuración launch.json

Crea el archivo `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Depurar Nuxt en Chrome",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:3000",
      "webRoot": "${workspaceFolder}",
      "sourceMapPathOverrides": {
        "webpack:///./~/*": "${workspaceFolder}/node_modules/*",
        "webpack:///./*": "${workspaceFolder}/*",
        "webpack://*": "*"
      }
    },
    {
      "name": "Depurar Nuxt en Edge",
      "type": "msedge",
      "request": "launch",
      "url": "http://localhost:3000",
      "webRoot": "${workspaceFolder}"
    },
    {
      "name": "Adjuntar a Chrome",
      "type": "chrome",
      "request": "attach",
      "port": 9222,
      "webRoot": "${workspaceFolder}"
    }
  ]
}
```

### 2.2 Usar el depurador

1. Inicia el servidor: `npm run dev`
2. En VS Code, abre el panel de depuración (Ctrl/Cmd + Shift + D)
3. Selecciona "Depurar Nuxt en Chrome"
4. Presiona F5 o el botón de play
5. Coloca breakpoints en tu código `.vue` o `.ts`

---

## 3. Nuxt DevTools

### 3.1 Acceder a DevTools

Nuxt DevTools ya está habilitado en `nuxt.config.ts`:

```typescript
devtools: {
  enabled: true
}
```

Para abrirlo:

- **Atajo de teclado**: `Shift + Alt + D` (o `Shift + Option + D` en Mac)
- **Desde el navegador**: Presiona el ícono flotante de Nuxt en la parte inferior de la pantalla

### 3.2 Pestañas útiles de DevTools

| Pestaña        | Uso                               |
| -------------- | --------------------------------- |
| **Overview**   | Vista general del proyecto        |
| **Components** | Inspeccionar árbol de componentes |
| **Pages**      | Ver rutas definidas               |
| **State**      | Inspeccionar estado de Pinia      |
| **Imports**    | Ver auto-imports disponibles      |
| **Modules**    | Módulos instalados                |
| **Timeline**   | Eventos y cambios de estado       |
| **Hooks**      | Hooks de Nuxt                     |
| **Network**    | Peticiones de red                 |

### 3.3 Inspeccionar componentes

1. Abre DevTools (`Shift + Alt + D`)
2. Ve a la pestaña "Components"
3. Selecciona cualquier componente para ver:
   - Props
   - Data/State
   - Computed properties
   - Eventos emitidos

---

## 4. Depuración del Cliente (Browser)

### 4.1 Console Logs Estructurados

El plugin de Axios ya tiene logs en desarrollo. Verás en la consola:

```
[API] POST /api/bills
[API] Auth: Bearer ***
[API] Content-Type: multipart/form-data (auto)
```

### 4.2 Agregar logs personalizados

```typescript
// En cualquier componente o composable
console.log('[DEBUG] Estado actual:', { variable })
console.table(arrayData) // Para arrays
console.dir(object, { depth: null }) // Para objetos anidados
```

### 4.3 Vue DevTools (Navegador)

Instala la extensión Vue DevTools:

- [Chrome](https://chrome.google.com/webstore/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
- [Firefox](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)

Luego:

1. Abre DevTools del navegador (F12)
2. Ve a la pestaña "Vue"
3. Inspecciona componentes, estado y eventos

### 4.4 Usar debugger statement

```typescript
// En cualquier archivo .ts o .vue
const handleUpload = async () => {
  debugger // El navegador se detendrá aquí
  const uploadData = new FormData()
  // ...
}
```

---

## 5. Depuración de Peticiones API

### 5.1 Network Tab del navegador

1. Abre DevTools (F12)
2. Ve a la pestaña "Network"
3. Filtra por "XHR" o "Fetch"
4. Haz la acción (login, subir archivo, etc.)
5. Inspecciona:
   - **Headers**: Verifica `Authorization` y `Content-Type`
   - **Payload**: Ver datos enviados
   - **Response**: Ver respuesta del servidor
   - **Timing**: Identificar cuellos de botella

### 5.2 Verificar token en peticiones

```javascript
// En la consola del navegador
localStorage.getItem('auth_token')

// Decodificar JWT (sin verificar firma)
const token = localStorage.getItem('auth_token')
if (token) {
  const payload = JSON.parse(atob(token.split('.')[1]))
  console.log('Token payload:', payload)
  console.log('Expira:', new Date(payload.exp * 1000))
}
```

### 5.3 Interceptar peticiones con breakpoints

En Chrome/Edge:

1. Network tab → Click derecho en una petición
2. "Block request URL" para simular fallos
3. O usa "Throttling" para simular conexiones lentas

---

## 6. Depuración del Estado (Pinia)

### 6.1 Inspeccionar estado actual

```javascript
// En la consola del navegador (con Vue DevTools)
// O directamente en un componente:
const authStore = useAuthStore()
console.log('Estado auth:', {
  isAuthenticated: authStore.isAuthenticated,
  token: authStore.token,
  user: authStore.user
})
```

### 6.2 Ver estado en localStorage

```javascript
// En la consola del navegador
console.log({
  token: localStorage.getItem('auth_token'),
  user: JSON.parse(localStorage.getItem('auth_user') || 'null'),
  refreshToken: localStorage.getItem('auth_refresh_token')
})
```

### 6.3 Resetear estado de autenticación

```javascript
// Limpiar manualmente desde la consola
localStorage.removeItem('auth_token')
localStorage.removeItem('auth_user')
localStorage.removeItem('auth_refresh_token')
location.reload()
```

---

## 7. Depuración de Autenticación

### 7.1 Flujo de login paso a paso

```typescript
// En composables/useAuth.ts o stores/auth.ts
// Agregar logs temporales:

async login(credentials: LoginCredentials) {
  console.log('[AUTH] Iniciando login con:', credentials.email)
  try {
    const response = await $api.post<AuthResponse>('/auth/login', credentials)
    console.log('[AUTH] Respuesta del servidor:', response.data)
    this.setAuth(response.data)
    console.log('[AUTH] Estado después de setAuth:', {
      isAuthenticated: this.isAuthenticated,
      token: this.token ? '***' : null
    })
    return response.data
  } catch (error) {
    console.error('[AUTH] Error en login:', error)
    throw error
  }
}
```

### 7.2 Verificar middleware de autenticación

```typescript
// En middleware/auth.ts - agregar logs:
export default defineNuxtRouteMiddleware((to, from) => {
  console.log('[MIDDLEWARE:auth] Navegando a:', to.path)
  console.log(
    '[MIDDLEWARE:auth] Token:',
    localStorage.getItem('auth_token') ? 'existe' : 'no existe'
  )

  // ... resto del código
})
```

### 7.3 Probar token manualmente

```bash
# Obtener el token de localStorage y probarlo
TOKEN="tu_token_aqui"
curl -H "Authorization: Bearer $TOKEN" http://localhost:3333/auth/me
```

---

## 8. Depuración de Subida de Archivos

### 8.1 Verificar FormData

```typescript
// En BillUploadForm.vue - handleUpload()
const handleUpload = async () => {
  const uploadData = new FormData()
  uploadData.append('image', selectedFile.value as Blob)

  // DEBUG: Inspeccionar FormData
  console.log('[UPLOAD] Contenido de FormData:')
  for (const [key, value] of uploadData.entries()) {
    if (value instanceof File) {
      console.log(`  ${key}: File(name=${value.name}, type=${value.type}, size=${value.size})`)
    } else {
      console.log(`  ${key}:`, value)
    }
  }

  // ...
}
```

### 8.2 Verificar headers de la petición

En Network tab, busca la petición POST a `/api/bills` y verifica:

```
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary...
Authorization: Bearer <token>
```

**⚠️ IMPORTANTE**: NO debe aparecer `Content-Type: application/json` para FormData.

### 8.3 Simular subida con curl

```bash
TOKEN=$(cat <<EOF
# Copia tu token aquí
EOF
)

curl -X POST http://localhost:3333/api/bills \
  -H "Authorization: Bearer $TOKEN" \
  -F "image=@/ruta/a/tu/imagen.jpg"
```

---

## 9. Comandos Útiles

### Desarrollo

```bash
# Iniciar servidor de desarrollo
npm run dev

# Con logs detallados
DEBUG=nuxt:* npm run dev

# Verificar tipos TypeScript
npm run typecheck

# Linting
npm run lint
npm run lint:fix

# Formatear código
npm run format
```

### Limpieza y reinicio

```bash
# Limpiar cache de Nuxt
rm -rf .nuxt .output

# Limpiar todo y reinstalar
rm -rf .nuxt .output node_modules/.cache node_modules/.vite
npm install
npm run dev
```

### Verificar puertos

```bash
# Ver qué proceso usa el puerto 3000
lsof -i :3000

# Matar proceso en un puerto
kill -9 $(lsof -t -i:3000)
```

---

## 10. Problemas Comunes y Soluciones

### Error 404 en `/_nuxt/builds/meta/dev.json`

**Causa**: El servidor de desarrollo no está corriendo o el navegador tiene cache viejo.

**Solución**:

```bash
# 1. Limpiar cache
rm -rf .nuxt .output

# 2. Reiniciar servidor
npm run dev

# 3. Hard refresh en el navegador (Cmd+Shift+R / Ctrl+Shift+R)
```

### 401 Unauthorized al subir archivos

**Causa**: Token no se envía correctamente o expiró.

**Verificación**:

```javascript
// En consola del navegador
console.log('Token:', localStorage.getItem('auth_token'))
```

**Solución**:

1. Verificar que el token existe
2. Verificar en Network tab que se envía en el header `Authorization`
3. Si expiró, hacer logout/login nuevamente

### Error "Network Error" sin respuesta

**Causa**: CORS, servidor no disponible, o timeout.

**Verificación**:

```bash
# Verificar que el backend responde
curl -v http://localhost:3333/health
```

**Solución**:

1. Verificar que el backend está corriendo
2. Verificar `NUXT_PUBLIC_API_URL` en `.env`
3. Verificar configuración CORS en el backend

### Hydration mismatch (si SSR estuviera activo)

**Causa**: Diferencias entre HTML renderizado en servidor vs cliente.

**Solución actual**: SSR está deshabilitado (`ssr: false`), lo que elimina este problema.

### Estado de Pinia no persiste

**Verificación**:

```javascript
// Después de login
console.log('Store:', useAuthStore().isAuthenticated)
console.log('localStorage:', localStorage.getItem('auth_token'))
```

**Solución**:

1. Verificar que `setAuth()` guarda en localStorage
2. Verificar que `init()` se llama al cargar la app (en el layout)

---

## Checklist de Depuración Rápida

- [ ] ¿El servidor de desarrollo está corriendo? (`npm run dev`)
- [ ] ¿El backend Lumen está disponible? (`curl http://localhost:3333/health`)
- [ ] ¿El token existe en localStorage?
- [ ] ¿El token se envía en los headers de la petición?
- [ ] ¿La petición llega al backend? (ver logs del backend)
- [ ] ¿El Content-Type es correcto para el tipo de datos?
- [ ] ¿Hay errores en la consola del navegador?
- [ ] ¿Hay errores en la terminal del servidor?

---

## Recursos Adicionales

- [Nuxt DevTools Docs](https://devtools.nuxt.com/)
- [Vue DevTools](https://devtools.vuejs.org/)
- [Chrome DevTools](https://developer.chrome.com/docs/devtools/)
- [Pinia Debugging](https://pinia.vuejs.org/core-concepts/state.html#accessing-the-state)
