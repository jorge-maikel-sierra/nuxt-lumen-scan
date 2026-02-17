/**
 * Composable: Detector de Riesgo de Facturación Estimada
 * Evalúa si la empresa puede legalmente estimar el consumo del usuario
 *
 * Basado en Art. 146 Ley 142/94 y el caso Jorge vs Air-e
 * donde la empresa justificó estimación con ese artículo
 */

import {
  ESTIMATION_QUESTIONS,
  type EstimationRiskAssessment,
  type EstimationRiskFactor,
  type EstimationRecommendation,
  type SuggestedEvidence,
  type EstimationQuestion
} from '~/types/estimation-risk'

export const useEstimationRiskDetector = () => {
  /**
   * Evaluar el riesgo de facturación estimada basado en las respuestas del usuario
   * @param answers Record de id de pregunta → respuesta (true/false)
   */
  const evaluateRisk = (answers: Record<string, boolean | null>): EstimationRiskAssessment => {
    let totalWeight = 0
    let favorableWeight = 0
    const factors: EstimationRiskFactor[] = []
    const applicableLaws: string[] = []

    ESTIMATION_QUESTIONS.forEach((question: EstimationQuestion) => {
      const answer = answers[question.id] ?? null
      totalWeight += question.weight

      const isFavorable = answer !== null && answer === question.favorableAnswer

      if (isFavorable) {
        favorableWeight += question.weight
      }

      if (answer !== null && !applicableLaws.includes(question.legalBasis)) {
        applicableLaws.push(question.legalBasis)
      }

      factors.push({
        id: question.id,
        question: question.question,
        answer,
        weight: question.weight,
        favorableForUser: isFavorable,
        explanation: getExplanation(question, answer),
        legalBasis: question.legalBasis
      })
    })

    // Calcular score (0-100)
    const answeredQuestions = Object.values(answers).filter(a => a !== null).length
    const riskScore = answeredQuestions > 0 ? Math.round((favorableWeight / totalWeight) * 100) : 0

    // Determinar nivel de riesgo
    let riskLevel: 'bajo' | 'medio' | 'alto' | 'muy_alto'
    let riskLabel: string

    if (riskScore >= 75) {
      riskLevel = 'muy_alto'
      riskLabel = 'La estimación parece injustificada — alta probabilidad de éxito en reclamación'
    } else if (riskScore >= 50) {
      riskLevel = 'alto'
      riskLabel = 'Hay argumentos fuertes para impugnar la estimación'
    } else if (riskScore >= 30) {
      riskLevel = 'medio'
      riskLabel = 'Existen argumentos parciales a favor del usuario'
    } else {
      riskLevel = 'bajo'
      riskLabel = 'La empresa parece tener fundamentos válidos para la estimación'
    }

    // Determinar si la empresa puede estimar legalmente
    const companyCanEstimate = riskScore < 40
    const userHasDefense = riskScore >= 30
    const estimationIsJustified = riskScore < 30

    // Generar recomendaciones
    const recommendations = generateRecommendations(factors, riskLevel)

    // Sugerir evidencia
    const suggestedEvidence = generateEvidenceSuggestions(factors)

    return {
      riskScore,
      riskLevel,
      riskLabel,
      factors,
      companyCanEstimate,
      userHasDefense,
      estimationIsJustified,
      applicableLaws,
      recommendations,
      suggestedEvidence
    }
  }

  /**
   * Generar explicación según la respuesta del usuario
   */
  const getExplanation = (question: EstimationQuestion, answer: boolean | null): string => {
    if (answer === null)
      return 'Pregunta no respondida — responde para obtener un análisis más preciso.'

    const favorable = answer === question.favorableAnswer

    const explanations: Record<string, Record<string, string>> = {
      access_granted: {
        favorable:
          'Si usted permitió el acceso y aun así la empresa estimó, la estimación NO está justificada por culpa del usuario.',
        unfavorable:
          'Si no permitió el acceso, la empresa podría justificar la estimación. Sin embargo, debe verificar si hubo notificación previa.'
      },
      access_notification: {
        favorable:
          'La empresa NO le notificó la visita. Esto debilita la justificación de estimación por "impedimento de acceso".',
        unfavorable:
          'La empresa notificó la visita. Sin embargo, la notificación por sí sola no justifica la estimación si había acceso.'
      },
      damage_notification: {
        favorable:
          'La empresa NO notificó daño en el medidor. Si alega daño ahora, debió notificarlo formalmente.',
        unfavorable:
          'La empresa notificó daño. Sin embargo, debe verificar si el daño fue causado por usted o por la empresa.'
      },
      meter_installed: {
        favorable:
          'Tiene medidor instalado. La empresa ESTÁ OBLIGADA a tomar lectura real (Art. 146).',
        unfavorable:
          'Sin medidor, la empresa puede estimar. Sin embargo, la empresa está obligada a instalarlo.'
      },
      meter_accessible: {
        favorable: 'El medidor es accesible. La empresa NO puede alegar imposibilidad de lectura.',
        unfavorable: 'Si el medidor no es accesible, considere solicitar reubicación a la empresa.'
      },
      consecutive_estimates: {
        favorable:
          'Más de 2 estimaciones consecutivas. Art. 150 limita la estimación continua. Argumento MUY fuerte.',
        unfavorable:
          'Pocas estimaciones consecutivas. Sin embargo, toda estimación debe estar justificada individualmente.'
      },
      meter_seal_intact: {
        favorable: 'Sellos intactos. La empresa NO puede alegar manipulación del medidor.',
        unfavorable:
          'Si los sellos están rotos, la empresa puede argumentar manipulación. Solicite inspección conjunta.'
      },
      recalculation_explained: {
        favorable:
          'La empresa NO explicó el recálculo. Esto viola el derecho a información clara (Art. 148).',
        unfavorable:
          'La empresa explicó el recálculo. Revise si la explicación es técnicamente correcta.'
      },
      meter_inspection_done: {
        favorable:
          'La empresa NO inspeccionó el medidor antes de estimar. Esto debilita su fundamento.',
        unfavorable: 'La empresa realizó inspección. Solicite copia del acta de inspección.'
      },
      payment_agreement_offered: {
        favorable:
          'La empresa no ofreció acuerdo de pago. Aunque no afecta la legalidad, muestra falta de cooperación.',
        unfavorable: 'La empresa ofreció acuerdo de pago. Esto no invalida su derecho a reclamar.'
      }
    }

    const questionExplanations = explanations[question.id]
    if (!questionExplanations)
      return favorable ? 'Este factor favorece su caso.' : 'Este factor podría ser desfavorable.'

    return favorable
      ? (questionExplanations.favorable ?? 'Este factor favorece su caso.')
      : (questionExplanations.unfavorable ?? 'Este factor podría ser desfavorable.')
  }

  /**
   * Generar recomendaciones basadas en los factores evaluados
   */
  const generateRecommendations = (
    factors: EstimationRiskFactor[],
    riskLevel: string
  ): EstimationRecommendation[] => {
    const recommendations: EstimationRecommendation[] = []

    // Siempre recomendar foto del medidor
    recommendations.push({
      priority: 'alta',
      title: 'Tomar foto del medidor',
      description:
        'Fotografíe el medidor mostrando la lectura actual, el número de serie y los sellos. Esta es la prueba más importante.',
      actionType: 'evidence',
      legalBasis: 'Art. 146, Ley 142/94'
    })

    // Si hay estimaciones consecutivas
    const consecutiveFactor = factors.find(
      f => f.id === 'consecutive_estimates' && f.answer === true
    )
    if (consecutiveFactor) {
      recommendations.push({
        priority: 'alta',
        title: 'Solicitar historial de lecturas',
        description:
          'Solicite a la empresa el historial completo de lecturas y estimaciones. Si supera 5 períodos estimados consecutivos, la empresa viola el Art. 150.',
        actionType: 'document',
        legalBasis: 'Art. 150, Ley 142/94'
      })
    }

    // Si el medidor es accesible
    const accessibleFactor = factors.find(f => f.id === 'meter_accessible' && f.answer === true)
    if (accessibleFactor) {
      recommendations.push({
        priority: 'alta',
        title: 'Documentar accesibilidad del medidor',
        description:
          'Tome fotos que demuestren que el medidor es accesible desde la vía pública. Esto invalida la excusa de "impedimento de acceso".',
        actionType: 'evidence'
      })
    }

    // Recomendación según nivel de riesgo
    if (riskLevel === 'muy_alto' || riskLevel === 'alto') {
      recommendations.push({
        priority: 'alta',
        title: 'Presentar Recurso de Reposición inmediatamente',
        description:
          'Los argumentos son fuertes. Presente el recurso dentro de los 5 días hábiles siguientes a la notificación de la factura.',
        actionType: 'legal',
        legalBasis: 'Art. 154, Ley 142/94'
      })
    } else if (riskLevel === 'medio') {
      recommendations.push({
        priority: 'media',
        title: 'Presentar Derecho de Petición',
        description:
          'Hay argumentos parciales. Presente un Derecho de Petición solicitando revisión del medidor y explicación detallada de la facturación.',
        actionType: 'document',
        legalBasis: 'Art. 152, Ley 142/94'
      })
    } else {
      recommendations.push({
        priority: 'baja',
        title: 'Consultar con un profesional',
        description:
          'Los argumentos son débiles. Considere consultar con un abogado especializado en servicios públicos antes de proceder.',
        actionType: 'legal'
      })
    }

    // Art. 155 siempre
    recommendations.push({
      priority: 'media',
      title: 'Calcular pago obligatorio (Art. 155)',
      description:
        'Antes de presentar recurso, use el Calculador "Pague lo que debe" para determinar el monto que DEBE pagar para que el recurso sea admisible.',
      actionType: 'payment',
      legalBasis: 'Art. 155, Ley 142/94'
    })

    return recommendations
  }

  /**
   * Generar sugerencias de evidencia basadas en los factores
   */
  const generateEvidenceSuggestions = (factors: EstimationRiskFactor[]): SuggestedEvidence[] => {
    const suggestions: SuggestedEvidence[] = [
      {
        type: 'Foto del medidor',
        description:
          'Fotografía clara del medidor mostrando lectura actual, número de serie y estado de los sellos.',
        importance: 'obligatoria',
        howToObtain: 'Tome la foto con su celular, asegurando que se lean los números claramente.',
        legalValue:
          'Demuestra que hay medidor instalado y que se puede leer, invalidando la justificación de estimación.'
      },
      {
        type: 'Copia de las últimas 6 facturas',
        description: 'Historial de facturación que muestre patrones de estimación vs lectura real.',
        importance: 'recomendada',
        howToObtain: 'Solicite en la oficina de la empresa o descargue desde su portal web.',
        legalValue:
          'Demuestra patrones de estimación reiterada (Art. 150) y permite calcular consumo promedio real.'
      }
    ]

    // Si no recibió notificación
    const noNotification = factors.find(f => f.id === 'access_notification' && f.answer === false)
    if (noNotification) {
      suggestions.push({
        type: 'Declaración jurada de no notificación',
        description: 'Declaración ante notaría o juez de que no recibió notificación de visita.',
        importance: 'recomendada',
        howToObtain: 'Vaya a una notaría y solicite diligencia de declaración extrajuicio.',
        legalValue: 'Demuestra que la empresa no cumplió el procedimiento antes de estimar.'
      })
    }

    // Si hay estimaciones consecutivas
    const consecutive = factors.find(f => f.id === 'consecutive_estimates' && f.answer === true)
    if (consecutive) {
      suggestions.push({
        type: 'Solicitud de historial de lecturas',
        description:
          'Solicite a la empresa el historial completo de lecturas de los últimos 12 meses.',
        importance: 'obligatoria',
        howToObtain: 'Presente un Derecho de Petición solicitando el historial.',
        legalValue: 'Si muestra más de 5 estimaciones consecutivas, viola el Art. 150 Ley 142/94.'
      })
    }

    // Si sellos intactos
    const seals = factors.find(f => f.id === 'meter_seal_intact' && f.answer === true)
    if (seals) {
      suggestions.push({
        type: 'Foto de sellos del medidor',
        description: 'Fotografía detallada de los sellos del medidor intactos.',
        importance: 'recomendada',
        howToObtain: 'Tome fotos de cerca de cada sello del medidor.',
        legalValue: 'Demuestra que no ha habido manipulación del medidor por parte del usuario.'
      })
    }

    return suggestions
  }

  /**
   * Obtener las preguntas del formulario
   */
  const getQuestions = (): EstimationQuestion[] => {
    return [...ESTIMATION_QUESTIONS]
  }

  return {
    evaluateRisk,
    getQuestions,
    getExplanation
  }
}
