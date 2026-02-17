import { defineStore } from 'pinia'
import type { SupplyPoint, SupplyPointFormData } from '~/types/supply-point'

interface SupplyPointsState {
  supplyPoints: SupplyPoint[]
  currentSupplyPoint: SupplyPoint | null
  loading: boolean
  error: string | null
}

export const useSupplyPointsStore = defineStore('supply-points', {
  state: (): SupplyPointsState => ({
    supplyPoints: [],
    currentSupplyPoint: null,
    loading: false,
    error: null,
  }),

  getters: {
    /**
     * Obtener el punto de suministro principal
     */
    primarySupplyPoint: (state): SupplyPoint | null => {
      return state.supplyPoints.find(sp => sp.isPrimary) || state.supplyPoints[0] || null
    },

    /**
     * Obtener puntos de suministro activos
     */
    activeSupplyPoints: (state): SupplyPoint[] => {
      return state.supplyPoints.filter(sp => sp.isActive)
    },

    /**
     * Total de puntos de suministro
     */
    totalCount: (state): number => {
      return state.supplyPoints.length
    },

    /**
     * Obtener punto de suministro por NIC
     */
    getByNic:
      (state) =>
      (nic: string): SupplyPoint | undefined => {
        return state.supplyPoints.find(sp => sp.nic === nic)
      },
  },

  actions: {
    /**
     * Cargar todos los puntos de suministro del usuario
     */
    async fetchAll() {
      this.loading = true
      this.error = null

      try {
        const { $api } = useNuxtApp()
        const response = await $api.get('/api/supply-points')
        const data = response.data

        this.supplyPoints = Array.isArray(data) ? data : data.data || []
      } catch (err: unknown) {
        const axiosErr = err as {
          response?: { status?: number; data?: { message?: string } }
        }
        if (axiosErr.response?.status === 429) {
          this.error = 'Demasiadas solicitudes. Intenta de nuevo en unos momentos.'
        } else {
          this.error =
            axiosErr.response?.data?.message || 'Error al cargar los puntos de suministro'
        }
      } finally {
        this.loading = false
      }
    },

    /**
     * Obtener un punto de suministro por ID
     */
    async fetchById(id: number | string) {
      this.loading = true
      this.error = null

      try {
        const { $api } = useNuxtApp()
        const response = await $api.get(`/api/supply-points/${id}`)
        this.currentSupplyPoint = response.data.data || response.data
        return this.currentSupplyPoint
      } catch (err: unknown) {
        const axiosErr = err as {
          response?: { status?: number; data?: { message?: string } }
        }
        this.error =
          axiosErr.response?.data?.message || 'Error al cargar el punto de suministro'
        return null
      } finally {
        this.loading = false
      }
    },

    /**
     * Crear un nuevo punto de suministro
     */
    async create(data: SupplyPointFormData): Promise<SupplyPoint | null> {
      this.loading = true
      this.error = null

      try {
        const { $api } = useNuxtApp()
        const response = await $api.post('/api/supply-points', data)
        const newSupplyPoint: SupplyPoint = response.data.data || response.data

        this.supplyPoints.push(newSupplyPoint)
        return newSupplyPoint
      } catch (err: unknown) {
        const axiosErr = err as {
          response?: { status?: number; data?: { message?: string; errors?: Record<string, string[]> } }
        }
        if (axiosErr.response?.status === 422) {
          const errors = axiosErr.response.data?.errors
          if (errors) {
            const firstError = Object.values(errors)[0]
            this.error = Array.isArray(firstError) ? firstError[0] ?? null : String(firstError)
          } else {
            this.error = axiosErr.response.data?.message ?? 'Datos inválidos'
          }
        } else {
          this.error =
            axiosErr.response?.data?.message ?? 'Error al crear el punto de suministro'
        }
        return null
      } finally {
        this.loading = false
      }
    },

    /**
     * Actualizar un punto de suministro
     */
    async update(
      id: number | string,
      data: Partial<SupplyPointFormData>
    ): Promise<SupplyPoint | null> {
      this.loading = true
      this.error = null

      try {
        const { $api } = useNuxtApp()
        const response = await $api.put(`/api/supply-points/${id}`, data)
        const updated: SupplyPoint = response.data.data || response.data

        // Actualizar en la lista local
        const index = this.supplyPoints.findIndex(sp => sp.id === id)
        if (index !== -1) {
          this.supplyPoints[index] = updated
        }

        if (this.currentSupplyPoint?.id === id) {
          this.currentSupplyPoint = updated
        }

        return updated
      } catch (err: unknown) {
        const axiosErr = err as {
          response?: { data?: { message?: string } }
        }
        this.error =
          axiosErr.response?.data?.message || 'Error al actualizar el punto de suministro'
        return null
      } finally {
        this.loading = false
      }
    },

    /**
     * Eliminar un punto de suministro
     */
    async remove(id: number | string): Promise<boolean> {
      this.loading = true
      this.error = null

      try {
        const { $api } = useNuxtApp()
        await $api.delete(`/api/supply-points/${id}`)

        this.supplyPoints = this.supplyPoints.filter(sp => sp.id !== id)
        if (this.currentSupplyPoint?.id === id) {
          this.currentSupplyPoint = null
        }

        return true
      } catch (err: unknown) {
        const axiosErr = err as {
          response?: { data?: { message?: string } }
        }
        this.error =
          axiosErr.response?.data?.message || 'Error al eliminar el punto de suministro'
        return false
      } finally {
        this.loading = false
      }
    },

    /**
     * Establecer punto de suministro como principal
     */
    async setPrimary(id: number | string): Promise<boolean> {
      try {
        const { $api } = useNuxtApp()
        await $api.put(`/api/supply-points/${id}/primary`)

        // Actualizar estado local
        this.supplyPoints = this.supplyPoints.map(sp => ({
          ...sp,
          isPrimary: sp.id === id,
        }))

        return true
      } catch (err: unknown) {
        const axiosErr = err as {
          response?: { data?: { message?: string } }
        }
        this.error =
          axiosErr.response?.data?.message ||
          'Error al establecer punto de suministro principal'
        return false
      }
    },

    /**
     * Limpiar error
     */
    clearError() {
      this.error = null
    },
  },
})
