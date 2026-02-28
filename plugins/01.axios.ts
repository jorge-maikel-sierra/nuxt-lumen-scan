import axios from 'axios'
import type { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios'

interface ApiErrorResponse {
  message?: string
  error?: string
  errors?: Record<string, string[]>
}

/**
 * Convierte un string de snake_case a camelCase
 * Ejemplo: "claim_type" → "claimType", "created_at" → "createdAt"
 */
function toCamelCase(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
}

/**
 * Convierte recursivamente todas las keys de un objeto de snake_case a camelCase.
 * Maneja objetos anidados, arrays y valores primitivos.
 * Preserva valores null, undefined y tipos no-objeto sin modificación.
 */
function snakeToCamelDeep(data: unknown): unknown {
  if (data === null || data === undefined) return data
  if (Array.isArray(data)) return data.map(snakeToCamelDeep)
  if (typeof data === 'object' && !(data instanceof Date)) {
    const result: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
      result[toCamelCase(key)] = snakeToCamelDeep(value)
    }
    return result
  }
  return data
}

/**
 * Plugin de Axios para Nuxt
 * Configura una instancia de Axios con interceptores para:
 * - Adjuntar automáticamente el token Bearer a todas las peticiones
 * - Manejar correctamente peticiones con FormData (multipart/form-data)
 * - Manejar errores de autenticación
 */
// @ts-ignore - defineNuxtPlugin es proporcionado por Nuxt
export default defineNuxtPlugin(() => {
  // @ts-ignore - useRuntimeConfig es proporcionado por Nuxt
  const config = useRuntimeConfig()

  // Crear instancia de Axios
  // NO establecer Content-Type aquí para permitir que FormData funcione correctamente
  const api: AxiosInstance = axios.create({
    baseURL: config.public.apiUrl as string,
    timeout: 30000,
    headers: {
      Accept: 'application/json'
    }
  })

  // Interceptor de peticiones: adjuntar token Bearer y manejar Content-Type
  api.interceptors.request.use(
    (requestConfig: InternalAxiosRequestConfig) => {
      const token = localStorage.getItem('auth_token')

      if (token) {
        requestConfig.headers.Authorization = `Bearer ${token}`
      }

      // Manejar Content-Type según el tipo de datos
      if (requestConfig.data instanceof FormData) {
        // IMPORTANTE: Para FormData, eliminamos explícitamente el Content-Type
        // El navegador lo establecerá automáticamente con el boundary correcto
        // Usamos múltiples métodos para asegurar que se elimine
        requestConfig.headers.delete('Content-Type')
        if (requestConfig.headers['Content-Type']) {
          delete requestConfig.headers['Content-Type']
        }
        // También eliminar de la configuración común si existe
        if (requestConfig.headers.common) {
          delete (requestConfig.headers.common as Record<string, unknown>)['Content-Type']
        }
      } else {
        requestConfig.headers['Content-Type'] = 'application/json'
      }

      return requestConfig
    },
    (error: AxiosError) => {
      console.error('API Request Error:', error)
      return Promise.reject(error)
    }
  )

  // Interceptor de respuestas: transformar snake_case → camelCase y manejar errores
  api.interceptors.response.use(
    (response: AxiosResponse) => {
      // No transformar respuestas binarias (Blob, ArrayBuffer, etc.)
      if (
        response.config.responseType === 'blob' ||
        response.config.responseType === 'arraybuffer'
      ) {
        return response
      }

      // Transformar keys de snake_case a camelCase en toda la respuesta
      // El backend AdonisJS v6 usa SnakeCaseNamingStrategy por defecto
      if (response.data && typeof response.data === 'object') {
        response.data = snakeToCamelDeep(response.data)
      }
      return response
    },
    async (error: AxiosError<ApiErrorResponse>) => {
      const status = error.response?.status
      const currentPath = window.location.pathname

      if (status === 401) {
        // Solo redirigir si NO estamos en páginas de auth
        if (
          !currentPath.startsWith('/login') &&
          !currentPath.startsWith('/register') &&
          !currentPath.startsWith('/auth')
        ) {
          localStorage.removeItem('auth_token')
          localStorage.removeItem('auth_user')

          // Pequeño delay para asegurar la limpieza de localStorage
          setTimeout(() => {
            window.location.href = '/login'
          }, 100)
        }
      }

      if (status === 403) {
        // Límite mensual del plan gratuito u otro error de permisos.
        // IMPORTANTE: NO reescribir el response.data completo porque el backend
        // puede incluir datos útiles (claim creado, pdfUrl, redirectAfterDownload)
        // que los componentes necesitan para manejar el flujo correctamente.
        const serverMsg = error.response?.data?.message || ''
        const isLimitError =
          serverMsg.toLowerCase().includes('limit') ||
          serverMsg.toLowerCase().includes('límite') ||
          serverMsg.toLowerCase().includes('plan') ||
          serverMsg.toLowerCase().includes('suscripción') ||
          serverMsg.toLowerCase().includes('subscription')

        if (isLimitError || !serverMsg) {
          // Solo inyectar/actualizar el campo `message` sin destruir el resto del payload
          if (error.response && error.response.data) {
            const existingData = error.response.data as Record<string, unknown>
            existingData['message'] =
              'Has alcanzado el límite del plan gratuito. Actualiza tu plan para continuar.'
          } else if (error.response) {
            ;(error.response as { data: ApiErrorResponse }).data = {
              message:
                'Has alcanzado el límite del plan gratuito. Actualiza tu plan para continuar.'
            }
          }
        }
      }

      return Promise.reject(error)
    }
  )

  return {
    provide: {
      api
    }
  }
})

// Tipos para TypeScript
// @ts-ignore - #app es un módulo virtual de Nuxt
declare module '#app' {
  interface NuxtApp {
    $api: AxiosInstance
  }
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $api: AxiosInstance
  }
}
