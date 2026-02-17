/**
 * Tipos para el Analizador Inteligente de Respuestas
 * Funcionalidad: Leer respuestas de la empresa y generar contraargumentos
 *
 * Basado en: El usuario no responde técnicamente a los argumentos de la empresa
 * (Art. 146, Art. 99 Ley 142/94)
 */

import type { ClaimDocumentType } from '~/types/claim'

/**
 * Respuesta analizada de la empresa
 */
export interface ResponseAnalysis {
  id: number | string

  // Relación
  claimId: number | string
  billId?: number | string

  // Texto original
  originalText: string // Texto completo de la respuesta
  source: ResponseSource // De dónde viene el texto

  // Clasificación de la decisión
  decisionType: ResponseDecisionType
  decisionSummary: string // Resumen de la decisión

  // Fundamentos legales detectados
  legalFoundations: LegalFoundation[]

  // Debilidades detectadas en la respuesta
  weaknesses: ResponseWeakness[]

  // Contraargumentos generados
  counterArguments: CounterArgument[]

  // Recomendación de acción
  recommendedAction: RecommendedNextAction
  recommendedDocumentType?: ClaimDocumentType

  // Score de fortaleza del caso
  caseStrengthScore: number // 0-100
  caseStrengthLabel: 'débil' | 'moderado' | 'fuerte' | 'muy_fuerte'

  // Metadata
  analyzedAt: string
  analyzedBy: 'ai' | 'manual' // Si fue por IA o ingresado manualmente
  createdAt?: string
}

/**
 * Origen de la respuesta
 */
export type ResponseSource =
  | 'OCR_SCAN' // Escaneada con OCR
  | 'PDF_UPLOAD' // PDF subido
  | 'MANUAL_INPUT' // Ingresada manualmente
  | 'EMAIL_FORWARD' // Reenviada por email (futuro)

/**
 * Tipo de decisión de la empresa
 */
export type ResponseDecisionType =
  | 'FAVORABLE' // A favor del usuario
  | 'PARCIALMENTE_FAVORABLE' // Parcialmente a favor
  | 'DESFAVORABLE' // En contra del usuario
  | 'SIN_RESPUESTA' // No respondió en el plazo
  | 'EXTEMPORANEA' // Respuesta fuera de plazo por la empresa
  | 'NO_DETERMINADA' // No se pudo clasificar

/**
 * Fundamento legal citado en la respuesta
 */
export interface LegalFoundation {
  article: string // Ej: "Art. 146"
  law: string // Ej: "Ley 142/94"
  fullReference: string // Ej: "Art. 146 de la Ley 142 de 1994"
  citedText?: string // Fragmento citado textualmente
  interpretation: string // Cómo lo usa la empresa
  isCorrectlyApplied: boolean | null // Si se aplica correctamente (null si no se puede determinar)
  counterInterpretation?: string // Interpretación alternativa a favor del usuario
}

/**
 * Debilidad detectada en la respuesta de la empresa
 */
export interface ResponseWeakness {
  type: WeaknessType
  description: string
  severity: 'low' | 'medium' | 'high'
  legalBasis?: string
  exploitStrategy: string // Cómo aprovechar esta debilidad
}

/**
 * Tipos de debilidad
 */
export type WeaknessType =
  | 'CONTRADICCION_INTERNA' // Se contradice en sus argumentos
  | 'OMISION_LEGAL' // No menciona artículos relevantes
  | 'APLICACION_INCORRECTA' // Aplica mal un artículo
  | 'FALTA_PRUEBA' // No aporta prueba de lo que afirma
  | 'VIOLACION_PROCEDIMIENTO' // Violó procedimiento legal
  | 'RESPUESTA_INCOMPLETA' // No responde todos los puntos
  | 'PLAZO_VENCIDO' // Respondió fuera de plazo
  | 'FALTA_NOTIFICACION' // No notificó al usuario de algo obligatorio

/**
 * Contraargumento generado
 */
export interface CounterArgument {
  title: string
  argument: string // Texto del contraargumento
  legalBasis: string[] // Artículos que lo fundamentan
  strength: 'weak' | 'moderate' | 'strong'
  order: number // Orden de presentación sugerido
}

/**
 * Siguiente acción recomendada
 */
export interface RecommendedNextAction {
  action: NextActionType
  title: string
  description: string
  deadline?: string // Fecha límite
  businessDaysRemaining?: number
  urgencyLevel: 'low' | 'medium' | 'high' | 'critical'
  prerequisites: string[] // Requisitos previos (ej: "Pagar Art. 155")
}

/**
 * Tipos de siguiente acción
 */
export type NextActionType =
  | 'RECURSO_REPOSICION'
  | 'RECURSO_APELACION'
  | 'QUEJA_SUPERSERVICIOS'
  | 'ACCION_TUTELA'
  | 'PAGAR_ART_155'
  | 'RECOPILAR_PRUEBAS'
  | 'ESPERAR_RESPUESTA'
  | 'CASO_CERRADO_FAVORABLE'
  | 'CASO_CERRADO_DESFAVORABLE'
  | 'CONSULTAR_ABOGADO'

/**
 * Datos para solicitar análisis de respuesta al backend
 */
export interface ResponseAnalysisRequest {
  claimId: number | string
  text?: string // Texto manual
  file?: File // Archivo para OCR/lectura
  source: ResponseSource
}

/**
 * Labels para tipos de decisión
 */
export const RESPONSE_DECISION_LABELS: Record<ResponseDecisionType, string> = {
  FAVORABLE: 'Favorable ✅',
  PARCIALMENTE_FAVORABLE: 'Parcialmente favorable ⚠️',
  DESFAVORABLE: 'Desfavorable ❌',
  SIN_RESPUESTA: 'Sin respuesta (silencio administrativo)',
  EXTEMPORANEA: 'Extemporánea (fuera de plazo)',
  NO_DETERMINADA: 'No determinada'
}

/**
 * Colores para tipos de decisión
 */
export const RESPONSE_DECISION_COLORS: Record<ResponseDecisionType, { bg: string; text: string }> =
  {
    FAVORABLE: { bg: 'bg-green-100', text: 'text-green-700' },
    PARCIALMENTE_FAVORABLE: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
    DESFAVORABLE: { bg: 'bg-red-100', text: 'text-red-700' },
    SIN_RESPUESTA: { bg: 'bg-purple-100', text: 'text-purple-700' },
    EXTEMPORANEA: { bg: 'bg-orange-100', text: 'text-orange-700' },
    NO_DETERMINADA: { bg: 'bg-gray-100', text: 'text-gray-700' }
  }

/**
 * Labels para tipos de siguiente acción
 */
export const NEXT_ACTION_LABELS: Record<NextActionType, string> = {
  RECURSO_REPOSICION: 'Presentar Recurso de Reposición',
  RECURSO_APELACION: 'Presentar Recurso de Apelación',
  QUEJA_SUPERSERVICIOS: 'Presentar Queja ante Superservicios',
  ACCION_TUTELA: 'Interponer Acción de Tutela',
  PAGAR_ART_155: 'Pagar monto obligatorio (Art. 155)',
  RECOPILAR_PRUEBAS: 'Recopilar evidencia adicional',
  ESPERAR_RESPUESTA: 'Esperar respuesta de la empresa',
  CASO_CERRADO_FAVORABLE: 'Caso resuelto a tu favor',
  CASO_CERRADO_DESFAVORABLE: 'Caso cerrado — evaluar escalamiento',
  CONSULTAR_ABOGADO: 'Consultar con abogado especialista'
}
