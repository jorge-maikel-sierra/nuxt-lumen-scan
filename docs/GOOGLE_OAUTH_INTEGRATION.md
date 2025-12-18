# Integración de Google OAuth - Documentación

## Descripción General

Esta documentación describe la implementación completa del flujo de autenticación con Google OAuth en la aplicación Nuxt 4 (frontend) integrada con el backend AdonisJS v6.

## Arquitectura del Flujo OAuth

```
┌─────────────────┐
│  Google OAuth   │
└────────┬────────┘
         │
         ▼
┌─────────────────────┐
│ Componente Login    │
│ (GoogleLoginButton) │
└────────┬────────────┘
         │ (Redirige a backend)
         ▼
┌──────────────────────────────────┐
│ Backend: /auth/google/redirect   │
│ (AdonisJS OAuth Provider)        │
└────────┬─────────────────────────┘
         │ (Google OAuth Flow)
         ▼
┌──────────────────────────────────┐
│ Google Authorization Server      │
└────────┬─────────────────────────┘
         │ (Redirecciona con code)
         ▼
┌───────────────────────────────────┐
│ Frontend: /auth/callback?code=xxx │
│ (GoogleAuthCallback.vue)          │
└────────┬──────────────────────────┘
         │ (Envía code al backend)
         ▼
┌────────────────────────────────────────┐
│ Backend: GET /auth/google/callback     │
│ - Intercambia code por access_token    │
│ - Obtiene info del usuario de Google   │
│ - Crea o vincula cuenta en DB          │
│ - Devuelve JWT + datos del usuario     │
└────────┬───────────────────────────────┘
         │ (AuthResponse con token)
         ▼
┌─────────────────────────────────┐
│ Frontend: Guarda token + user   │
│ - authStore.setAuth(authData)   │
│ - localStorage persistence      │
│ - Redirige a /                  │
└─────────────────────────────────┘
```

## Componentes Involucrados

### 1. **GoogleLoginButton.vue** (`components/auth/GoogleLoginButton.vue`)
- Botón que inicia el flujo OAuth
- Llama a `loginWithGoogle()` del composable
- Redirige al usuario al endpoint `/auth/google/redirect` del backend

```typescript
const loginWithGoogle = () => {
  const config = useRuntimeConfig()
  const backendUrl = config.public.apiUrl || 'http://localhost:3333'
  const googleRedirectUrl = `${backendUrl}/auth/google/redirect`
  window.location.href = googleRedirectUrl
}
```

### 2. **GoogleAuthCallback.vue** (`pages/auth/callback.vue`)
- Página que recibe el callback de Google con el parámetro `code`
- Procesa la autenticación intercambiando el código con el backend
- Maneja errores y redirige según el resultado

**Características principales:**
- ✅ Captura el parámetro `code` de la URL
- ✅ Envía el código al backend: `GET /auth/google/callback?code=xxx`
- ✅ Detecta cuentas recién vinculadas (fecha de creación < 2 minutos)
- ✅ Muestra mensajes de éxito/error personalizados
- ✅ Maneja errores específicos por código HTTP
- ✅ Redirige automáticamente al login si hay error (con cuenta regresiva)
- ✅ Middleware `guest` para garantizar que no esté autenticado

### 3. **Auth Store** (`stores/auth.ts`)
Métodos relevantes para OAuth:

```typescript
/**
 * Establece los datos de autenticación
 * Maneja múltiples formatos de token (string, object, OAuth)
 */
setAuth(authData: AuthResponse)

/**
 * Actualiza datos del usuario
 */
updateUser(userData: Partial<User>)

/**
 * Logout
 */
logout()
```

### 4. **useAuth Composable** (`composables/useAuth.ts`)
Métodos relevantes:

```typescript
/**
 * Inicia el flujo OAuth con Google
 */
loginWithGoogle()

/**
 * Obtiene el perfil del usuario autenticado
 */
fetchProfile()

/**
 * Procesa callback OAuth (token JWT)
 */
handleOAuthCallback(token: string)
```

### 5. **Axios Plugin** (`plugins/axios.ts`)
- Inyecta automáticamente el Bearer token en cada petición
- Maneja refreshes de token (si aplica)
- Redirige a login en caso de 401

## Endpoint Backend Esperado

### `GET /auth/google/callback`

**Parámetros:**
- `code` (string): Código de autorización de Google

**Respuesta Exitosa (200 OK):**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "avatar": "https://...",
    "createdAt": "2025-12-17T21:00:00.000Z",
    "updatedAt": "2025-12-17T21:30:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "optional_refresh_token"
}
```

**Respuestas de Error:**
- `400 Bad Request`: Código inválido o expirado
- `401 Unauthorized`: No se pudo autenticar con Google
- `422 Unprocessable Entity`: Datos inválidos
- `500 Internal Server Error`: Error del servidor

## Flujo de Detección de Cuentas Vinculadas

La aplicación detecta si una cuenta de Google se vinculó a un perfil existente comparando la fecha de creación:

```typescript
const isNewlyLinkedAccount = (createdAt: string | undefined): boolean => {
  if (!createdAt) return false
  
  const createdTime = new Date(createdAt).getTime()
  const currentTime = new Date().getTime()
  const diffMinutes = (currentTime - createdTime) / (1000 * 60)
  
  // Si fue creada hace menos de 2 minutos, considerarla como recién vinculada
  return diffMinutes < 2
}
```

**Mensajes mostrados:**
- **Cuenta nueva:** "¡Autenticación exitosa! Bienvenido a Lumen Scan."
- **Cuenta vinculada:** "¡Acceso correcto! Tu cuenta de Google se ha vinculado a tu perfil existente."

## Manejo de Errores

La página de callback maneja los siguientes casos de error:

| Código | Mensaje | Acción |
|--------|---------|--------|
| `400` | Código inválido o expirado | Redirige a login (3s) |
| `401` | No se pudo autenticar con Google | Redirige a login (3s) |
| `422` | Datos no válidos | Redirige a login (3s) |
| `500` | Error del servidor | Redirige a login (3s) |
| Sin código | Código de autorización no recibido | Redirige a login (3s) |
| Parámetro error | Google envió un error | Redirige a login (3s) |

## Variables de Entorno Requeridas

En el backend (AdonisJS), configurar:

```env
# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/callback
```

En el frontend (Nuxt), configurar en `.env`:

```env
NUXT_PUBLIC_API_URL=http://localhost:3333
```

## Seguridad

✅ **Implementado:**
- Middleware `guest` para proteger la ruta
- Validación del código antes de enviar al backend
- Manejo seguro del token en localStorage
- Inyección automática de token en requests autenticados
- Logout en caso de token inválido (401)
- Mensajes de error no exponen detalles sensibles

## Testing

### Desarrollo Local

1. Inicia el backend en `http://localhost:3333`
2. Inicia el frontend en `http://localhost:3000`
3. En el login, haz clic en "Continuar con Google"
4. Serás redirigido al backend, que te redirige a Google
5. Autoriza la aplicación
6. Google te redirige a `http://localhost:3000/auth/callback?code=...`
7. La página procesa el callback y te redirige al dashboard

### Casos de Prueba

- ✅ Login con Google exitoso (cuenta nueva)
- ✅ Login con Google exitoso (cuenta existente vinculada)
- ✅ Error: Código inválido
- ✅ Error: Usuario rechaza autorización
- ✅ Error: Token expirado
- ✅ Error: Backend no disponible
- ✅ Verificar que el token se guarde en localStorage
- ✅ Verificar que el usuario pueda acceder a rutas protegidas
- ✅ Verificar que el logout limpie el estado correctamente

## Referencias

- [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
- [AdonisJS Social Authentication](https://docs.adonisjs.com/guides/authentication/social_authentication)
- [Nuxt Authentication](https://nuxt.com/docs/guide/security)
- [Conventional Commits](https://www.conventionalcommits.org/)
