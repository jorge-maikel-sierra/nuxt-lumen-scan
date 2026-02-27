/**
 * Plugin del lado cliente para inicializar el auth store y el estado de suscripción.
 * Se ejecuta antes del render de cualquier componente,
 * evitando mismatches de hidratación en componentes que dependen del estado de auth.
 */
export default defineNuxtPlugin(() => {
  const authStore = useAuthStore()
  authStore.init()

  // Si el usuario ya está autenticado, cargar su estado de suscripción
  if (authStore.isLoggedIn) {
    const subscriptionStore = useSubscriptionStore()
    subscriptionStore.fetchSubscription().catch(() => {
      // Error silencioso — el store usará plan free por defecto
    })
  }
})
