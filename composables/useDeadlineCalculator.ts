/**
 * Composable: Calculador de Plazos Legales
 * Módulo 5: Alertas y plazos - Ley 142/94
 *
 * Plazos legales principales:
 * - Art. 154: 5 días hábiles para presentar recurso de reposición
 * - Art. 152: 15 días hábiles para respuesta de la empresa al derecho de petición
 * - Art. 158: 5 días hábiles para recurso de apelación ante Superservicios
 */

import type { ClaimDocumentType } from '~/types/claim'

interface DeadlineResult {
  deadline: Date
  deadlineFormatted: string
  businessDaysRemaining: number
  calendarDaysRemaining: number
  isExpired: boolean
  isUrgent: boolean // Menos de 2 días hábiles
  statusText: string
  statusColor: string // Clase Tailwind
}

interface DeadlineConfig {
  documentType: ClaimDocumentType
  label: string
  businessDays: number
  legalBasis: string
}

/**
 * Configuración de plazos por tipo de documento según Ley 142/94
 */
const DEADLINE_CONFIGS: DeadlineConfig[] = [
  {
    documentType: 'PETICION_INICIAL',
    label: 'Plazo de respuesta de la empresa',
    businessDays: 15,
    legalBasis: 'Art. 152, Ley 142/94'
  },
  {
    documentType: 'RECURSO_REPOSICION',
    label: 'Plazo para presentar recurso',
    businessDays: 5,
    legalBasis: 'Art. 154, Ley 142/94'
  },
  {
    documentType: 'RECURSO_APELACION',
    label: 'Plazo para apelar ante Superservicios',
    businessDays: 5,
    legalBasis: 'Art. 158, Ley 142/94'
  },
  {
    documentType: 'QUEJA_SUPERSERVICIOS',
    label: 'Plazo de respuesta de Superservicios',
    businessDays: 15,
    legalBasis: 'Art. 56, Ley 1437/2011'
  },
  {
    documentType: 'ACCION_TUTELA',
    label: 'Plazo de resolución judicial',
    businessDays: 10,
    legalBasis: 'Art. 29, Decreto 2591/1991'
  }
]

export const useDeadlineCalculator = () => {
  const { addBusinessDays, countBusinessDays, isBusinessDay } = useColombianCalendar()

  /**
   * Obtener la configuración de plazo para un tipo de documento
   */
  const getDeadlineConfig = (documentType: ClaimDocumentType): DeadlineConfig | undefined => {
    return DEADLINE_CONFIGS.find(c => c.documentType === documentType)
  }

  /**
   * Calcular el plazo de vencimiento desde una fecha base
   * @param startDate Fecha de inicio (fecha de notificación o radicación)
   * @param documentType Tipo de documento legal
   * @returns Resultado con fecha límite e información de estado
   */
  const calculateDeadline = (
    startDate: Date | string,
    documentType: ClaimDocumentType
  ): DeadlineResult | null => {
    const config = getDeadlineConfig(documentType)
    if (!config) return null

    const start = typeof startDate === 'string' ? new Date(startDate) : startDate
    const deadline = addBusinessDays(start, config.businessDays)
    const now = new Date()
    now.setHours(0, 0, 0, 0)

    const businessDaysRemaining = countBusinessDays(now, deadline)
    const calendarDaysRemaining = Math.ceil(
      (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    )
    const isExpired = now > deadline
    const isUrgent = !isExpired && businessDaysRemaining <= 2

    let statusText: string
    let statusColor: string

    if (isExpired) {
      statusText = 'Plazo vencido'
      statusColor = 'text-red-600'
    } else if (isUrgent) {
      statusText = `¡Urgente! ${businessDaysRemaining} día${businessDaysRemaining !== 1 ? 's' : ''} hábil${businessDaysRemaining !== 1 ? 'es' : ''} restante${businessDaysRemaining !== 1 ? 's' : ''}`
      statusColor = 'text-orange-600'
    } else {
      statusText = `${businessDaysRemaining} días hábiles restantes`
      statusColor = 'text-green-600'
    }

    return {
      deadline,
      deadlineFormatted: formatDeadlineDate(deadline),
      businessDaysRemaining: isExpired ? -countBusinessDays(deadline, now) : businessDaysRemaining,
      calendarDaysRemaining,
      isExpired,
      isUrgent,
      statusText,
      statusColor
    }
  }

  /**
   * Calcular plazo para recurso de reposición (Art. 154)
   * Se cuentan 5 días hábiles desde la fecha de notificación de la factura
   */
  const calculateAppealDeadline = (notificationDate: Date | string): DeadlineResult | null => {
    return calculateDeadline(notificationDate, 'RECURSO_REPOSICION')
  }

  /**
   * Calcular plazo de respuesta de la empresa (Art. 152)
   * 15 días hábiles desde la radicación del derecho de petición
   */
  const calculateResponseDeadline = (filingDate: Date | string): DeadlineResult | null => {
    return calculateDeadline(filingDate, 'PETICION_INICIAL')
  }

  /**
   * Verificar si una factura aún es impugnable (dentro del plazo de 5 meses)
   * Facturas con más de 5 meses de antigüedad NO pueden ser impugnadas
   * @param billDate Fecha de expedición o notificación de la factura
   * @returns true si aún se puede recurrir (menos de 5 meses)
   */
  const isBillStillAppealable = (billDate: Date | string): boolean => {
    const billDateObj = typeof billDate === 'string' ? new Date(billDate) : billDate
    const now = new Date()
    
    // Calcular la diferencia en meses
    const monthsDifference = 
      (now.getFullYear() - billDateObj.getFullYear()) * 12 + 
      (now.getMonth() - billDateObj.getMonth())
    
    // La factura es impugnable si tiene menos de 5 meses de antigüedad
    return monthsDifference < 5
  }

  /**
   * Verificar si una reclamación fue presentada a tiempo
   * @param billDate Fecha de la factura
   * @param filingDate Fecha de radicación de la reclamación
   * @param documentType Tipo de documento
   */
  const isFiledOnTime = (
    billDate: Date | string,
    filingDate: Date | string,
    documentType: ClaimDocumentType
  ): boolean => {
    const config = getDeadlineConfig(documentType)
    if (!config) return false

    const start = typeof billDate === 'string' ? new Date(billDate) : billDate
    const filing = typeof filingDate === 'string' ? new Date(filingDate) : filingDate
    const deadline = addBusinessDays(start, config.businessDays)

    return filing <= deadline
  }

  /**
   * Generar timeline de plazos para una reclamación completa
   */
  const generateTimeline = (
    billDate: Date | string,
    filingDate?: Date | string
  ): {
    appealDeadline: DeadlineResult | null
    responseDeadline: DeadlineResult | null
    superserviciosDeadline: DeadlineResult | null
  } => {
    const appealDeadline = calculateDeadline(billDate, 'RECURSO_REPOSICION')

    let responseDeadline: DeadlineResult | null = null
    let superserviciosDeadline: DeadlineResult | null = null

    if (filingDate) {
      responseDeadline = calculateDeadline(filingDate, 'PETICION_INICIAL')

      // Si hay fecha de radicación, calcular también el plazo para recurrir ante Superservicios
      // (asumiendo que la respuesta llegó en el último día del plazo)
      if (responseDeadline) {
        superserviciosDeadline = calculateDeadline(responseDeadline.deadline, 'RECURSO_APELACION')
      }
    }

    return { appealDeadline, responseDeadline, superserviciosDeadline }
  }

  /**
   * Obtener próximo día hábil si la fecha dada no es hábil
   */
  const ensureBusinessDay = (date: Date): Date => {
    if (isBusinessDay(date)) return date
    const result = new Date(date)
    while (!isBusinessDay(result)) {
      result.setDate(result.getDate() + 1)
    }
    return result
  }

  /**
   * Formatear fecha de plazo en formato legible
   */
  const formatDeadlineDate = (date: Date): string => {
    return date.toLocaleDateString('es-CO', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  /**
   * Obtener todos los plazos configurados
   */
  const getAllDeadlineConfigs = (): DeadlineConfig[] => {
    return [...DEADLINE_CONFIGS]
  }

  return {
    calculateDeadline,
    calculateAppealDeadline,
    calculateResponseDeadline,
    isBillStillAppealable,
    isFiledOnTime,
    generateTimeline,
    ensureBusinessDay,
    formatDeadlineDate,
    getDeadlineConfig,
    getAllDeadlineConfigs
  }
}
