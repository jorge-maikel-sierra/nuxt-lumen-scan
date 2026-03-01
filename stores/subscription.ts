import { defineStore } from 'pinia'

export type SubscriptionPlan = 'free' | 'premium'
export type SubscriptionStatus = 'active' | 'inactive' | 'pending' | 'cancelled'

export interface SubscriptionState {
  // Estado premium real desde el backend (fuente de verdad)
  isPremium: boolean
  monthlyPdfCount: number
  pdfLimit: number
  premiumExpiresAt: string | null
  premiumSince: string | null
  // Estado legacy para compatibilidad con componentes existentes
  plan: SubscriptionPlan
  status: SubscriptionStatus
  currentPeriodEnd: string | null
  loaded: boolean
  loading: boolean
}

export const useSubscriptionStore = defineStore('subscription', {
  state: (): SubscriptionState => ({
    isPremium: false,
    monthlyPdfCount: 0,
    pdfLimit: 10,
    premiumExpiresAt: null,
    premiumSince: null,
    // Legacy
    plan: 'free',
    status: 'active',
    currentPeriodEnd: null,
    loaded: false,
    loading: false,
  }),

  getters: {
    /** El usuario tiene premium activo y no expirado */
    isActivePremium: (state): boolean => state.isPremium,

    /** Alias para compatibilidad */
    isFree: (state): boolean => !state.isPremium,

    /** PDFs restantes este mes (Infinity si no hay límite configurado) */
    remainingPdfs: (state): number => {
      if (!state.isPremium) return 0
      return Math.max(0, state.pdfLimit - state.monthlyPdfCount)
    },

    /** Ha alcanzado el límite mensual de PDFs */
    isAtPdfLimit: (state): boolean => {
      return state.isPremium && state.monthlyPdfCount >= state.pdfLimit
    },
  },

  actions: {
    /**
     * Obtiene el estado de suscripción premium desde el backend.
     * Usa /api/subscription/status — única fuente de verdad.
     * Debe llamarse al iniciar sesión, al regresar del pago, y al montar páginas que muestran PDF.
     */
    async fetchSubscription() {
      if (this.loading) return

      this.loading = true

      try {
        const { $api } = useNuxtApp()

        // Endpoint principal: estado premium con contador y límite desde env
        const response = await $api.get('/api/subscription/status')
        const data = response.data?.data || response.data

        this.isPremium = data.isPremium ?? false
        this.monthlyPdfCount = data.monthlyPdfCount ?? 0
        this.pdfLimit = data.pdfLimit ?? 10
        this.premiumExpiresAt = data.premiumExpiresAt ?? null
        this.premiumSince = data.premiumSince ?? null

        // Actualizar campos legacy para compatibilidad con componentes existentes
        this.plan = this.isPremium ? 'premium' : 'free'
        this.status = 'active'
        this.currentPeriodEnd = this.premiumExpiresAt

        this.loaded = true
      } catch (error) {
        // Si falla, asumir plan free para no bloquear la UI
        console.warn('No se pudo obtener estado de suscripción:', error)
        this.isPremium = false
        this.plan = 'free'
        this.loaded = true
      } finally {
        this.loading = false
      }
    },

    /**
     * Alias explícito para refrescar el estado tras regresar del pago.
     * El frontend NUNCA activa premium manualmente — solo consulta al backend.
     */
    async refreshSubscription() {
      this.loaded = false
      await this.fetchSubscription()
    },

    /**
     * Inicia el proceso de pago con Mercado Pago.
     * El backend devuelve sandbox_init_point automáticamente si el token es TEST-.
     */
    async startCheckout() {
      try {
        const { $api } = useNuxtApp()
        const response = await $api.post('/api/payments/create-preference')

        const initPoint: string = response.data?.initPoint || response.data?.init_point

        if (!initPoint) {
          throw new Error('No se recibió URL de pago del servidor')
        }

        // Redirección segura, sin SDK de Mercado Pago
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
      this.isPremium = false
      this.monthlyPdfCount = 0
      this.pdfLimit = 10
      this.premiumExpiresAt = null
      this.premiumSince = null
      this.plan = 'free'
      this.status = 'active'
      this.currentPeriodEnd = null
      this.loaded = false
      this.loading = false
    },
  },
})
