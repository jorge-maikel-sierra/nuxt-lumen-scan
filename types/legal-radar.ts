/**
 * Tipos para el módulo "Radar de Términos Procesales"
 * Funcionalidad: Tracking en tiempo real de plazos legales con alertas
 *
 * Basado en el caso Jorge Maikel Sierra Amaya vs Air-e S.A.S. ESP
 * donde un recurso fue rechazado por un solo día de retraso (Art. 154)
 */

import type { ClaimDocumentType } from '~/types/claim'

/**
 * Evento legal rastreable en el sistema
 */
export interface LegalEvent {
  id: number | string
  userId?: number | string

  // Relaciones
  claimId?: number | string
  billId?: number | string

  // Tipo de evento
  eventType: LegalEventType
  documentType: ClaimDocumentType

  // Fechas clave
  notificationDate: string // Fecha en que se notificó/recibió
  deadlineDate: string // Fecha límite calculada (incluye sábados como hábiles)
  completedDate?: string // Fecha en que se cumplió la acción

  // Estado del evento
  status: LegalEventStatus
  businessDaysTotal: number // Total de días hábiles del plazo
  businessDaysRemaining: number // Días hábiles restantes (actualizado)
  businessDaysElapsed: number // Días hábiles transcurridos

  // Información contextual
  title: string
  description?: string
  legalBasis: string // Ej: "Art. 154, Ley 142/94"
  companyName?: string
  actionRequired: string // Descripción de la acción que debe tomar el usuario

  // Configuración de alertas
  alertConfig: LegalEventAlertConfig

  // Metadata
  createdAt?: string
  updatedAt?: string
}

/**
 * Tipos de evento legal
 */
export type LegalEventType =
  | 'PLAZO_RECURSO' // Plazo para presentar un recurso
  | 'PLAZO_RESPUESTA_EMPRESA' // Esperando respuesta de la empresa
  | 'PLAZO_RESPUESTA_SUPERSERVICIOS' // Esperando respuesta de Superservicios
  | 'PLAZO_PAGO' // Plazo para realizar pago Art. 155
  | 'PLAZO_TUTELA' // Plazo para acción de tutela
  | 'VENCIMIENTO_FACTURA' // Vencimiento de factura
  | 'SUSPENSION_SERVICIO' // Fecha de posible suspensión

/**
 * Estado del evento legal
 */
export type LegalEventStatus =
  | 'ACTIVO' // En curso, pendiente de acción
  | 'URGENTE' // Menos de 2 días hábiles
  | 'CRITICO' // Último día hábil
  | 'COMPLETADO' // Acción realizada a tiempo
  | 'VENCIDO' // Plazo expirado sin acción
  | 'CANCELADO' // Evento cancelado

/**
 * Configuración de alertas para un evento
 */
export interface LegalEventAlertConfig {
  notifyAt3Days: boolean // Notificar a 3 días hábiles
  notifyAt2Days: boolean // Notificar a 2 días hábiles
  notifyAt1Day: boolean // Notificar a 1 día hábil
  notifyOnLastDay: boolean // Notificar el último día
  notifyOnExpiry: boolean // Notificar al vencer
  emailNotification: boolean // Enviar por email
  pushNotification: boolean // Notificación push (futuro)
}

/**
 * Datos para crear un evento legal
 */
export interface LegalEventFormData {
  claimId?: number | string
  billId?: number | string
  eventType: LegalEventType
  documentType: ClaimDocumentType
  notificationDate: string
  title: string
  description?: string
  companyName?: string
  alertConfig?: Partial<LegalEventAlertConfig>
}

/**
 * Timeline del proceso legal completo
 */
export interface LegalTimeline {
  events: LegalTimelineStep[]
  currentStep: number
  isComplete: boolean
  nextAction?: string
  nextDeadline?: string
}

/**
 * Paso individual en la timeline
 */
export interface LegalTimelineStep {
  order: number
  title: string
  description: string
  date?: string
  deadlineDate?: string
  status: 'completed' | 'current' | 'upcoming' | 'expired' | 'skipped'
  documentType?: ClaimDocumentType
  claimId?: number | string
  icon: 'check' | 'clock' | 'alert' | 'x' | 'arrow'
  color: string // Clase Tailwind
}

/**
 * Resumen de alertas para el dashboard
 */
export interface LegalAlertSummary {
  totalActive: number
  urgent: number // <= 2 días
  critical: number // último día
  expired: number
  nextDeadline?: {
    eventId: number | string
    title: string
    deadlineDate: string
    businessDaysRemaining: number
    actionRequired: string
  }
}

/**
 * Labels para tipos de evento
 */
export const LEGAL_EVENT_TYPE_LABELS: Record<LegalEventType, string> = {
  PLAZO_RECURSO: 'Plazo para recurso',
  PLAZO_RESPUESTA_EMPRESA: 'Respuesta de la empresa',
  PLAZO_RESPUESTA_SUPERSERVICIOS: 'Respuesta de Superservicios',
  PLAZO_PAGO: 'Plazo de pago (Art. 155)',
  PLAZO_TUTELA: 'Plazo para tutela',
  VENCIMIENTO_FACTURA: 'Vencimiento de factura',
  SUSPENSION_SERVICIO: 'Posible suspensión'
}

/**
 * Labels para estados
 */
export const LEGAL_EVENT_STATUS_LABELS: Record<LegalEventStatus, string> = {
  ACTIVO: 'En plazo',
  URGENTE: '¡Urgente!',
  CRITICO: '¡Último día!',
  COMPLETADO: 'Completado',
  VENCIDO: 'Vencido',
  CANCELADO: 'Cancelado'
}

/**
 * Colores para estados
 */
export const LEGAL_EVENT_STATUS_COLORS: Record<
  LegalEventStatus,
  { bg: string; text: string; border: string }
> = {
  ACTIVO: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  URGENTE: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  CRITICO: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-300' },
  COMPLETADO: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  VENCIDO: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-400' },
  CANCELADO: { bg: 'bg-gray-50', text: 'text-gray-500', border: 'border-gray-200' }
}

/**
 * Configuración por defecto de alertas
 */
export const DEFAULT_ALERT_CONFIG: LegalEventAlertConfig = {
  notifyAt3Days: true,
  notifyAt2Days: true,
  notifyAt1Day: true,
  notifyOnLastDay: true,
  notifyOnExpiry: true,
  emailNotification: true,
  pushNotification: false
}
