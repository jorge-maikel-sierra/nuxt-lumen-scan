/**
 * Middleware para rutas de invitado (login, registro)
 * Redirige al dashboard si el usuario ya está autenticado
 */
export default defineNuxtRouteMiddleware(() => {
  const authStore = useAuthStore()

  // Inicializar el store si no está inicializado
  if (import.meta.client) {
    authStore.init()
  }

  // Si el usuario ya está autenticado, redirigir al dashboard
  if (authStore.isLoggedIn) {
    return navigateTo('/')
  }
})

