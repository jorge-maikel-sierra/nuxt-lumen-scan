/**
 * Middleware de autenticación
 * Protege rutas que requieren autenticación
 * Redirige al login si el usuario no está autenticado
 */
// @ts-ignore - defineNuxtRouteMiddleware es proporcionado por Nuxt
export default defineNuxtRouteMiddleware(to => {
  // @ts-ignore - useAuthStore es proporcionado por Pinia/Nuxt
  const authStore = useAuthStore()

  // Inicializar el store si no está inicializado
  if (import.meta.client) {
    authStore.init()
  }

  // Verificar si el usuario está autenticado
  if (!authStore.isLoggedIn) {
    // Redirigir al login, guardando la ruta de destino para redirigir después
    // @ts-ignore - navigateTo es proporcionado por Nuxt
    return navigateTo({
      path: '/login',
      query: {
        redirect: to.fullPath
      }
    })
  }
})
