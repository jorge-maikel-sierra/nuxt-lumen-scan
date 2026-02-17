/**
 * Tipos relacionados con Puntos de Suministro (SupplyPoints)
 * Módulo 2: Perfil de Suministro - Ley 142/94
 */

/**
 * Punto de suministro (medidor/casa del usuario)
 */
export interface SupplyPoint {
  id: number | string
  userId?: number | string

  // Identificadores del suministro
  nic: string // Número de Identificación del Contador
  meterSerial?: string // Serie del medidor
  niu?: string // Número Interno Único

  // Datos del servicio
  serviceProvider: string // Empresa prestadora (ej: Air-e, Electricaribe)
  providerNit?: string
  stratum: number // Estrato socioeconómico (1-6)
  serviceType: 'electricity' | 'gas' | 'water' | 'sewage'

  // Ubicación
  address: string
  city?: string
  department?: string
  neighborhood?: string

  // Datos del titular
  accountHolder: string
  accountNumber?: string

  // Estado
  isActive: boolean
  isPrimary: boolean // Punto de suministro principal

  // Metadata
  createdAt?: string
  updatedAt?: string
}

/**
 * Datos del formulario para crear/editar un punto de suministro
 */
export interface SupplyPointFormData {
  nic: string
  meterSerial?: string
  niu?: string
  serviceProvider: string
  providerNit?: string
  stratum: number
  serviceType: 'electricity' | 'gas' | 'water' | 'sewage'
  address: string
  city?: string
  department?: string
  neighborhood?: string
  accountHolder: string
  accountNumber?: string
  isPrimary?: boolean
}

/**
 * Resumen de un punto de suministro para listas
 */
export interface SupplyPointSummary {
  id: number | string
  nic: string
  address: string
  serviceProvider: string
  stratum: number
  isActive: boolean
  billCount?: number
  lastBillDate?: string
}
