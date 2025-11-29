import { defineStore } from 'pinia'
import type { User, LoginCredentials, RegisterData, AuthResponse, AuthState } from '~/types/auth'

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
      return state.user?.name || 'Usuario'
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
      console.log('🔐 [setAuth] Datos recibidos:', authData)
      console.log('🔐 [setAuth] Tipo de authData.token:', typeof authData.token)
      console.log('🔐 [setAuth] Valor de authData.token:', authData.token)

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
        }
        console.log('🔐 [setAuth] Token vino como objeto, extrayendo:', tokenValue ? tokenValue.substring(0, 30) + '...' : null)
      }

      if (!tokenValue) {
        console.error('🔐 [setAuth] ERROR: No se pudo extraer un token válido')
        return
      }

      console.log('🔐 [setAuth] ✅ Token extraído correctamente:', tokenValue.substring(0, 30) + '...')

      this.user = authData.user
      this.token = tokenValue
      this.refreshToken = authData.refreshToken || null
      this.isAuthenticated = true

      // Guardar en localStorage
      if (import.meta.client) {
        console.log('🔐 [setAuth] Guardando en localStorage...')
        localStorage.setItem('auth_token', tokenValue)
        localStorage.setItem('auth_user', JSON.stringify(authData.user))
        if (authData.refreshToken) {
          localStorage.setItem('auth_refresh_token', authData.refreshToken)
        }
        console.log('🔐 [setAuth] ✅ Token guardado en localStorage')
      }
    },

    /**
     * Realiza el login
     */
    async login(credentials: LoginCredentials): Promise<AuthResponse> {
      const { $api } = useNuxtApp()

      try {
        console.log('🔐 [login] Iniciando login para:', credentials.email)
        const response = await $api.post<AuthResponse>('/auth/login', credentials)
        
        console.log('🔐 [login] Respuesta completa del servidor:', response)
        console.log('🔐 [login] response.data:', response.data)
        console.log('🔐 [login] response.data.token:', response.data.token)
        console.log('🔐 [login] Tipo de response.data.token:', typeof response.data.token)
        
        this.setAuth(response.data)
        return response.data
      } catch (error: unknown) {
        console.error('🔐 [login] Error:', error)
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
        const response = await $api.post<AuthResponse>('/users', data)
        this.setAuth(response.data)
        return response.data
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
