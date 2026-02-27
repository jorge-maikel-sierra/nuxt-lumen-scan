import { computed } from 'vue'
import { useAuthStore } from '~/stores/auth'
import type { LoginCredentials, RegisterData, User } from '~/types/auth'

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

      // Redirigir al flujo principal: subir factura
      await router.push('/bills/upload')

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
          message = Array.isArray(firstError)
            ? firstError[0] || 'Error de validación'
            : String(firstError)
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
        } else if (axiosError.response.status === 429) {
          message =
            axiosError.response.data?.message ||
            'Demasiados intentos. Por favor, espera unos momentos.'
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
      // 1. Crear el usuario
      await $api.post('/users', data)

      // 2. Hacer login automáticamente después del registro
      const loginResult = await login({ email: data.email, password: data.password })

      if (!loginResult.success) {
        return {
          success: false,
          error:
            'Cuenta creada pero no se pudo iniciar sesión automáticamente. Por favor, inicia sesión manualmente.'
        }
      }

      return { success: true, data: loginResult.data }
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
          message = Array.isArray(firstError)
            ? firstError[0] || 'Error de validación'
            : String(firstError)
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
        } else if (axiosError.response.status === 429) {
          message =
            axiosError.response.data?.message ||
            'Demasiados intentos de registro. Por favor, espera unos minutos.'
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
      // API returns { user: { id, email, fullName, role, createdAt } }
      const userData = response.data.user || response.data
      authStore.updateUser(userData)
      return { success: true, data: userData }
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Error al obtener el perfil'
      return { success: false, error: message }
    }
  }

  /**
   * Procesa el callback de OAuth (Google, etc.)
   * @param token - Token JWT recibido del backend después de la autenticación OAuth
   */
  const handleOAuthCallback = async (token: string) => {
    try {
      // Validar que el token no esté vacío
      if (!token || token.trim() === '') {
        return { success: false, error: 'Token inválido' }
      }

      // Obtener el perfil del usuario usando el token recibido
      // Primero guardamos el token temporalmente para que $api lo use
      // Creamos un usuario temporal que será reemplazado
      const tempUser: User = {
        id: '',
        email: '',
        fullName: ''
      }

      authStore.setAuth({
        token,
        user: tempUser,
        refreshToken: undefined
      })

      // Obtener los datos del usuario autenticado
      const profileResult = await fetchProfile()

      if (!profileResult.success) {
        // Si falla, limpiar el token
        authStore.logout()
        return { success: false, error: profileResult.error || 'Error al obtener perfil' }
      }

      return { success: true, data: profileResult.data }
    } catch (error: unknown) {
      authStore.logout()
      const message =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Error al procesar autenticación OAuth'
      return { success: false, error: message }
    }
  }

  /**
   * Inicia el flujo de autenticación con Google
   * Redirige al usuario al endpoint del backend
   */
  const loginWithGoogle = () => {
    const config = useRuntimeConfig()
    const backendUrl = config.public.apiUrl || 'http://localhost:3333'
    const googleRedirectUrl = `${backendUrl}/auth/google/redirect`

    // Redirigir al backend que maneja OAuth
    window.location.href = googleRedirectUrl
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
    handleOAuthCallback,
    loginWithGoogle,
    isAuthenticated,
    user,
    token
  }
}
