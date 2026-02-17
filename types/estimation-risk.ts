/**
 * Tipos para el Detector de Riesgo de Facturación Estimada
 * Funcionalidad: Evaluar si la empresa puede legalmente estimar el consumo
 *
 * Basado en: La discusión central del caso gira en torno al Art. 146 Ley 142/94
 */

/**
 * Evaluación de riesgo de facturación estimada
 */
export interface EstimationRiskAssessment {
  // Score general de riesgo (0-100, donde 100 = máximo riesgo para la empresa)
  riskScore: number
  riskLevel: 'bajo' | 'medio' | 'alto' | 'muy_alto'
  riskLabel: string

  // Factores evaluados
  factors: EstimationRiskFactor[]

  // Conclusión
  companyCanEstimate: boolean // Si la empresa tiene derecho a estimar
  userHasDefense: boolean // Si el usuario tiene argumentos sólidos
  estimationIsJustified: boolean // Si la estimación parece justificada

  // Artículos aplicables
  applicableLaws: string[]

  // Recomendaciones
  recommendations: EstimationRecommendation[]

  // Pruebas sugeridas a recopilar
  suggestedEvidence: SuggestedEvidence[]
}

/**
 * Factor individual de riesgo
 */
export interface EstimationRiskFactor {
  id: string
  question: string // Pregunta al usuario
  answer: boolean | null // true/false/null(no respondida)
  weight: number // Peso en el score (1-10)
  favorableForUser: boolean // Si la respuesta favorece al usuario
  explanation: string
  legalBasis?: string
}

/**
 * Preguntas del formulario de evaluación
 */
export interface EstimationQuestion {
  id: string
  question: string
  helpText: string
  category: EstimationQuestionCategory
  legalBasis: string
  weight: number
  favorableAnswer: boolean // Qué respuesta favorece al usuario
}

/**
 * Categorías de preguntas
 */
export type EstimationQuestionCategory =
  | 'ACCESO_MEDIDOR' // Sobre acceso al medidor
  | 'NOTIFICACION' // Sobre notificaciones recibidas
  | 'ESTADO_MEDIDOR' // Sobre estado del medidor
  | 'HISTORIAL' // Sobre historial de estimaciones
  | 'PROCEDIMIENTO' // Sobre procedimientos de la empresa

/**
 * Recomendación basada en la evaluación
 */
export interface EstimationRecommendation {
  priority: 'alta' | 'media' | 'baja'
  title: string
  description: string
  actionType: 'document' | 'evidence' | 'payment' | 'legal'
  legalBasis?: string
}

/**
 * Evidencia sugerida a recopilar
 */
export interface SuggestedEvidence {
  type: string
  description: string
  importance: 'obligatoria' | 'recomendada' | 'opcional'
  howToObtain: string
  legalValue: string // Por qué es valiosa legalmente
}

/**
 * Preguntas predefinidas para el formulario de evaluación
 * Art. 146 Ley 142/94: Condiciones para facturación estimada
 */
export const ESTIMATION_QUESTIONS: EstimationQuestion[] = [
  {
    id: 'access_granted',
    question: '¿Permitió el acceso al medidor al funcionario de la empresa?',
    helpText:
      'Si usted impidió que la empresa tomara la lectura, la estimación puede estar justificada.',
    category: 'ACCESO_MEDIDOR',
    legalBasis: 'Art. 146, parágrafo 1, Ley 142/94',
    weight: 9,
    favorableAnswer: true // Si permitió acceso, la empresa NO debería estimar
  },
  {
    id: 'access_notification',
    question: '¿Recibió notificación previa de la visita para toma de lectura?',
    helpText:
      'La empresa debe notificar antes de la visita. Si no lo hizo, la estimación puede ser impugnable.',
    category: 'NOTIFICACION',
    legalBasis: 'Art. 146, Ley 142/94',
    weight: 7,
    favorableAnswer: false // Si NO recibió notificación, favorece al usuario
  },
  {
    id: 'damage_notification',
    question: '¿Recibió notificación de daño o irregularidad en el medidor?',
    helpText: 'Si la empresa detectó daño en el medidor, debe notificarlo formalmente.',
    category: 'NOTIFICACION',
    legalBasis: 'Art. 144, Ley 142/94',
    weight: 6,
    favorableAnswer: false // Si NO recibió, favorece al usuario
  },
  {
    id: 'meter_installed',
    question: '¿Tiene medidor instalado en su inmueble?',
    helpText: 'Todo suscriptor debe tener un medidor. Si no lo tiene, la empresa debe instalarlo.',
    category: 'ESTADO_MEDIDOR',
    legalBasis: 'Art. 144, Ley 142/94',
    weight: 8,
    favorableAnswer: true // Si tiene medidor, la empresa DEBE leerlo
  },
  {
    id: 'meter_accessible',
    question: '¿El medidor es accesible desde la vía pública o zona común?',
    helpText:
      'Si el medidor está en un lugar accesible, la empresa no puede alegar imposibilidad de lectura.',
    category: 'ACCESO_MEDIDOR',
    legalBasis: 'Art. 146, Ley 142/94',
    weight: 8,
    favorableAnswer: true // Si es accesible, la empresa NO tiene excusa
  },
  {
    id: 'consecutive_estimates',
    question: '¿Ha recibido más de 2 facturas consecutivas con estimación?',
    helpText:
      'La empresa no puede facturar por estimación más de 5 períodos consecutivos (Art. 150).',
    category: 'HISTORIAL',
    legalBasis: 'Art. 150, Ley 142/94',
    weight: 9,
    favorableAnswer: true // Si más de 2 consecutivas, la empresa está incumpliendo
  },
  {
    id: 'meter_seal_intact',
    question: '¿Los sellos del medidor están intactos?',
    helpText: 'Si los sellos están intactos, no se puede alegar manipulación del medidor.',
    category: 'ESTADO_MEDIDOR',
    legalBasis: 'Art. 144, Ley 142/94',
    weight: 7,
    favorableAnswer: true // Si intactos, no hay manipulación
  },
  {
    id: 'recalculation_explained',
    question: '¿La empresa explicó en detalle cómo calculó el recálculo de consumo?',
    helpText: 'La empresa debe explicar la metodología del recálculo de forma clara.',
    category: 'PROCEDIMIENTO',
    legalBasis: 'Art. 148, Ley 142/94',
    weight: 7,
    favorableAnswer: false // Si NO explicó, favorece al usuario
  },
  {
    id: 'meter_inspection_done',
    question: '¿La empresa realizó inspección técnica del medidor?',
    helpText: 'Antes de facturar por estimación, la empresa debe verificar el estado del medidor.',
    category: 'PROCEDIMIENTO',
    legalBasis: 'Art. 149, Ley 142/94',
    weight: 8,
    favorableAnswer: false // Si NO inspeccionó, favorece al usuario
  },
  {
    id: 'payment_agreement_offered',
    question: '¿La empresa le ofreció un acuerdo de pago?',
    helpText: 'En casos de recálculo, la empresa suele ofrecer facilidades de pago.',
    category: 'PROCEDIMIENTO',
    legalBasis: 'Art. 97, Ley 142/94',
    weight: 3,
    favorableAnswer: false // No afecta directamente la legalidad
  }
]

/**
 * Labels para niveles de riesgo
 */
export const RISK_LEVEL_LABELS: Record<string, string> = {
  bajo: 'La empresa parece tener fundamentos válidos para la estimación',
  medio: 'Existen argumentos parciales a favor del usuario',
  alto: 'Hay argumentos fuertes para impugnar la estimación',
  muy_alto: 'La estimación parece injustificada — alta probabilidad de éxito en reclamación'
}

/**
 * Colores para niveles de riesgo (riesgo para la empresa = oportunidad para el usuario)
 */
export const RISK_LEVEL_COLORS: Record<string, { bg: string; text: string; progress: string }> = {
  bajo: { bg: 'bg-red-50', text: 'text-red-700', progress: 'bg-red-500' },
  medio: { bg: 'bg-yellow-50', text: 'text-yellow-700', progress: 'bg-yellow-500' },
  alto: { bg: 'bg-green-50', text: 'text-green-700', progress: 'bg-green-500' },
  muy_alto: { bg: 'bg-emerald-50', text: 'text-emerald-700', progress: 'bg-emerald-500' }
}
