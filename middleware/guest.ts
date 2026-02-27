/**
 * Middleware para rutas de invitado (login, registro)
 * Redirige al dashboard si el usuario ya está autenticado
 */
// @ts-ignore - defineNuxtRouteMiddleware es proporcionado por Nuxt
export default defineNuxtRouteMiddleware(() => {
  // @ts-ignore - useAuthStore es proporcionado por Pinia/Nuxt
  const authStore = useAuthStore()

  // Inicializar el store si no está inicializado
  if (import.meta.client) {
    authStore.init()
  }

  // Si el usuario ya está autenticado, redirigir al flujo principal
  if (authStore.isLoggedIn) {
    // @ts-ignore - navigateTo es proporcionado por Nuxt
    return navigateTo('/bills/upload')
  }
})
