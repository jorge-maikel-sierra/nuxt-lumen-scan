/**
 * Tipos relacionados con facturas (bills)
 */

export interface Bill {
  id: number | string
  invoiceNumber?: string
  date?: string
  // Campos del backend AdonisJS (camelCase)
  issueDate?: string
  totalAmount?: number
  total?: number
  tax?: number
  subtotal?: number
  vendor?: string
  items?: BillItem[]
  imageUrl?: string
  imagePath?: string
  status?: 'pending' | 'processing' | 'completed' | 'failed'
  ocrStatus?: 'pending' | 'processing' | 'completed' | 'failed'
  ocrData?: OCRData
  rawResponse?: string
  kwhUsage?: number | null
  createdAt?: string
  updatedAt?: string
}

export interface BillItem {
  description: string
  quantity?: number
  unitPrice?: number
  total?: number
}

export interface OCRData {
  rawText?: string
  extractedFields?: Record<string, unknown>
  confidence?: number
}

// Respuesta del backend AdonisJS
export interface BillUploadResponse {
  message: string
  data: Bill
}

export interface BillFormData {
  invoiceNumber?: string
  date?: string
  total?: number
  tax?: number
  subtotal?: number
  vendor?: string
  kwhUsage?: number | null
  items?: BillItem[]
}
