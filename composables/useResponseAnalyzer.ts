/**
 * Composable: Analizador Inteligente de Respuestas
 *
 * Analiza respuestas de la empresa para detectar:
 * - Tipo de decisión (favorable, desfavorable, etc.)
 * - Fundamentos legales citados y su correcta aplicación
 * - Debilidades argumentativas
 * - Contraargumentos sugeridos
 * - Siguiente acción recomendada
 */

import type {
  ResponseAnalysis,
  ResponseDecisionType,
  LegalFoundation,
  ResponseWeakness,
  WeaknessType,
  CounterArgument,
  RecommendedNextAction
} from '~/types/response-analysis'

/**
 * Patrones de detección para análisis rápido (sin IA)
 */
const DECISION_PATTERNS: Array<{ type: ResponseDecisionType; patterns: RegExp[] }> = [
  {
    type: 'FAVORABLE',
    patterns: [
      /se accede a lo solicitado/i,
      /se resuelve a favor/i,
      /procede la reclamaci[oó]n/i,
      /se reconoce el derecho/i,
      /se ordena el ajuste/i,
      /se procede a la devoluci[oó]n/i,
      /queda sin efecto/i
    ]
  },
  {
    type: 'PARCIALMENTE_FAVORABLE',
    patterns: [
      /parcialmente procedente/i,
      /se accede parcialmente/i,
      /se reconoce en parte/i,
      /ajuste parcial/i
    ]
  },
  {
    type: 'DESFAVORABLE',
    patterns: [
      /no procede/i,
      /se niega lo solicitado/i,
      /improcedente/i,
      /no se accede/i,
      /se ratifica la facturaci[oó]n/i,
      /confirma el cobro/i,
      /se mantiene el valor/i,
      /no hay lugar/i,
      /no se encuentra m[eé]rito/i
    ]
  },
  {
    type: 'EXTEMPORANEA',
    patterns: [/fuera del t[eé]rmino/i, /extemporáne/i, /vencido el plazo/i]
  }
]

const LEGAL_REFERENCE_PATTERNS: Array<{ regex: RegExp; article: string; law: string }> = [
  { regex: /art[íi]culo\s+146/i, article: 'Art. 146', law: 'Ley 142/94' },
  { regex: /art[íi]culo\s+149/i, article: 'Art. 149', law: 'Ley 142/94' },
  { regex: /art[íi]culo\s+150/i, article: 'Art. 150', law: 'Ley 142/94' },
  { regex: /art[íi]culo\s+152/i, article: 'Art. 152', law: 'Ley 142/94' },
  { regex: /art[íi]culo\s+154/i, article: 'Art. 154', law: 'Ley 142/94' },
  { regex: /art[íi]culo\s+155/i, article: 'Art. 155', law: 'Ley 142/94' },
  { regex: /art[íi]culo\s+99/i, article: 'Art. 99', law: 'Ley 142/94' },
  { regex: /art[íi]culo\s+56/i, article: 'Art. 56', law: 'Ley 142/94' },
  { regex: /ley\s+142\s+de\s+1994/i, article: 'Ley 142', law: 'Ley 142/94' },
  { regex: /resoluci[oó]n\s+CREG\s+\d+/i, article: 'Resolución CREG', law: 'CREG' },
  { regex: /decreto\s+\d+/i, article: 'Decreto', law: 'Decreto reglamentario' },
  { regex: /c[oó]digo\s+contencioso/i, article: 'CPACA', law: 'Ley 1437/11' },
  { regex: /ley\s+1437/i, article: 'CPACA', law: 'Ley 1437/11' }
]

const WEAKNESS_PATTERNS: Array<{
  type: WeaknessType
  patterns: RegExp[]
  description: string
  exploitStrategy: string
}> = [
  {
    type: 'FALTA_PRUEBA',
    patterns: [
      /seg[uú]n (nuestros )?registros/i,
      /de acuerdo (con|a) (nuestros )?sistemas/i,
      /seg[uú]n la informaci[oó]n/i
    ],
    description: 'La empresa afirma hechos sin aportar prueba documental específica',
    exploitStrategy:
      'Exigir que la empresa aporte las pruebas documentales que respalden su afirmación (Art. 99 Ley 142/94)'
  },
  {
    type: 'VIOLACION_PROCEDIMIENTO',
    patterns: [/estimaci[oó]n/i, /promedi/i, /consumo estimado/i],
    description: 'La empresa realizó estimación de consumo sin cumplir requisitos del Art. 146',
    exploitStrategy:
      'Verificar si se dejó constancia de la imposibilidad de medición y si se notificó al usuario previamente'
  },
  {
    type: 'OMISION_LEGAL',
    patterns: [/no menciona/i, /sin perjuicio/i],
    description: 'La empresa omite citar artículos relevantes que podrían favorecer al usuario',
    exploitStrategy:
      'Citar los artículos omitidos en el recurso para demostrar que la empresa ignoró normas aplicables'
  },
  {
    type: 'RESPUESTA_INCOMPLETA',
    patterns: [/en lo dem[aá]s/i, /respecto a los dem[aá]s puntos/i, /nos abstenemos/i],
    description: 'La empresa no responde a todos los puntos planteados en la reclamación',
    exploitStrategy:
      'La empresa está obligada a pronunciarse sobre todos los puntos de la petición (Art. 23 CN, Art. 14 CPACA)'
  },
  {
    type: 'CONTRADICCION_INTERNA',
    patterns: [/sin embargo/i, /no obstante/i, /a pesar de/i],
    description: 'Posible contradicción en los argumentos de la empresa',
    exploitStrategy:
      'Señalar la contradicción textualmente en el recurso para debilitar la argumentación de la empresa'
  }
]

export const useResponseAnalyzer = () => {
  // @ts-ignore - Nuxt auto-import
  const { $api } = useNuxtApp()

  /**
   * Detectar tipo de decisión por patrones de texto
   */
  const detectDecisionType = (text: string): ResponseDecisionType => {
    for (const { type, patterns } of DECISION_PATTERNS) {
      if (patterns.some(p => p.test(text))) {
        return type
      }
    }
    return 'NO_DETERMINADA'
  }

  /**
   * Detectar fundamentos legales citados
   */
  const detectLegalFoundations = (text: string): LegalFoundation[] => {
    const foundations: LegalFoundation[] = []

    for (const { regex, article, law } of LEGAL_REFERENCE_PATTERNS) {
      if (regex.test(text)) {
        // Extraer contexto alrededor de la referencia
        const match = text.match(regex)
        const matchIndex = match?.index || 0
        const contextStart = Math.max(0, matchIndex - 100)
        const contextEnd = Math.min(text.length, matchIndex + 200)
        const context = text.substring(contextStart, contextEnd).trim()

        foundations.push({
          article,
          law,
          fullReference: `${article} de la ${law}`,
          citedText: context,
          interpretation: `La empresa cita ${article} en su respuesta`,
          isCorrectlyApplied: null, // Requiere IA para determinar
          counterInterpretation: undefined
        })
      }
    }

    return foundations
  }

  /**
   * Detectar debilidades básicas en la respuesta
   */
  const detectBasicWeaknesses = (text: string): ResponseWeakness[] => {
    const weaknesses: ResponseWeakness[] = []

    for (const wp of WEAKNESS_PATTERNS) {
      if (wp.patterns.some(p => p.test(text))) {
        weaknesses.push({
          type: wp.type,
          description: wp.description,
          severity: 'medium',
          exploitStrategy: wp.exploitStrategy
        })
      }
    }

    // Verificar si la respuesta es muy corta (posible respuesta incompleta)
    if (text.length < 500) {
      weaknesses.push({
        type: 'RESPUESTA_INCOMPLETA',
        description:
          'La respuesta es inusualmente corta, lo que sugiere que no aborda todos los aspectos',
        severity: 'medium',
        exploitStrategy: 'Señalar en el recurso que la empresa no motivó adecuadamente su decisión'
      })
    }

    return weaknesses
  }

  /**
   * Generar contraargumentos básicos basados en las debilidades
   */
  const generateBasicCounterArguments = (
    _decisionType: ResponseDecisionType,
    weaknesses: ResponseWeakness[],
    _foundations: LegalFoundation[]
  ): CounterArgument[] => {
    const args: CounterArgument[] = []
    let order = 1

    for (const weakness of weaknesses) {
      if (weakness.type === 'FALTA_PRUEBA') {
        args.push({
          title: 'Exigencia de carga de la prueba',
          argument:
            'La empresa afirma hechos sin aportar prueba documental que los respalde. Conforme al Art. 99 de la Ley 142/94, la carga de la prueba recae sobre la empresa prestadora cuando se trata de cobros al usuario.',
          legalBasis: ['Art. 99 Ley 142/94', 'Art. 167 CGP'],
          strength: 'strong',
          order: order++
        })
      }

      if (weakness.type === 'VIOLACION_PROCEDIMIENTO') {
        args.push({
          title: 'Incumplimiento del procedimiento de estimación',
          argument:
            'El Art. 146 de la Ley 142/94 establece requisitos estrictos para la estimación de consumo. La empresa debe demostrar: (1) imposibilidad de medición real, (2) constancia de la causa, (3) notificación previa al usuario, y (4) metodología de cálculo conforme a la regulación CREG.',
          legalBasis: ['Art. 146 Ley 142/94', 'Resolución CREG 108/97'],
          strength: 'strong',
          order: order++
        })
      }

      if (weakness.type === 'RESPUESTA_INCOMPLETA') {
        args.push({
          title: 'Violación del derecho de petición',
          argument:
            'La empresa está obligada a dar respuesta de fondo a todos los puntos planteados en la reclamación. Una respuesta parcial o evasiva viola el derecho fundamental de petición (Art. 23 CN) y el deber de motivación de los actos administrativos (Art. 14 CPACA).',
          legalBasis: ['Art. 23 Constitución Nacional', 'Art. 14 Ley 1437/11'],
          strength: 'moderate',
          order: order++
        })
      }

      if (weakness.type === 'CONTRADICCION_INTERNA') {
        args.push({
          title: 'Contradicción en la argumentación',
          argument:
            'La respuesta de la empresa contiene contradicciones internas que debilitan su posición jurídica. Un acto administrativo que se contradice a sí mismo carece de motivación suficiente y puede ser anulado.',
          legalBasis: ['Art. 42 Ley 1437/11'],
          strength: 'moderate',
          order: order++
        })
      }
    }

    return args
  }

  /**
   * Calcular score de fortaleza del caso
   */
  const calculateCaseStrength = (
    decisionType: ResponseDecisionType,
    weaknesses: ResponseWeakness[],
    counterArgs: CounterArgument[]
  ): { score: number; label: 'débil' | 'moderado' | 'fuerte' | 'muy_fuerte' } => {
    let score = 50 // Base

    // Ajustar por tipo de decisión
    if (decisionType === 'FAVORABLE') score -= 20 // Ya ganó, menos necesidad
    if (decisionType === 'DESFAVORABLE') score += 10 // Más necesidad de recurrir
    if (decisionType === 'EXTEMPORANEA') score += 25 // Silencio favorece al usuario
    if (decisionType === 'SIN_RESPUESTA') score += 30 // Silencio administrativo positivo

    // Ajustar por debilidades encontradas
    score += weaknesses.length * 5

    // Ajustar por contraargumentos fuertes
    const strongArgs = counterArgs.filter(a => a.strength === 'strong').length
    score += strongArgs * 8

    // Limitar rango
    score = Math.min(100, Math.max(0, score))

    let label: 'débil' | 'moderado' | 'fuerte' | 'muy_fuerte'
    if (score >= 80) label = 'muy_fuerte'
    else if (score >= 60) label = 'fuerte'
    else if (score >= 40) label = 'moderado'
    else label = 'débil'

    return { score, label }
  }

  /**
   * Análisis rápido sin IA (solo regex)
   */
  const quickAnalyze = (text: string): ResponseAnalysis => {
    const decisionType = detectDecisionType(text)
    const legalFoundations = detectLegalFoundations(text)
    const weaknesses = detectBasicWeaknesses(text)
    const counterArguments = generateBasicCounterArguments(
      decisionType,
      weaknesses,
      legalFoundations
    )
    const { score, label } = calculateCaseStrength(decisionType, weaknesses, counterArguments)

    const recommendedAction = getRecommendedAction(decisionType)

    return {
      id: `quick-${Date.now()}`,
      claimId: 0,
      originalText: text,
      source: 'MANUAL_INPUT',
      decisionType,
      decisionSummary: getDecisionSummary(decisionType),
      legalFoundations,
      weaknesses,
      counterArguments,
      recommendedAction,
      caseStrengthScore: score,
      caseStrengthLabel: label,
      analyzedAt: new Date().toISOString(),
      analyzedBy: 'manual'
    }
  }

  /**
   * Análisis con IA (backend)
   */
  const analyzeResponse = async (params: {
    text?: string
    file?: File
    claimId?: number | string
  }): Promise<ResponseAnalysis> => {
    if (params.file) {
      const formData = new FormData()
      formData.append('file', params.file)
      if (params.claimId) formData.append('claimId', String(params.claimId))

      const response = await $api.post('/api/v1/response-analysis/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      return response.data.data || response.data
    }

    const response = await $api.post('/api/v1/response-analysis', {
      text: params.text,
      claimId: params.claimId,
      source: 'MANUAL_INPUT'
    })
    return response.data.data || response.data
  }

  /**
   * Obtener análisis previos de una reclamación
   */
  const getAnalysesByClaim = async (claimId: number | string): Promise<ResponseAnalysis[]> => {
    const response = await $api.get(`/api/v1/claims/${claimId}/response-analysis`)
    return response.data.data || response.data
  }

  /**
   * Generar resumen de la decisión
   */
  const getDecisionSummary = (type: ResponseDecisionType): string => {
    const summaries: Record<ResponseDecisionType, string> = {
      FAVORABLE: 'La empresa accedió a tu solicitud. Tu reclamación fue resuelta a tu favor.',
      PARCIALMENTE_FAVORABLE:
        'La empresa accedió parcialmente. Podrías recurrir por la parte no reconocida.',
      DESFAVORABLE:
        'La empresa negó tu reclamación. Tienes 5 días hábiles para presentar recurso de reposición.',
      SIN_RESPUESTA:
        'La empresa no respondió en el plazo legal. Esto constituye silencio administrativo positivo a tu favor.',
      EXTEMPORANEA:
        'La empresa respondió fuera del plazo legal. Esto puede constituir silencio administrativo positivo.',
      NO_DETERMINADA:
        'No se pudo determinar el sentido de la decisión. Revisa el documento cuidadosamente.'
    }
    return summaries[type]
  }

  /**
   * Determinar acción recomendada según tipo de decisión
   */
  const getRecommendedAction = (type: ResponseDecisionType): RecommendedNextAction => {
    const actions: Record<ResponseDecisionType, RecommendedNextAction> = {
      FAVORABLE: {
        action: 'CASO_CERRADO_FAVORABLE',
        title: 'Tu caso fue resuelto favorablemente',
        description:
          'Verifica que el ajuste se refleje en tu próxima factura. Si no se aplica, puedes presentar queja.',
        urgencyLevel: 'low',
        prerequisites: []
      },
      PARCIALMENTE_FAVORABLE: {
        action: 'RECURSO_REPOSICION',
        title: 'Presentar Recurso de Reposición',
        description: 'Puedes recurrir la parte de la decisión que no te favoreció.',
        deadline: '5 días hábiles desde la notificación',
        businessDaysRemaining: 5,
        urgencyLevel: 'high',
        prerequisites: ['Pagar la parte no recurrida según Art. 155']
      },
      DESFAVORABLE: {
        action: 'RECURSO_REPOSICION',
        title: 'Presentar Recurso de Reposición y en subsidio Apelación',
        description:
          'Tienes 5 días hábiles para presentar recurso. Te recomendamos reposición y en subsidio apelación.',
        deadline: '5 días hábiles desde la notificación',
        businessDaysRemaining: 5,
        urgencyLevel: 'critical',
        prerequisites: ['Pagar monto no recurrido según Art. 155 Ley 142/94']
      },
      SIN_RESPUESTA: {
        action: 'QUEJA_SUPERSERVICIOS',
        title: 'Silencio Administrativo Positivo — Presentar queja',
        description:
          'El silencio de la empresa constituye aceptación de tu reclamación. Si no aplican el ajuste, presenta queja ante Superservicios.',
        urgencyLevel: 'medium',
        prerequisites: []
      },
      EXTEMPORANEA: {
        action: 'QUEJA_SUPERSERVICIOS',
        title: 'Invocar Silencio Administrativo Positivo',
        description:
          'La respuesta fuera de plazo equivale a no haber respondido. Tu reclamación se entiende resuelta a tu favor.',
        urgencyLevel: 'medium',
        prerequisites: []
      },
      NO_DETERMINADA: {
        action: 'CONSULTAR_ABOGADO',
        title: 'Revisar manualmente la respuesta',
        description:
          'No pudimos determinar automáticamente el sentido de la decisión. Te recomendamos leer el documento completo.',
        urgencyLevel: 'medium',
        prerequisites: []
      }
    }
    return actions[type]
  }

  return {
    quickAnalyze,
    analyzeResponse,
    getAnalysesByClaim,
    detectDecisionType,
    detectLegalFoundations,
    detectBasicWeaknesses,
    generateBasicCounterArguments
  }
}
