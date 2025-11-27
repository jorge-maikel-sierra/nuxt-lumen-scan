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
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || 'Error al iniciar sesión'
      return { success: false, error: message }
    }
  }

  /**
   * Registra un nuevo usuario
   */
  const register = async (data: RegisterData) => {
    try {
      const response = await $api.post('/auth/register', data)
      authStore.setAuth(response.data)
      
      // Redirigir al dashboard después del registro
      await router.push('/')
      
      return { success: true, data: response.data }
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || 'Error al registrar usuario'
      return { success: false, error: message }
    }
  }

  /**
   * Cierra la sesión del usuario
   */
  const logout = async () => {
    try {
      // Opcional: llamar al endpoint de logout del backend
      // await $api.post('/auth/logout')
      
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
    isAuthenticated,
    user,
    token
  }
}

