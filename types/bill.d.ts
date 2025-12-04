/**
 * Tipos relacionados con facturas (bills)
 */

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
  
  // Número de factura/documento
  invoiceNumber?: string
  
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
  
  // Número de factura
  invoiceNumber?: string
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
