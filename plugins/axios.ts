import axios, { type AxiosInstance } from 'axios'

/**
 * Plugin de Axios para Nuxt
 * Configura una instancia de Axios con interceptores para:
 * - Adjuntar automáticamente el token Bearer a todas las peticiones
 * - Manejar errores de autenticación
 */
// @ts-ignore - defineNuxtPlugin es proporcionado por Nuxt
export default defineNuxtPlugin(() => {
  // @ts-ignore - useRuntimeConfig es proporcionado por Nuxt
  const config = useRuntimeConfig()

  // Crear instancia de Axios
  const api: AxiosInstance = axios.create({
    baseURL: config.public.apiUrl || 'http://localhost:3333',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    timeout: 30000
  })

  // Interceptor de peticiones: adjuntar token Bearer
  api.interceptors.request.use(
    requestConfig => {
      // Obtener el store dentro del interceptor
      // @ts-ignore - useAuthStore es proporcionado por Pinia/Nuxt
      const authStore = useAuthStore()
      const token = authStore.token

      if (token && requestConfig.headers) {
        requestConfig.headers.Authorization = `Bearer ${token}`
      }

      return requestConfig
    },
    error => {
      return Promise.reject(error)
    }
  )

  // Interceptor de respuestas: manejar errores de autenticación
  api.interceptors.response.use(
    response => {
      return response
    },
    error => {
      // Si el error es 401 (No autorizado), limpiar la sesión
      if (error.response?.status === 401) {
        // @ts-ignore - useAuthStore es proporcionado por Pinia/Nuxt
        const authStore = useAuthStore()
        authStore.logout()

        // Redirigir al login si no estamos ya ahí
        if (import.meta.client) {
          // @ts-ignore - useRoute y navigateTo son proporcionados por Nuxt
          const route = useRoute()
          if (route.path !== '/login') {
            // @ts-ignore - navigateTo es proporcionado por Nuxt
            navigateTo('/login')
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
