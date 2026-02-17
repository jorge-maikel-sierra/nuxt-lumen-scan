/**
 * Tipos relacionados con Evidencia y Archivos
 * Módulo 6: Upload de fotos, PDFs y documentos de soporte
 */

/**
 * Tipos de evidencia que se pueden subir
 */
export type EvidenceType =
  | 'FOTO_MEDIDOR' // Foto del medidor (lectura actual)
  | 'FOTO_FACTURA' // Foto de la factura física
  | 'PDF_FACTURA' // PDF digital de la factura
  | 'PDF_RESPUESTA' // PDF de respuesta de la empresa
  | 'RADICADO' // Comprobante de radicación
  | 'DOCUMENTO_IDENTIDAD' // Copia del documento de identidad
  | 'CONTRATO_SERVICIO' // Contrato de servicio
  | 'OTRO' // Otro documento de soporte

/**
 * Evidencia/archivo adjunto
 */
export interface Evidence {
  id: number | string

  // Relaciones
  userId?: number | string
  claimId?: number | string
  billId?: number | string

  // Datos del archivo
  fileName: string
  originalName: string
  mimeType: string
  fileSize: number // bytes
  filePath: string // ruta en el servidor

  // Clasificación
  evidenceType: EvidenceType
  description?: string

  // Metadata de imagen (si aplica)
  width?: number
  height?: number

  // URLs
  url?: string // URL para descargar/ver
  thumbnailUrl?: string // URL de miniatura

  // Metadata
  createdAt?: string
  updatedAt?: string
}

/**
 * Datos para subir evidencia
 */
export interface EvidenceUploadData {
  file: File
  evidenceType: EvidenceType
  description?: string
  claimId?: number | string
  billId?: number | string
}

/**
 * Respuesta al subir evidencia
 */
export interface EvidenceUploadResponse {
  message?: string
  data?: Evidence
  id?: number | string
  fileName?: string
  filePath?: string
}

/**
 * Labels legibles para tipos de evidencia
 */
export const EVIDENCE_TYPE_LABELS: Record<EvidenceType, string> = {
  FOTO_MEDIDOR: 'Foto del medidor',
  FOTO_FACTURA: 'Foto de la factura',
  PDF_FACTURA: 'PDF de la factura',
  PDF_RESPUESTA: 'Respuesta de la empresa',
  RADICADO: 'Comprobante de radicación',
  DOCUMENTO_IDENTIDAD: 'Documento de identidad',
  CONTRATO_SERVICIO: 'Contrato de servicio',
  OTRO: 'Otro documento',
}

/**
 * MIME types permitidos por tipo de evidencia
 */
export const EVIDENCE_ALLOWED_MIMES: Record<EvidenceType, string[]> = {
  FOTO_MEDIDOR: ['image/jpeg', 'image/png', 'image/webp'],
  FOTO_FACTURA: ['image/jpeg', 'image/png', 'image/webp'],
  PDF_FACTURA: ['application/pdf'],
  PDF_RESPUESTA: ['application/pdf'],
  RADICADO: ['application/pdf', 'image/jpeg', 'image/png'],
  DOCUMENTO_IDENTIDAD: ['application/pdf', 'image/jpeg', 'image/png'],
  CONTRATO_SERVICIO: ['application/pdf'],
  OTRO: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
}

/**
 * Tamaño máximo por tipo (en bytes)
 */
export const EVIDENCE_MAX_SIZE: Record<EvidenceType, number> = {
  FOTO_MEDIDOR: 10 * 1024 * 1024, // 10MB
  FOTO_FACTURA: 10 * 1024 * 1024,
  PDF_FACTURA: 20 * 1024 * 1024, // 20MB
  PDF_RESPUESTA: 20 * 1024 * 1024,
  RADICADO: 10 * 1024 * 1024,
  DOCUMENTO_IDENTIDAD: 10 * 1024 * 1024,
  CONTRATO_SERVICIO: 20 * 1024 * 1024,
  OTRO: 20 * 1024 * 1024,
}
