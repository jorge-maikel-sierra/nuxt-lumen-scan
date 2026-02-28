import { defineStore } from 'pinia'

export type SubscriptionPlan = 'free' | 'premium'
export type SubscriptionStatus = 'active' | 'inactive' | 'pending' | 'cancelled'

export interface SubscriptionState {
  plan: SubscriptionPlan
  status: SubscriptionStatus
  currentPeriodEnd: string | null
  documentsUsed: number
  limit: number
  loaded: boolean
  loading: boolean
}

export const useSubscriptionStore = defineStore('subscription', {
  state: (): SubscriptionState => ({
    plan: 'free',
    status: 'active',
    currentPeriodEnd: null,
    documentsUsed: 0,
    limit: 1,
    loaded: false,
    loading: false
  }),

  getters: {
    isPremium: (state): boolean => state.plan === 'premium' && state.status === 'active',

    isFree: (state): boolean => state.plan === 'free',

    isAtLimit: (state): boolean => state.plan === 'free' && state.documentsUsed >= state.limit,

    remainingDocuments: (state): number =>
      state.plan === 'premium' ? Infinity : Math.max(0, state.limit - state.documentsUsed)
  },

  actions: {
    /**
     * Obtiene el estado actual de la suscripción desde el backend.
     * Debe llamarse al iniciar sesión y al regresar del pago.
     */
    async fetchSubscription() {
      if (this.loading) return

      this.loading = true

      try {
        const { $api } = useNuxtApp()
        const response = await $api.get('/api/subscription')

        const raw = response.data?.data || response.data

        // Debug: ver exactamente qué llega del backend
        console.log('[SubscriptionStore] raw response:', JSON.stringify(raw, null, 2))

        // El backend devuelve { plan: { name, ... }, status, currentPeriodEnd, usage: { usedThisMonth, limit } }
        // o puede devolver { plan: 'premium', status: 'active', ... }
        const planValue =
          typeof raw.plan === 'object' && raw.plan !== null
            ? (raw.plan.name ?? raw.plan.slug ?? 'free')
            : (raw.plan ?? 'free')

        this.plan = planValue as SubscriptionPlan
        this.status = raw.status ?? 'active'
        this.currentPeriodEnd = raw.currentPeriodEnd ?? raw.current_period_end ?? null
        this.documentsUsed =
          raw.usage?.usedThisMonth ?? raw.documentsUsed ?? raw.documents_used ?? 0
        this.limit = raw.usage?.limit ?? raw.limit ?? 1
        this.loaded = true

        console.log(
          '[SubscriptionStore] parsed → plan:',
          this.plan,
          'status:',
          this.status,
          'isPremium:',
          this.isPremium
        )
      } catch (error) {
        // Si falla, asumir plan free para no bloquear la UI
        console.warn('No se pudo obtener estado de suscripción:', error)
        this.plan = 'free'
        this.loaded = true
      } finally {
        this.loading = false
      }
    },

    /**
     * Inicia el proceso de pago con Mercado Pago.
     * Llama al backend para obtener el init_point y redirige al checkout.
     */
    async startCheckout() {
      try {
        const { $api } = useNuxtApp()
        const response = await $api.post('/api/payments/create-preference')

        // El backend resuelve condicionalmente:
        //   - TOKEN empieza con TEST- → devuelve sandbox_init_point como initPoint
        //   - TOKEN de producción     → devuelve init_point como initPoint
        // El interceptor de axios convierte snake_case → camelCase automáticamente,
        // por eso init_point llega como initPoint y sandbox_init_point como sandboxInitPoint.
        const initPoint: string =
          response.data?.initPoint ||
          response.data?.sandboxInitPoint ||
          response.data?.init_point ||
          response.data?.sandbox_init_point

        if (!initPoint) {
          throw new Error('No se recibió URL de pago del servidor')
        }

        // Redirección segura, sin SDK de Mercado Pago ni Bricks
        window.location.href = initPoint
      } catch (error) {
        console.error('Error al iniciar checkout:', error)
        throw error
      }
    },

    /**
     * Resetea el estado (útil al cerrar sesión)
     */
    reset() {
      this.plan = 'free'
      this.status = 'active'
      this.currentPeriodEnd = null
      this.documentsUsed = 0
      this.limit = 1
      this.loaded = false
      this.loading = false
    }
  }
})
