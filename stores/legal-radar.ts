/**
 * Store: Radar de Términos Procesales
 * Módulo crítico: Evita que el usuario pierda plazos legales
 *
 * Caso base: Jorge perdió su recurso por 1 día de retraso (Art. 154)
 */
import { defineStore } from 'pinia'
import type {
  LegalEvent,
  LegalEventFormData,
  LegalEventStatus,
  LegalAlertSummary
} from '~/types/legal-radar'

interface LegalRadarState {
  events: LegalEvent[]
  loading: boolean
  error: string | null
  lastSync: string | null
}

export const useLegalRadarStore = defineStore('legal-radar', {
  state: (): LegalRadarState => ({
    events: [],
    loading: false,
    error: null,
    lastSync: null
  }),

  getters: {
    /**
     * Eventos activos (no completados ni cancelados)
     */
    activeEvents: (state): LegalEvent[] => {
      return state.events.filter(e => !['COMPLETADO', 'CANCELADO', 'VENCIDO'].includes(e.status))
    },

    /**
     * Eventos urgentes (2 días o menos)
     */
    urgentEvents: (state): LegalEvent[] => {
      return state.events.filter(e => e.status === 'URGENTE' || e.status === 'CRITICO')
    },

    /**
     * Eventos vencidos
     */
    expiredEvents: (state): LegalEvent[] => {
      return state.events.filter(e => e.status === 'VENCIDO')
    },

    /**
     * Resumen de alertas para dashboard
     */
    alertSummary: (state): LegalAlertSummary => {
      const active = state.events.filter(e => !['COMPLETADO', 'CANCELADO'].includes(e.status))
      const urgent = state.events.filter(e => e.status === 'URGENTE')
      const critical = state.events.filter(e => e.status === 'CRITICO')
      const expired = state.events.filter(e => e.status === 'VENCIDO')

      // Encontrar el próximo deadline
      const upcoming = active
        .filter(e => e.status !== 'VENCIDO')
        .sort((a, b) => new Date(a.deadlineDate).getTime() - new Date(b.deadlineDate).getTime())

      return {
        totalActive: active.length,
        urgent: urgent.length,
        critical: critical.length,
        expired: expired.length,
        nextDeadline: upcoming[0]
          ? {
              eventId: upcoming[0].id,
              title: upcoming[0].title,
              deadlineDate: upcoming[0].deadlineDate,
              businessDaysRemaining: upcoming[0].businessDaysRemaining,
              actionRequired: upcoming[0].actionRequired
            }
          : undefined
      }
    },

    /**
     * Eventos ordenados por urgencia
     */
    sortedByUrgency: (state): LegalEvent[] => {
      const statusPriority: Record<LegalEventStatus, number> = {
        CRITICO: 0,
        URGENTE: 1,
        ACTIVO: 2,
        VENCIDO: 3,
        COMPLETADO: 4,
        CANCELADO: 5
      }
      return [...state.events].sort((a, b) => statusPriority[a.status] - statusPriority[b.status])
    }
  },

  actions: {
    /**
     * Cargar todos los eventos legales del usuario
     */
    async fetchAll() {
      this.loading = true
      this.error = null

      try {
        // @ts-ignore — auto-import de Nuxt
        const { $api } = useNuxtApp()
        const response = await $api.get('/api/v1/legal-events')
        const data = response.data
        this.events = Array.isArray(data) ? data : data.data || []
        this.lastSync = new Date().toISOString()
      } catch (err: unknown) {
        const axiosErr = err as { response?: { data?: { message?: string } } }
        this.error = axiosErr.response?.data?.message || 'Error al cargar eventos legales'
      } finally {
        this.loading = false
      }
    },

    /**
     * Crear un nuevo evento legal (plazo a rastrear)
     */
    async create(data: LegalEventFormData): Promise<LegalEvent | null> {
      this.loading = true
      this.error = null

      try {
        // @ts-ignore - Nuxt auto-import plugin
        const { $api } = useNuxtApp()
        const response = await $api.post('/api/v1/legal-events', data)
        const newEvent: LegalEvent = response.data.data || response.data
        this.events.push(newEvent)
        return newEvent
      } catch (err: unknown) {
        const axiosErr = err as { response?: { data?: { message?: string } } }
        this.error = axiosErr.response?.data?.message || 'Error al crear evento legal'
        return null
      } finally {
        this.loading = false
      }
    },

    /**
     * Marcar un evento como completado (acción realizada a tiempo)
     */
    async markCompleted(eventId: number | string, completedDate?: string): Promise<boolean> {
      this.loading = true
      this.error = null

      try {
        // @ts-ignore - Nuxt auto-import plugin
        const { $api } = useNuxtApp()
        await $api.put(`/api/v1/legal-events/${eventId}/complete`, {
          completedDate: completedDate || new Date().toISOString()
        })

        const index = this.events.findIndex(e => e.id === eventId)
        if (index !== -1) {
          this.events[index]!.status = 'COMPLETADO'
          this.events[index]!.completedDate = completedDate || new Date().toISOString()
        }
        return true
      } catch (err: unknown) {
        const axiosErr = err as { response?: { data?: { message?: string } } }
        this.error = axiosErr.response?.data?.message || 'Error al marcar como completado'
        return false
      } finally {
        this.loading = false
      }
    },

    /**
     * Eliminar un evento
     */
    async remove(eventId: number | string): Promise<boolean> {
      this.loading = true
      this.error = null

      try {
        // @ts-ignore - Nuxt auto-import plugin
        const { $api } = useNuxtApp()
        await $api.delete(`/api/v1/legal-events/${eventId}`)
        this.events = this.events.filter(e => e.id !== eventId)
        return true
      } catch (err: unknown) {
        const axiosErr = err as { response?: { data?: { message?: string } } }
        this.error = axiosErr.response?.data?.message || 'Error al eliminar evento'
        return false
      } finally {
        this.loading = false
      }
    },

    /**
     * Actualizar estados localmente basado en fechas
     * Se ejecuta periódicamente o al cargar la página
     */
    refreshStatuses() {
      const { calculateDeadline } = useDeadlineCalculator()
      const now = new Date()
      now.setHours(0, 0, 0, 0)

      this.events.forEach(event => {
        if (event.status === 'COMPLETADO' || event.status === 'CANCELADO') return

        const result = calculateDeadline(event.notificationDate, event.documentType)
        if (!result) return

        if (result.isExpired) {
          event.status = 'VENCIDO'
          event.businessDaysRemaining = result.businessDaysRemaining
        } else if (result.businessDaysRemaining <= 1) {
          event.status = 'CRITICO'
          event.businessDaysRemaining = result.businessDaysRemaining
        } else if (result.businessDaysRemaining <= 2) {
          event.status = 'URGENTE'
          event.businessDaysRemaining = result.businessDaysRemaining
        } else {
          event.status = 'ACTIVO'
          event.businessDaysRemaining = result.businessDaysRemaining
        }
      })
    },

    /**
     * Crear evento automáticamente desde una reclamación
     */
    async createFromClaim(
      claimId: number | string,
      documentType: import('~/types/claim').ClaimDocumentType,
      notificationDate: string,
      companyName?: string
    ): Promise<LegalEvent | null> {
      const { getDeadlineConfig } = useDeadlineCalculator()
      const config = getDeadlineConfig(documentType)
      if (!config) return null

      const formData: LegalEventFormData = {
        claimId,
        eventType: 'PLAZO_RECURSO',
        documentType,
        notificationDate,
        title: config.label,
        description: `Plazo de ${config.businessDays} días hábiles - ${config.legalBasis}`,
        companyName
      }

      return this.create(formData)
    },

    clearError() {
      this.error = null
    }
  }
})
