/**
 * Tipos relacionados con facturas (bills)
 */

/**
 * Tipo de facturación según Ley 142/94
 */
export type BillingType = 'REAL' | 'ESTIMADA' | 'PROMEDIO' | 'DESCONOCIDO'

/**
 * Respuesta del backend después del OCR
 * El backend ahora solo devuelve el texto crudo y metadatos
 */
export interface BillOCRResponse {
  id: number | string
  fullTextDetected: string
  imagePath: string
  createdAt: string
  updatedAt: string
}

/**
 * Bill completa con datos extraídos (parseados en frontend)
 */
export interface Bill {
  id: number | string

  // Texto crudo del OCR (del backend)
  fullTextDetected?: string
  imagePath?: string

  // ═══════════════════════════════════════════════════════════════
  // Campos extraídos en el FRONTEND desde fullTextDetected
  // ═══════════════════════════════════════════════════════════════

  // Datos de la empresa de servicios
  serviceProvider?: string
  providerNit?: string

  // Datos del suscriptor
  accountHolder?: string
  stratum?: string
  niu?: string
  nic?: string

  // Direcciones
  serviceAddress?: string
  mailingAddress?: string

  // Fechas
  issueDate?: string
  dueDate?: string
  suspensionDate?: string
  billingPeriod?: string

  // Valores monetarios
  totalAmount?: number
  monthlyTotal?: number // Total del mes sin incluir tasa de seguridad
  energyCharge?: number
  cleaningService?: number
  publicLighting?: number
  securityFee?: number

  // Consumo y lecturas del medidor
  kwhUsage?: number | null
  previousReading?: number | null
  currentReading?: number | null
  // Factor multiplicador usado en la lectura
  multiplier?: number | null
  // Promedio de consumo histórico (últimos 6 meses)
  averageConsumption?: number | null
  // Días de consumo en el periodo
  consumptionDays?: number | null
  // Tipo de energía (p.ej. 'Energía activa')
  energyType?: string | null
  // Número de medidor
  meterNumber?: string | null
  // Documentos vencidos (cantidad)
  overdueDocuments?: number | null
  // Documento del suscriptor (NIT o CC)
  subscriberDocument?: string | null

  // Número de factura/documento
  invoiceNumber?: string

  // ═══════════════════════════════════════════════════════════════
  // Campos de Factura Justa - Ley 142/94
  // ═══════════════════════════════════════════════════════════════

  // Tipo de facturación (Art. 146)
  billingType?: BillingType

  // Detección de impugnabilidad
  isImpugnable?: boolean
  impugnableReasons?: string[]

  // Consumo promedio histórico (para comparación)
  averageConsumption?: number
  consumptionDeviation?: number // % de desviación del promedio

  // Relaciones
  supplyPointId?: number | string
  claimIds?: (number | string)[]

  // Metadata
  status?: 'pending' | 'processing' | 'completed' | 'failed'
  createdAt?: string
  updatedAt?: string
}

/**
 * Datos del formulario para editar la factura
 */
export interface BillFormData {
  // Datos de la empresa de servicios
  serviceProvider?: string
  providerNit?: string

  // Datos del suscriptor
  accountHolder?: string
  stratum?: string
  niu?: string
  nic?: string

  // Direcciones
  serviceAddress?: string
  mailingAddress?: string

  // Fechas
  issueDate?: string
  dueDate?: string
  suspensionDate?: string
  billingPeriod?: string

  // Valores monetarios
  totalAmount?: number
  monthlyTotal?: number // Total del mes sin incluir tasa de seguridad
  energyCharge?: number
  cleaningService?: number
  publicLighting?: number
  securityFee?: number

  // Consumo
  kwhUsage?: number | null
  previousReading?: number | null
  currentReading?: number | null
  multiplier?: number | null
  consumptionDays?: number | null
  energyType?: string | null
  meterNumber?: string | null
  overdueDocuments?: number | null
  subscriberDocument?: string | null

  // Número de factura
  invoiceNumber?: string

  // Factura Justa
  billingType?: BillingType
  supplyPointId?: number | string
  averageConsumption?: number
}

/**
 * Respuesta del backend AdonisJS al subir una factura
 */
export interface BillUploadResponse {
  message?: string
  data?: BillOCRResponse
  // O directamente los campos si no viene envuelto
  id?: number | string
  fullTextDetected?: string
  imagePath?: string
  createdAt?: string
  updatedAt?: string
}

/**
 * Análisis de impugnabilidad de una factura
 */
export interface BillImpugnabilityAnalysis {
  isImpugnable: boolean
  reasons: string[]
  billingType: BillingType
  riskLevel: 'low' | 'medium' | 'high'
  recommendedAction?: string
  applicableLaws: string[]
}

/**
 * Labels para tipos de facturación
 */
export const BILLING_TYPE_LABELS: Record<BillingType, string> = {
  REAL: 'Lectura Real',
  ESTIMADA: 'Estimación (Art. 146)',
  PROMEDIO: 'Promedio',
  DESCONOCIDO: 'No determinado'
}

/**
 * Colores para tipos de facturación
 */
export const BILLING_TYPE_COLORS: Record<BillingType, { bg: string; text: string }> = {
  REAL: { bg: 'bg-green-100', text: 'text-green-700' },
  ESTIMADA: { bg: 'bg-red-100', text: 'text-red-700' },
  PROMEDIO: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  DESCONOCIDO: { bg: 'bg-gray-100', text: 'text-gray-700' }
}
