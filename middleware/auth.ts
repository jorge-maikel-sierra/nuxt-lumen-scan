/**
 * Middleware de autenticación
 * Protege rutas que requieren autenticación
 * Redirige al login si el usuario no está autenticado
 *
 * Nota: authStore.init() se ejecuta en plugins/auth.client.ts antes de los middlewares
 */
export default defineNuxtRouteMiddleware(to => {
  const authStore = useAuthStore()

  if (!authStore.isLoggedIn) {
    return navigateTo({
      path: '/login',
      query: {
        redirect: to.fullPath
      }
    })
  }
})
