import axios from 'axios'
import type { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios'

interface ApiErrorResponse {
  message?: string
  error?: string
  errors?: Record<string, string[]>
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

  // Interceptor de respuestas: manejar errores de autenticación
  api.interceptors.response.use(
    (response: AxiosResponse) => {
      return response
    },
    async (error: AxiosError<ApiErrorResponse>) => {
      const status = error.response?.status
      const currentPath = window.location.pathname

      if (status === 401) {
        // Solo redirigir si NO estamos en páginas de auth
        if (!currentPath.startsWith('/login') && 
            !currentPath.startsWith('/register') && 
            !currentPath.startsWith('/auth')) {
          
          localStorage.removeItem('auth_token')
          localStorage.removeItem('auth_user')
          
          // Pequeño delay para asegurar la limpieza de localStorage
          setTimeout(() => {
            window.location.href = '/login'
          }, 100)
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
