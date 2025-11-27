/**
 * Tipos relacionados con facturas (bills)
 */

export interface Bill {
  id: string
  invoiceNumber?: string
  date?: string
  total?: number
  tax?: number
  subtotal?: number
  vendor?: string
  items?: BillItem[]
  imageUrl?: string
  ocrStatus: 'pending' | 'processing' | 'completed' | 'failed'
  ocrData?: OCRData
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

export interface BillUploadResponse {
  bill: Bill
  message?: string
}

export interface BillFormData {
  invoiceNumber?: string
  date?: string
  total?: number
  tax?: number
  subtotal?: number
  vendor?: string
  items?: BillItem[]
}
