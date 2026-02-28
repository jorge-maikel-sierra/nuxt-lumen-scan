/**
 * Tipos relacionados con Reclamaciones Legales
 * Alineados con el modelo LegalClaim del backend AdonisJS
 * Módulo 4: Generación de Documentos Legales - Ley 142/94
 */

/**
 * Tipos de documento legal (coincide con backend claimType)
 * Backend soporta: PETICION_INICIAL, RECURSO_REPOSICION, RECURSO_QUEJA
 */
export type ClaimDocumentType =
  | 'PETICION_INICIAL' // Derecho de petición (Art. 152-153)
  | 'RECURSO_REPOSICION' // Recurso de reposición (Art. 154)
  | 'RECURSO_QUEJA' // Queja ante la Superintendencia
  | 'RECURSO_APELACION' // Recurso de apelación (Art. 158)
  | 'QUEJA_SUPERSERVICIOS' // Queja ante Superservicios
  | 'ACCION_TUTELA' // Acción de tutela

/**
 * Estados posibles de una reclamación (coincide con backend status)
 */
export type ClaimStatus =
  | 'BORRADOR' // Documento creado pero no finalizado
  | 'GENERADO' // Documento listo para presentar
  | 'RADICADO' // Presentado ante la empresa
  | 'RESPUESTA_RECIBIDA' // Empresa respondió
  | 'FINALIZADO' // Proceso terminado
  | 'EXTEMPORANEO' // Fuera de plazo legal

/**
 * Motivos de reclamación (usado en el frontend, enviado como argumentText al backend)
 */
export type ClaimReason =
  | 'FACTURACION_ESTIMADA' // Art. 146 - Facturación sin lectura real
  | 'COBRO_EXCESIVO' // Cobro superior al consumo real
  | 'DOBLE_FACTURACION' // Cobro duplicado del mismo período
  | 'SERVICIO_NO_PRESTADO' // Cobro por servicio no recibido
  | 'ERROR_LECTURA' // Error en la lectura del medidor
  | 'CONSUMO_ATIPICO' // Consumo inusualmente alto
  | 'COBRO_INDEBIDO' // Cobros no autorizados en la factura
  | 'OTRO' // Otro motivo

/**
 * Evidencia adjunta a una reclamación (modelo ClaimEvidence del backend)
 */
export interface ClaimEvidence {
  id: number | string
  legalClaimId: number | string
  evidenceType: ClaimEvidenceType
  filePath: string
  originalName: string
  mimeType: string
  fileSize: number
  description?: string
  createdAt?: string
  updatedAt?: string
}

/**
 * Tipos de evidencia (coincide con backend)
 */
export type ClaimEvidenceType = 'FOTO_MEDIDOR' | 'RESPUESTA_EMPRESA' | 'COMPROBANTE_PAGO' | 'OTRO'

/**
 * Reclamación legal completa (modelo LegalClaim del backend)
 */
export interface Claim {
  id: number | string

  // Relaciones (FK del backend)
  userId?: number | string
  billId: number | string
  supplyPointId?: number | string
  parentClaimId?: number | string

  // Tipo y estado (campos del modelo)
  claimType: ClaimDocumentType // Backend usa 'claimType', no 'documentType'
  status: ClaimStatus
  argumentText?: string // Backend usa 'argumentText' para el motivo detallado

  // Datos del documento generado
  generatedDocument?: string // HTML del documento (backend: 'generatedDocument')
  documentPath?: string // Path al PDF en el servidor

  // Datos de radicación
  filingNumber?: string

  // Fechas importantes (backend usa DateTime de Luxon)
  notificationDate?: string // Fecha de notificación de respuesta
  deadlineDate?: string // Fecha límite de 5 días hábiles
  filedDate?: string // Fecha de radicación

  // Art. 155 - Pago de lo no reclamado
  isUndisputedPaid: boolean
  undisputedPaymentAmount?: number

  // Notas adicionales
  notes?: string

  // Campos computados por el backend
  isWithinDeadline?: boolean
  daysRemaining?: number

  // Relaciones cargadas
  bill?: {
    id: number | string
    totalAmount?: number
    invoiceNumber?: string
    serviceProvider?: string
    billingPeriod?: string
    issueDate?: string
    disputableAmount?: number
    undisputedAmount?: number
  }
  supplyPoint?: {
    id: number | string
    nic: string
    address: string
    serviceProvider: string
  }
  evidences?: ClaimEvidence[]
  childClaims?: Claim[]

  // Metadata
  createdAt?: string
  updatedAt?: string
}

/**
 * Datos del formulario para crear una reclamación (POST /api/v1/claims)
 * Campos que el backend espera en store()
 */
export interface ClaimFormData {
  billId: number | string
  supplyPointId?: number | string
  claimType: ClaimDocumentType // Backend espera 'claimType'
  argumentText?: string // Backend espera 'argumentText'
  parentClaimId?: number | string
  generatedDocument?: string // HTML del documento generado
  status?: ClaimStatus // Estado inicial (BORRADOR o GENERADO)
}

/**
 * Variables dinámicas para el motor de plantillas de documentos (frontend only)
 */
export interface ClaimTemplateVariables {
  // Datos del reclamante
  fullName: string
  identificationNumber?: string
  identificationType?: string // CC, NIT, CE
  address: string
  city: string
  phone?: string
  email: string

  // Datos del suministro
  nic: string
  meterSerial?: string
  serviceAddress: string
  stratum: number
  accountNumber?: string

  // Datos de la empresa
  companyName: string
  companyNit?: string
  companyAddress?: string
  companyCity?: string

  // Datos de la factura
  invoiceNumber?: string
  billingPeriod?: string
  issueDate: string
  totalAmount: number
  totalAmountFormatted: string

  // Valores desglosados
  energyCharge?: number
  cleaningService?: number
  publicLighting?: number

  // Datos técnicos de consumo
  multiplier?: number
  consumptionDays?: number
  energyType?: string
  meterNumber?: string
  overdueDocuments?: number
  subscriberDocument?: string // NIT o CC del suscriptor

  // Datos de la reclamación
  reason: string
  reasonDetail: string
  claimedAmount: number
  claimedAmountFormatted: string
  obligatoryPayment?: number
  obligatoryPaymentFormatted?: string
  differenceAmount?: number
  differenceAmountFormatted?: string

  // Datos del consumo
  kwhUsage?: number
  previousReading?: number
  currentReading?: number
  averageConsumption?: number

  // Fechas
  currentDate: string
  currentDateFormatted: string
  filingDeadline?: string
  responseDeadline?: string

  // Artículos legales aplicables
  applicableLaws: string[]
}

/**
 * Resumen de reclamación para listas
 */
export interface ClaimSummary {
  id: number | string
  claimType: ClaimDocumentType
  status: ClaimStatus
  billId: number | string
  filedDate?: string
  deadlineDate?: string
  isWithinDeadline?: boolean
  daysRemaining?: number
  createdAt?: string
}

/**
 * Transición de estado permitida
 */
export interface ClaimStatusTransition {
  from: ClaimStatus
  to: ClaimStatus
  label: string
  requiresEvidence?: boolean
  requiresDate?: boolean
}

/**
 * Mapeo de transiciones válidas de estado (alineado con backend)
 */
export const CLAIM_STATUS_TRANSITIONS: ClaimStatusTransition[] = [
  { from: 'BORRADOR', to: 'GENERADO', label: 'Generar documento' },
  { from: 'GENERADO', to: 'RADICADO', label: 'Marcar como radicado', requiresDate: true },
  {
    from: 'RADICADO',
    to: 'RESPUESTA_RECIBIDA',
    label: 'Registrar respuesta',
    requiresEvidence: true,
    requiresDate: true
  },
  { from: 'RESPUESTA_RECIBIDA', to: 'FINALIZADO', label: 'Finalizar proceso' }
]

/**
 * Labels legibles para tipos de documento
 */
export const CLAIM_DOCUMENT_TYPE_LABELS: Record<ClaimDocumentType, string> = {
  PETICION_INICIAL: 'Derecho de Petición',
  RECURSO_REPOSICION: 'Recurso de Reposición',
  RECURSO_QUEJA: 'Queja ante Superservicios',
  RECURSO_APELACION: 'Recurso de Apelación',
  QUEJA_SUPERSERVICIOS: 'Queja ante Superservicios',
  ACCION_TUTELA: 'Acción de Tutela'
}

/**
 * Labels legibles para estados
 */
export const CLAIM_STATUS_LABELS: Record<ClaimStatus, string> = {
  BORRADOR: 'Borrador',
  GENERADO: 'Generado',
  RADICADO: 'Radicado',
  RESPUESTA_RECIBIDA: 'Respuesta recibida',
  FINALIZADO: 'Finalizado',
  EXTEMPORANEO: 'Extemporáneo'
}

/**
 * Colores para estados (clases Tailwind)
 */
export const CLAIM_STATUS_COLORS: Record<ClaimStatus, { bg: string; text: string }> = {
  BORRADOR: { bg: 'bg-gray-100', text: 'text-gray-700' },
  GENERADO: { bg: 'bg-blue-100', text: 'text-blue-700' },
  RADICADO: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  RESPUESTA_RECIBIDA: { bg: 'bg-purple-100', text: 'text-purple-700' },
  FINALIZADO: { bg: 'bg-green-100', text: 'text-green-700' },
  EXTEMPORANEO: { bg: 'bg-red-100', text: 'text-red-800' }
}

/**
 * Labels legibles para motivos de reclamación
 */
export const CLAIM_REASON_LABELS: Record<ClaimReason, string> = {
  FACTURACION_ESTIMADA: 'Facturación por estimación (Art. 146)',
  COBRO_EXCESIVO: 'Cobro excesivo',
  DOBLE_FACTURACION: 'Doble facturación',
  SERVICIO_NO_PRESTADO: 'Servicio no prestado',
  ERROR_LECTURA: 'Error en lectura del medidor',
  CONSUMO_ATIPICO: 'Consumo atípico',
  COBRO_INDEBIDO: 'Cobros indebidos',
  OTRO: 'Otro motivo'
}

/**
 * Labels para tipos de evidencia
 */
export const CLAIM_EVIDENCE_TYPE_LABELS: Record<ClaimEvidenceType, string> = {
  FOTO_MEDIDOR: 'Foto del medidor',
  RESPUESTA_EMPRESA: 'Respuesta de la empresa',
  COMPROBANTE_PAGO: 'Comprobante de pago',
  OTRO: 'Otro documento'
}

// =============================================
// Tipos para acciones de reclamos (PDF / Email)
// =============================================

/**
 * Payload para enviar un reclamo por email
 * POST /api/v1/claims/:id/send-email
 */
export interface SendClaimEmailPayload {
  to: string
  subject: string
  message: string
}

/**
 * Respuesta exitosa del endpoint de envío de email
 */
export interface SendClaimEmailResponse {
  message: string
  sentTo: string
  claimId: number | string
}

/**
 * Respuesta de error 400 cuando faltan datos del perfil
 */
export interface ClaimProfileIncompleteError {
  message: string
  missingFields: string[]
}

/**
 * Mapeo de campos del backend a labels legibles en español
 */
export const PROFILE_FIELD_LABELS: Record<string, string> = {
  fullName: 'Nombre completo',
  full_name: 'Nombre completo',
  cedula: 'Número de cédula',
  identification_number: 'Número de cédula',
  identificationNumber: 'Número de cédula',
  email: 'Correo electrónico',
  phone: 'Teléfono',
  address: 'Dirección',
  city: 'Ciudad'
}

/**
 * Genera un asunto de email inteligente según el tipo de reclamo
 */
export function getDefaultEmailSubject(claimType: ClaimDocumentType, nic?: string): string {
  const nicSuffix = nic ? ` - NIC ${nic}` : ''
  const subjects: Partial<Record<ClaimDocumentType, string>> = {
    PETICION_INICIAL: `Derecho de Petición${nicSuffix}`,
    RECURSO_REPOSICION: `Recurso de Reposición${nicSuffix}`,
    RECURSO_QUEJA: `Recurso de Queja ante Superintendencia${nicSuffix}`,
    RECURSO_APELACION: `Recurso de Apelación${nicSuffix}`,
    QUEJA_SUPERSERVICIOS: `Queja ante Superservicios${nicSuffix}`,
    ACCION_TUTELA: `Acción de Tutela${nicSuffix}`
  }
  return subjects[claimType] || `Reclamación Legal${nicSuffix}`
}

/**
 * Genera un mensaje de email profesional por defecto
 */
export function getDefaultEmailMessage(claimType: ClaimDocumentType, companyName?: string): string {
  const empresa = companyName || 'la empresa prestadora del servicio'
  const tipoDoc = CLAIM_DOCUMENT_TYPE_LABELS[claimType] || 'documento legal'
  return `Cordial saludo,

Adjunto al presente correo electrónico encontrará ${tipoDoc} dirigido a ${empresa}, en ejercicio de los derechos consagrados en la Ley 142 de 1994 y demás normas concordantes.

Agradezco su atención y quedo atento(a) a su respuesta dentro de los términos legales establecidos.

Atentamente,`
}
