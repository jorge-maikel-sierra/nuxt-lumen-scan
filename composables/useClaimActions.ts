import { ref } from 'vue'
import type { SendClaimEmailPayload, SendClaimEmailResponse, Claim } from '~/types/claim'
import { CLAIM_DOCUMENT_TYPE_LABELS, PROFILE_FIELD_LABELS } from '~/types/claim'

/**
 * Composable: Acciones de Reclamos (Descargar PDF / Enviar Email)
 *
 * Expone downloadPdf y sendEmail con estados reactivos para loading, errores y éxito.
 * Usa fetch nativo para blobs (PDF) y $api de Axios para JSON (email).
 */
export const useClaimActions = () => {
  // @ts-ignore — auto-import de Nuxt
  const config = useRuntimeConfig()

  // --- Estados reactivos ---
  const isDownloading = ref(false)
  const isSendingEmail = ref(false)
  const downloadError = ref<string | null>(null)
  const emailError = ref<string | null>(null)
  const emailSuccess = ref<string | null>(null)

  /**
   * Campos faltantes del perfil (solo se llena cuando el backend devuelve 400)
   */
  const missingProfileFields = ref<{ key: string; label: string }[]>([])

  /**
   * Errores de validación por campo (422)
   */
  const emailValidationErrors = ref<Record<string, string>>({})

  /**
   * Indica si el error de descarga es por perfil incompleto
   */
  const isProfileIncomplete = ref(false)

  // --- Helpers ---

  /**
   * Obtiene el token de autenticación desde localStorage
   */
  const getToken = (): string | null => {
    if (import.meta.client) {
      return localStorage.getItem('auth_token')
    }
    return null
  }

  /**
   * Genera un nombre de archivo para el PDF basado en los datos del reclamo
   */
  const getPdfFileName = (claim?: Claim | null): string => {
    if (!claim) return 'reclamo.pdf'
    const typeLabel = CLAIM_DOCUMENT_TYPE_LABELS[claim.claimType] || 'Reclamo'
    const cleanLabel = typeLabel
      .replace(/\s+/g, '_')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
    const id = claim.id
    return `${cleanLabel}_${id}.pdf`
  }

  /**
   * Limpia estados de error/éxito previos
   */
  const clearErrors = () => {
    downloadError.value = null
    emailError.value = null
    emailSuccess.value = null
    missingProfileFields.value = []
    emailValidationErrors.value = {}
    isProfileIncomplete.value = false
  }

  // --- Acciones principales ---

  /**
   * Descarga el PDF de un reclamo
   *
   * Usa fetch nativo con responseType blob porque $fetch/ofetch de Nuxt
   * no maneja correctamente respuestas binarias.
   *
   * GET /api/v1/claims/:id/download
   *
   * Errores manejados:
   * - 400: Perfil incompleto (datos faltantes para generar PDF)
   * - 401: Token inválido (el interceptor global redirige)
   * - 404: Reclamo no encontrado
   * - 500: Error del servidor
   */
  const downloadPdf = async (claimId: number | string, claim?: Claim | null): Promise<boolean> => {
    clearErrors()
    isDownloading.value = true

    try {
      const token = getToken()
      if (!token) {
        downloadError.value = 'No estás autenticado. Inicia sesión nuevamente.'
        return false
      }

      const baseUrl = config.public.apiUrl as string
      const url = `${baseUrl}/api/v1/claims/${claimId}/pdf`

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/pdf'
        }
      })

      // Manejar errores HTTP
      if (!response.ok) {
        if (response.status === 400) {
          // Intentar parsear el JSON de error
          try {
            const errorData = await response.json()
            isProfileIncomplete.value = true
            downloadError.value = errorData.message || 'Datos incompletos para generar el PDF'

            if (errorData.missingFields) {
              // El backend puede devolver un objeto {fullName: bool, cedula: bool}
              // o un array de strings — soportamos ambos formatos
              if (Array.isArray(errorData.missingFields)) {
                missingProfileFields.value = errorData.missingFields.map((field: string) => ({
                  key: field,
                  label: PROFILE_FIELD_LABELS[field] || field
                }))
              } else if (typeof errorData.missingFields === 'object') {
                missingProfileFields.value = Object.entries(errorData.missingFields)
                  .filter(([, isMissing]) => isMissing)
                  .map(([field]) => ({
                    key: field,
                    label: PROFILE_FIELD_LABELS[field] || field
                  }))
              }
            }
          } catch {
            downloadError.value = 'Datos incompletos para generar el PDF. Completa tu perfil.'
            isProfileIncomplete.value = true
          }
          return false
        }

        if (response.status === 404) {
          downloadError.value = 'Reclamo no encontrado'
          return false
        }

        downloadError.value = 'Error al descargar el PDF. Intenta nuevamente.'
        return false
      }

      // Obtener el blob y disparar la descarga
      const blob = await response.blob()
      const blobUrl = URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = blobUrl
      link.download = getPdfFileName(claim)
      link.style.display = 'none'
      document.body.appendChild(link)
      link.click()

      // Limpieza
      setTimeout(() => {
        URL.revokeObjectURL(blobUrl)
        document.body.removeChild(link)
      }, 100)

      return true
    } catch (err: unknown) {
      console.error('Error al descargar PDF:', err)
      downloadError.value = 'Error de conexión al descargar el PDF. Verifica tu conexión.'
      return false
    } finally {
      isDownloading.value = false
    }
  }

  /**
   * Envía un reclamo por email
   *
   * POST /api/v1/claims/:id/send-email
   * Body: { to, subject, message }
   *
   * Errores manejados:
   * - 400: Perfil incompleto
   * - 422: Validación de campos
   * - 429: Rate limit (5 requests / 60s por usuario)
   * - 500: Error del servidor
   */
  const sendEmail = async (
    claimId: number | string,
    payload: SendClaimEmailPayload
  ): Promise<boolean> => {
    // Limpiar solo estados de email
    emailError.value = null
    emailSuccess.value = null
    emailValidationErrors.value = {}
    missingProfileFields.value = []
    isProfileIncomplete.value = false
    isSendingEmail.value = true

    try {
      // @ts-ignore — auto-import de Nuxt
      const { $api } = useNuxtApp()
      const response = await $api.post(`/api/v1/claims/${claimId}/send-email`, payload)

      const data = (response.data?.data || response.data) as SendClaimEmailResponse
      emailSuccess.value = `Correo enviado exitosamente a ${data.sentTo || payload.to}`
      return true
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: {
          status?: number
          data?: {
            message?: string
            missingFields?: string[]
            errors?: Record<string, string[]>
          }
        }
      }

      const status = axiosErr.response?.status
      const errorData = axiosErr.response?.data

      switch (status) {
        case 400:
          // Perfil incompleto
          isProfileIncomplete.value = true
          emailError.value = errorData?.message || 'Datos incompletos para enviar el correo'
          if (errorData?.missingFields && Array.isArray(errorData.missingFields)) {
            missingProfileFields.value = errorData.missingFields.map(field => ({
              key: field,
              label: PROFILE_FIELD_LABELS[field] || field
            }))
          }
          break

        case 422:
          // Errores de validación
          emailError.value = 'Corrige los errores del formulario'
          if (errorData?.errors) {
            const mapped: Record<string, string> = {}
            for (const [field, messages] of Object.entries(errorData.errors)) {
              mapped[field] = Array.isArray(messages) ? messages[0] || '' : String(messages)
            }
            emailValidationErrors.value = mapped
          }
          break

        case 429:
          emailError.value =
            'Has enviado demasiados correos. Espera un momento antes de intentar de nuevo.'
          break

        default:
          emailError.value =
            errorData?.message ||
            'Error al enviar el correo. Verifica la conexión e intenta nuevamente.'
      }

      return false
    } finally {
      isSendingEmail.value = false
    }
  }

  return {
    // Estados
    isDownloading,
    isSendingEmail,
    downloadError,
    emailError,
    emailSuccess,
    missingProfileFields,
    emailValidationErrors,
    isProfileIncomplete,

    // Acciones
    downloadPdf,
    sendEmail,
    clearErrors
  }
}
