import { defineStore } from 'pinia'
import type { User, LoginCredentials, RegisterData, AuthResponse, AuthState } from '~/types/auth'
import { useSubscriptionStore } from '~/stores/subscription'

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    token: null,
    refreshToken: null,
    isAuthenticated: false
  }),

  getters: {
    /**
     * Verifica si el usuario está autenticado
     */
    isLoggedIn: (state): boolean => {
      return state.isAuthenticated && !!state.token
    },

    /**
     * Obtiene el nombre del usuario
     */
    userName: (state): string => {
      return state.user?.fullName || 'Usuario'
    },

    /**
     * Obtiene el email del usuario
     */
    userEmail: (state): string => {
      return state.user?.email || ''
    }
  },

  actions: {
    /**
     * Inicializa el store desde localStorage
     */
    init() {
      if (import.meta.client) {
        try {
          const storedToken = localStorage.getItem('auth_token')
          const storedUser = localStorage.getItem('auth_user')
          const storedRefreshToken = localStorage.getItem('auth_refresh_token')

          // Validar que los valores no sean null, undefined o "undefined" como string
          if (storedToken && storedUser && storedUser !== 'undefined' && storedUser !== 'null') {
            this.token = storedToken
            this.refreshToken = storedRefreshToken || null
            this.user = JSON.parse(storedUser)
            this.isAuthenticated = true
          }
        } catch (error) {
          // Si hay error al parsear, limpiar localStorage
          console.error('Error al inicializar auth store:', error)
          localStorage.removeItem('auth_token')
          localStorage.removeItem('auth_user')
          localStorage.removeItem('auth_refresh_token')
        }
      }
    },

    /**
     * Establece los datos de autenticación
     */
    setAuth(authData: AuthResponse) {
      // Extraer el token - puede venir como string directo o como objeto
      let tokenValue: string | null = null

      if (typeof authData.token === 'string') {
        // Token viene como string directo
        tokenValue = authData.token
      } else if (authData.token && typeof authData.token === 'object') {
        // Token viene como objeto, extraer el valor
        const tokenObj = authData.token as unknown as Record<string, unknown>

        // Buscar en diferentes propiedades posibles
        if (typeof tokenObj.value === 'string') {
          // Formato: { type: 'Bearer', value: 'token...' }
          tokenValue = tokenObj.value
        } else if (typeof tokenObj.token === 'string') {
          // Formato: { token: 'token...' }
          tokenValue = tokenObj.token
        } else if (typeof tokenObj.access_token === 'string') {
          // Formato OAuth: { access_token: 'token...' }
          tokenValue = tokenObj.access_token
        } else if (typeof tokenObj.accessToken === 'string') {
          // Formato OAuth convertido a camelCase por el interceptor
          tokenValue = tokenObj.accessToken
        }
      }

      if (!tokenValue) {
        console.error('Error: No se pudo extraer un token válido')
        return
      }

      this.user = authData.user
      this.token = tokenValue
      this.refreshToken = authData.refreshToken || null
      this.isAuthenticated = true

      // Guardar en localStorage
      if (import.meta.client) {
        localStorage.setItem('auth_token', tokenValue)
        localStorage.setItem('auth_user', JSON.stringify(authData.user))
        if (authData.refreshToken) {
          localStorage.setItem('auth_refresh_token', authData.refreshToken)
        }
      }
    },

    /**
     * Realiza el login
     */
    async login(credentials: LoginCredentials): Promise<AuthResponse> {
      const { $api } = useNuxtApp()

      try {
        const response = await $api.post<AuthResponse>('/auth/login', credentials)

        this.setAuth(response.data)

        // Cargar estado de suscripción tras login exitoso
        try {
          const subscriptionStore = useSubscriptionStore()
          await subscriptionStore.fetchSubscription()
        } catch {
          // No bloquear login si la suscripción falla
        }

        return response.data
      } catch (error: unknown) {
        console.error('Error en login:', error)
        const errorMessage =
          (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Error al iniciar sesión'
        throw new Error(errorMessage)
      }
    },

    /**
     * Registra un nuevo usuario
     */
    async register(data: RegisterData): Promise<AuthResponse> {
      const { $api } = useNuxtApp()

      try {
        // 1. Crear el usuario (POST /users solo devuelve el user, sin token)
        await $api.post('/users', data)

        // 2. Login automático para obtener el token
        return await this.login({ email: data.email, password: data.password })
      } catch (error: unknown) {
        const errorMessage =
          (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Error al registrar usuario'
        throw new Error(errorMessage)
      }
    },

    /**
     * Cierra la sesión
     */
    logout() {
      this.user = null
      this.token = null
      this.refreshToken = null
      this.isAuthenticated = false

      // Resetear estado de suscripción
      try {
        const subscriptionStore = useSubscriptionStore()
        subscriptionStore.reset()
      } catch {
        // Ignorar si el store no está disponible
      }

      // Limpiar localStorage
      if (import.meta.client) {
        localStorage.removeItem('auth_token')
        localStorage.removeItem('auth_user')
        localStorage.removeItem('auth_refresh_token')
      }
    },

    /**
     * Actualiza los datos del usuario
     */
    updateUser(userData: Partial<User>) {
      if (this.user) {
        this.user = { ...this.user, ...userData }

        if (import.meta.client) {
          localStorage.setItem('auth_user', JSON.stringify(this.user))
        }
      }
    }
  }
})
