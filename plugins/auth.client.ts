/**
 * Plugin del lado cliente para inicializar el auth store
 * Se ejecuta antes del render de cualquier componente,
 * evitando mismatches de hidratación en componentes que dependen del estado de auth.
 */
export default defineNuxtPlugin(() => {
  const authStore = useAuthStore()
  authStore.init()
})
