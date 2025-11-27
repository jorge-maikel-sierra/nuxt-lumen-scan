import { computed } from 'vue'
import { useAuthStore } from '~/stores/auth'
import type { LoginCredentials, RegisterData } from '~/types/auth'

/**
 * Composable para manejar la autenticación
 * Proporciona métodos centralizados para login, registro y logout
 */
export const useAuth = () => {
  const authStore = useAuthStore()
  const router = useRouter()
  const { $api } = useNuxtApp()

  /**
   * Inicia sesión con email y contraseña
   */
  const login = async (credentials: LoginCredentials) => {
    try {
      const response = await $api.post('/auth/login', credentials)
      authStore.setAuth(response.data)

      // Redirigir al dashboard después del login
      await router.push('/')

      return { success: true, data: response.data }
    } catch (error: unknown) {
      // Extraer mensaje de error con mejor manejo
      const axiosError = error as {
        response?: {
          data?: {
            message?: string
            errors?: Record<string, string[]>
            error?: string
          }
          status?: number
        }
      }

      let message = 'Error al iniciar sesión'

      if (axiosError.response?.data) {
        const errorData = axiosError.response.data
        
        // Si hay errores de validación específicos
        if (errorData.errors) {
          const firstError = Object.values(errorData.errors)[0]
          message = Array.isArray(firstError) ? (firstError[0] || 'Error de validación') : String(firstError)
        } 
        // Si hay un mensaje general
        else if (errorData.message) {
          message = errorData.message
        }
        // Si hay un campo error
        else if (errorData.error) {
          message = errorData.error
        }
        
        // Mensajes específicos según el código de estado
        if (axiosError.response.status === 401) {
          message = 'Email o contraseña incorrectos'
        } else if (axiosError.response.status === 422) {
          message = 'Por favor, verifica los datos ingresados'
        }
      }

      return { success: false, error: message }
    }
  }

  /**
   * Registra un nuevo usuario
   */
  const register = async (data: RegisterData) => {
    try {
      const response = await $api.post('/users', data)
      authStore.setAuth(response.data)

      // Redirigir al dashboard después del registro
      await router.push('/')

      return { success: true, data: response.data }
    } catch (error: unknown) {
      // Extraer mensaje de error con mejor manejo
      const axiosError = error as {
        response?: {
          data?: {
            message?: string
            errors?: Record<string, string[]>
            error?: string
          }
          status?: number
        }
      }

      let message = 'Error al registrar usuario'

      if (axiosError.response?.data) {
        const errorData = axiosError.response.data
        
        // Si hay errores de validación específicos
        if (errorData.errors) {
          const firstError = Object.values(errorData.errors)[0]
          message = Array.isArray(firstError) ? (firstError[0] || 'Error de validación') : String(firstError)
        } 
        // Si hay un mensaje general
        else if (errorData.message) {
          message = errorData.message
        }
        // Si hay un campo error
        else if (errorData.error) {
          message = errorData.error
        }
        
        // Mensaje específico para email duplicado
        if (axiosError.response.status === 409 || message.includes('email')) {
          message = 'Este email ya está registrado. Por favor, usa otro email o inicia sesión.'
        }
      }

      return { success: false, error: message }
    }
  }

  /**
   * Cierra la sesión del usuario
   */
  const logout = async () => {
    try {
      // Llamar al endpoint de logout del backend (DELETE)
      await $api.delete('/auth/logout')

      authStore.logout()

      // Redirigir al login
      await router.push('/login')

      return { success: true }
    } catch {
      // Aún así, limpiar la sesión local
      authStore.logout()
      await router.push('/login')
      return { success: true }
    }
  }

  /**
   * Obtiene el perfil del usuario autenticado desde el backend
   */
  const fetchProfile = async () => {
    try {
      const response = await $api.get('/auth/me')
      authStore.updateUser(response.data)
      return { success: true, data: response.data }
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Error al obtener el perfil'
      return { success: false, error: message }
    }
  }

  /**
   * Verifica si el usuario está autenticado
   */
  const isAuthenticated = computed(() => authStore.isLoggedIn)

  /**
   * Obtiene el usuario actual
   */
  const user = computed(() => authStore.user)

  /**
   * Obtiene el token de autenticación
   */
  const token = computed(() => authStore.token)

  return {
    login,
    register,
    logout,
    fetchProfile,
    isAuthenticated,
    user,
    token
  }
}
