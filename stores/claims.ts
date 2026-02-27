import { defineStore } from 'pinia'
import type { Claim, ClaimFormData, ClaimStatus, ClaimSummary } from '~/types/claim'

/**
 * Datos del invoice extraídos por OCR en /api/bills
 * Se guardan aquí para pasarlos a /claims/new sin usar query params
 */
export interface OcrInvoice {
  // identificadores
  invoiceNumber?: string | null
  billingPeriod?: string | null
  issueDate?: string | null
  dueDate?: string | null
  // empresa
  serviceProvider?: string | null
  providerNit?: string | null
  // usuario
  serviceAddress?: string | null
  nic?: string | null
  stratum?: string | number | null
  // montos
  totalAmount?: number | null
  energyCharge?: number | null
  publicLighting?: number | null
  // consumo
  kwhUsage?: number | null
  previousReading?: number | null
  currentReading?: number | null
  averageConsumption?: number | null
  // texto original
  fullTextDetected?: string | null
  imagePath?: string | null
  id?: number | string | null
}

export interface OcrEligibility {
  nitValid: boolean
  providerDetected: boolean
  amountValid: boolean
  invoiceNumberPresent: boolean
  ocrTextSufficient: boolean
  eligible: boolean
}

interface ClaimsState {
  claims: Claim[]
  currentClaim: Claim | null
  loading: boolean
  error: string | null
  /** Datos OCR de la última factura procesada (para pre-rellenar /claims/new) */
  ocrInvoice: OcrInvoice | null
  /** Resultado de elegibilidad de la última factura procesada */
  ocrEligibility: OcrEligibility | null
}

export const useClaimsStore = defineStore('claims', {
  state: (): ClaimsState => ({
    claims: [],
    currentClaim: null,
    loading: false,
    error: null,
    ocrInvoice: null,
    ocrEligibility: null
  }),

  getters: {
    /**
     * Reclamaciones activas (no finalizadas ni extemporáneas)
     */
    activeClaims: (state): Claim[] => {
      return state.claims.filter(c => c.status !== 'FINALIZADO' && c.status !== 'EXTEMPORANEO')
    },

    /**
     * Reclamaciones que necesitan atención (plazos próximos)
     */
    urgentClaims: (state): Claim[] => {
      const now = new Date()
      return state.claims.filter(c => {
        if (c.status === 'FINALIZADO' || c.status === 'EXTEMPORANEO') return false
        if (!c.deadlineDate) return false

        const deadline = c.deadlineDate
        if (!deadline) return false

        const deadlineDate = new Date(deadline)
        const diffDays = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        return diffDays <= 3 && diffDays >= 0
      })
    },

    /**
     * Resúmenes de reclamaciones para listas
     */
    claimSummaries: (state): ClaimSummary[] => {
      return state.claims.map(c => ({
        id: c.id,
        claimType: c.claimType,
        status: c.status,
        billId: c.billId,
        filedDate: c.filedDate,
        deadlineDate: c.deadlineDate,
        isWithinDeadline: c.isWithinDeadline,
        daysRemaining: c.daysRemaining,
        createdAt: c.createdAt
      }))
    },

    /**
     * Total de reclamaciones
     */
    totalCount: (state): number => state.claims.length,

    /**
     * Reclamaciones por estado
     */
    claimsByStatus:
      state =>
      (status: ClaimStatus): Claim[] => {
        return state.claims.filter(c => c.status === status)
      },

    /**
     * Reclamaciones de una factura específica
     */
    claimsByBillId:
      state =>
      (billId: number | string): Claim[] => {
        return state.claims.filter(c => c.billId === billId)
      }
  },

  actions: {
    /**
     * Cargar todas las reclamaciones del usuario
     */
    async fetchAll() {
      this.loading = true
      this.error = null

      try {
        const { $api } = useNuxtApp()
        const response = await $api.get('/api/v1/claims')
        const data = response.data

        const list = Array.isArray(data) ? data : data.data || []
        this.claims = list
      } catch (err: unknown) {
        const axiosErr = err as {
          response?: { status?: number; data?: { message?: string } }
        }
        if (axiosErr.response?.status === 429) {
          this.error = 'Demasiadas solicitudes. Intenta de nuevo en unos momentos.'
        } else {
          this.error = axiosErr.response?.data?.message || 'Error al cargar las reclamaciones'
        }
      } finally {
        this.loading = false
      }
    },

    /**
     * Obtener una reclamación por ID
     */
    async fetchById(id: number | string) {
      this.loading = true
      this.error = null

      try {
        const { $api } = useNuxtApp()
        const response = await $api.get(`/api/v1/claims/${id}`)
        this.currentClaim = response.data.data || response.data
        return this.currentClaim
      } catch (err: unknown) {
        const axiosErr = err as {
          response?: { data?: { message?: string } }
        }
        this.error = axiosErr.response?.data?.message || 'Error al cargar la reclamación'
        return null
      } finally {
        this.loading = false
      }
    },

    /**
     * Crear una nueva reclamación (borrador)
     */
    async create(data: ClaimFormData): Promise<Claim | null> {
      this.loading = true
      this.error = null

      try {
        const { $api } = useNuxtApp()
        const response = await $api.post('/api/v1/claims', {
          ...data,
          status: data.status || 'BORRADOR'
        })
        const newClaim: Claim = response.data.data || response.data

        this.claims.push(newClaim)
        return newClaim
      } catch (err: unknown) {
        const axiosErr = err as {
          response?: {
            status?: number
            data?: { message?: string; errors?: Record<string, string[]> }
          }
        }
        if (axiosErr.response?.status === 422) {
          const errors = axiosErr.response.data?.errors
          if (errors) {
            const firstError = Object.values(errors)[0]
            this.error = Array.isArray(firstError) ? (firstError[0] ?? null) : String(firstError)
          } else {
            this.error = axiosErr.response.data?.message ?? 'Datos inválidos'
          }
        } else {
          this.error = axiosErr.response?.data?.message ?? 'Error al crear la reclamación'
        }
        return null
      } finally {
        this.loading = false
      }
    },

    /**
     * Actualizar el estado de una reclamación
     */
    async updateStatus(
      id: number | string,
      newStatus: ClaimStatus,
      extraData?: {
        filingDate?: string
        filingNumber?: string
        filingMethod?: string
        responseDate?: string
      }
    ): Promise<boolean> {
      this.loading = true
      this.error = null

      try {
        const { $api } = useNuxtApp()
        const response = await $api.put(`/api/v1/claims/${id}/status`, {
          status: newStatus,
          ...extraData
        })
        const updated: Claim = response.data.data || response.data

        // Actualizar en la lista local
        const index = this.claims.findIndex(c => c.id === id)
        if (index !== -1) {
          this.claims[index] = updated
        }

        if (this.currentClaim?.id === id) {
          this.currentClaim = updated
        }

        return true
      } catch (err: unknown) {
        const axiosErr = err as {
          response?: { data?: { message?: string } }
        }
        this.error = axiosErr.response?.data?.message || 'Error al actualizar el estado'
        return false
      } finally {
        this.loading = false
      }
    },

    /**
     * Guardar el contenido del documento generado
     */
    async saveDocument(id: number | string, content: string, title: string): Promise<boolean> {
      this.loading = true
      this.error = null

      try {
        const { $api } = useNuxtApp()
        const response = await $api.put(`/api/v1/claims/${id}`, {
          documentContent: content,
          documentTitle: title,
          status: 'GENERADO'
        })
        const updated: Claim = response.data.data || response.data

        const index = this.claims.findIndex(c => c.id === id)
        if (index !== -1) {
          this.claims[index] = updated
        }

        if (this.currentClaim?.id === id) {
          this.currentClaim = updated
        }

        return true
      } catch (err: unknown) {
        const axiosErr = err as {
          response?: { data?: { message?: string } }
        }
        this.error = axiosErr.response?.data?.message || 'Error al guardar el documento'
        return false
      } finally {
        this.loading = false
      }
    },

    /**
     * Eliminar una reclamación (solo borradores)
     */
    async remove(id: number | string): Promise<boolean> {
      this.loading = true
      this.error = null

      try {
        const { $api } = useNuxtApp()
        await $api.delete(`/api/v1/claims/${id}`)

        this.claims = this.claims.filter(c => c.id !== id)
        if (this.currentClaim?.id === id) {
          this.currentClaim = null
        }

        return true
      } catch (err: unknown) {
        const axiosErr = err as {
          response?: { data?: { message?: string } }
        }
        this.error = axiosErr.response?.data?.message || 'Error al eliminar la reclamación'
        return false
      } finally {
        this.loading = false
      }
    },

    /**
     * Solicitar generación de PDF al backend
     */
    async generatePdf(id: number | string): Promise<string | null> {
      this.loading = true
      this.error = null

      try {
        const { $api } = useNuxtApp()
        const response = await $api.post(`/api/v1/claims/${id}/pdf`)
        return response.data.url || response.data.data?.url || null
      } catch (err: unknown) {
        const axiosErr = err as {
          response?: { data?: { message?: string } }
        }
        this.error = axiosErr.response?.data?.message || 'Error al generar el PDF'
        return null
      } finally {
        this.loading = false
      }
    },

    /**
     * Limpiar error
     */
    clearError() {
      this.error = null
    },

    /**
     * Guardar datos OCR de la última factura procesada
     * Se llama desde /bills/upload cuando el backend devuelve eligibility
     */
    setOcrInvoice(invoice: OcrInvoice, eligibility: OcrEligibility) {
      this.ocrInvoice = invoice
      this.ocrEligibility = eligibility
    },

    /**
     * Limpiar estado OCR (cuando ya no se necesita)
     */
    clearOcrInvoice() {
      this.ocrInvoice = null
      this.ocrEligibility = null
    }
  }
})
