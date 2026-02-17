/**
 * Composable: Simulador de Estrategia Procesal
 * Motor de reglas legales con árbol de decisiones interactivo
 * Basado en: Art. 155 exige pago previo, el usuario desconoce consecuencias
 * de cada acción procesal (pagar, no pagar, apelar, tutela, etc.)
 */

import type {
  StrategySimulation,
  StrategyScenario,
  StrategyStep,
  RiskAssessment,
  StrategyConsequence
} from '~/types/strategy'
import type { Bill } from '~/types/bill'

export interface StrategyContext {
  bill: Bill | null
  hasResponse: boolean
  responseIsFavorable: boolean | null
  hasPaid: boolean
  hasPaidArt155: boolean
  isWithinDeadline: boolean
  deadlineBusinessDays: number
  hasEvidence: boolean
}

interface ScenarioDefinition {
  scenario: StrategyScenario
  title: string
  description: string
  applicableWhen: (ctx: StrategyContext) => boolean
  steps: StrategyStep[]
  risks: RiskAssessment
  consequences: StrategyConsequence[]
  prerequisites: string[]
  estimatedDurationDays: number
  estimatedCost: string
  successProbability: number
}

const SCENARIO_DEFINITIONS: ScenarioDefinition[] = [
  {
    scenario: 'PAGAR_Y_NO_RECLAMAR',
    title: 'Pagar y no reclamar',
    description:
      'Aceptar la factura tal como está y pagar el valor total sin presentar reclamación.',
    applicableWhen: () => true,
    steps: [
      {
        order: 1,
        title: 'Pagar la factura completa',
        description: 'Realizar el pago total del valor facturado antes de la fecha de vencimiento.',
        legalBasis: 'Art. 146 Ley 142/94',
        isOptional: false,
        estimatedDays: 1
      }
    ],
    risks: {
      level: 'bajo',
      description: 'No hay riesgo procesal, pero se pierde cualquier derecho a reclamar.',
      mitigationActions: []
    },
    consequences: [
      {
        description: 'Se pierde el derecho a objetar la facturación.',
        isPositive: false,
        probability: 'alta'
      },
      {
        description: 'No se generan antecedentes ante la Superservicios.',
        isPositive: false,
        probability: 'alta'
      },
      {
        description: 'Se evita el proceso de cobro coactivo.',
        isPositive: true,
        probability: 'alta'
      }
    ],
    prerequisites: [],
    estimatedDurationDays: 1,
    estimatedCost: 'Valor total de la factura',
    successProbability: 100
  },
  {
    scenario: 'RECLAMAR_REPOSICION',
    title: 'Recurso de reposición',
    description:
      'Presentar recurso de reposición ante la empresa prestadora dentro de los 5 días hábiles.',
    applicableWhen: ctx => ctx.isWithinDeadline,
    steps: [
      {
        order: 1,
        title: 'Redactar recurso de reposición',
        description: 'Elaborar documento técnico-jurídico fundamentado en Art. 154 Ley 142/94.',
        legalBasis: 'Art. 154 Ley 142/94',
        isOptional: false,
        estimatedDays: 1
      },
      {
        order: 2,
        title: 'Radicar ante la empresa',
        description:
          'Presentar el recurso por escrito en oficina de atención o correo certificado.',
        legalBasis: 'Art. 153 Ley 142/94',
        isOptional: false,
        estimatedDays: 1
      },
      {
        order: 3,
        title: 'Esperar respuesta (15 días hábiles)',
        description:
          'La empresa tiene 15 días hábiles para resolver. Si no responde, opera el silencio administrativo positivo.',
        legalBasis: 'Art. 158 Ley 142/94',
        isOptional: false,
        estimatedDays: 15
      }
    ],
    risks: {
      level: 'medio',
      description: 'Si no se paga Art. 155, pueden suspender el servicio durante el trámite.',
      mitigationActions: [
        'Pagar el valor no reclamado (Art. 155)',
        'Documentar con fotos el estado del medidor'
      ]
    },
    consequences: [
      {
        description: 'La empresa debe resolver en 15 días hábiles.',
        isPositive: true,
        probability: 'alta'
      },
      {
        description: 'Si no responde, opera silencio administrativo positivo.',
        isPositive: true,
        probability: 'media'
      },
      {
        description: 'Pueden suspender servicio si no paga Art. 155.',
        isPositive: false,
        probability: 'alta'
      }
    ],
    prerequisites: ['Estar dentro del plazo de 5 días hábiles'],
    estimatedDurationDays: 20,
    estimatedCost: 'Gratuito (solo pago Art. 155 si aplica)',
    successProbability: 45
  },
  {
    scenario: 'RECLAMAR_Y_APELAR',
    title: 'Reposición + subsidiario de apelación',
    description: 'Presentar recurso de reposición y en subsidio apelación ante la Superservicios.',
    applicableWhen: ctx => ctx.isWithinDeadline,
    steps: [
      {
        order: 1,
        title: 'Redactar recurso con subsidiario de apelación',
        description:
          'Incluir en el mismo escrito la solicitud de reposición y subsidiariamente apelación.',
        legalBasis: 'Art. 154-155 Ley 142/94',
        isOptional: false,
        estimatedDays: 1
      },
      {
        order: 2,
        title: 'Radicar ante la empresa',
        description: 'Presentar el recurso por escrito con copia para constancia de radicación.',
        legalBasis: 'Art. 153 Ley 142/94',
        isOptional: false,
        estimatedDays: 1
      },
      {
        order: 3,
        title: 'Esperar resolución de reposición',
        description: 'La empresa resuelve en 15 días hábiles el recurso de reposición.',
        legalBasis: 'Art. 158 Ley 142/94',
        isOptional: false,
        estimatedDays: 15
      },
      {
        order: 4,
        title: 'Envío automático a Superservicios',
        description:
          'Si confirma la decisión, la empresa debe remitir el expediente a la Superservicios para resolver la apelación.',
        legalBasis: 'Art. 159 Ley 142/94',
        isOptional: false,
        estimatedDays: 5
      },
      {
        order: 5,
        title: 'Resolución de Superservicios',
        description: 'La Superintendencia resuelve la apelación con carácter definitivo.',
        legalBasis: 'Art. 159 Ley 142/94',
        isOptional: false,
        estimatedDays: 60
      }
    ],
    risks: {
      level: 'medio',
      description:
        'Proceso más largo pero con mayor probabilidad de éxito al tener dos instancias.',
      mitigationActions: [
        'Pagar Art. 155 para evitar suspensión',
        'Reunir toda la evidencia antes de radicar'
      ]
    },
    consequences: [
      {
        description: 'Se agotan ambas instancias administrativas.',
        isPositive: true,
        probability: 'alta'
      },
      {
        description: 'La Superservicios puede ordenar corrección.',
        isPositive: true,
        probability: 'media'
      },
      {
        description: 'Proceso puede durar 2-3 meses en total.',
        isPositive: false,
        probability: 'alta'
      }
    ],
    prerequisites: ['Estar dentro del plazo de 5 días hábiles', 'Tener evidencia documental'],
    estimatedDurationDays: 80,
    estimatedCost: 'Gratuito',
    successProbability: 60
  },
  {
    scenario: 'QUEJA_DIRECTA',
    title: 'Queja directa ante Superservicios',
    description:
      'Presentar queja ante la Superintendencia de Servicios Públicos sin pasar por la empresa.',
    applicableWhen: () => true,
    steps: [
      {
        order: 1,
        title: 'Documentar la situación',
        description:
          'Reunir facturas, fotos del medidor, historial de consumo y cualquier comunicación previa.',
        legalBasis: 'Ley 1755/2015 - Derecho de petición',
        isOptional: false,
        estimatedDays: 2
      },
      {
        order: 2,
        title: 'Radicar queja en Superservicios',
        description: 'Presentar a través del portal web, correo electrónico o presencialmente.',
        legalBasis: 'Art. 79.1 Ley 142/94',
        isOptional: false,
        estimatedDays: 1
      },
      {
        order: 3,
        title: 'Seguimiento de la queja',
        description:
          'La Superservicios puede requerir a la empresa y solicitar información adicional.',
        legalBasis: 'Art. 79 Ley 142/94',
        isOptional: false,
        estimatedDays: 30
      }
    ],
    risks: {
      level: 'bajo',
      description: 'No resuelve directamente la factura, pero genera presión regulatoria.',
      mitigationActions: ['Complementar con recurso formal ante la empresa']
    },
    consequences: [
      {
        description: 'Se genera registro ante el ente regulador.',
        isPositive: true,
        probability: 'alta'
      },
      {
        description: 'Puede derivar en investigación a la empresa.',
        isPositive: true,
        probability: 'baja'
      },
      {
        description: 'No suspende obligación de pago automáticamente.',
        isPositive: false,
        probability: 'alta'
      }
    ],
    prerequisites: [],
    estimatedDurationDays: 35,
    estimatedCost: 'Gratuito',
    successProbability: 35
  },
  {
    scenario: 'ESCALAMIENTO_COMPLETO',
    title: 'Escalamiento completo (todas las instancias)',
    description:
      'Agotar todas las vías: reposición, apelación, queja Superservicios y eventual acción de tutela.',
    applicableWhen: ctx => ctx.isWithinDeadline && ctx.hasEvidence,
    steps: [
      {
        order: 1,
        title: 'Recurso de reposición y subsidiario de apelación',
        description: 'Presentar ambos recursos en un solo escrito ante la empresa.',
        legalBasis: 'Art. 154 Ley 142/94',
        isOptional: false,
        estimatedDays: 1
      },
      {
        order: 2,
        title: 'Queja simultánea a Superservicios',
        description: 'Radicar queja para que el ente regulador haga seguimiento.',
        legalBasis: 'Art. 79 Ley 142/94',
        isOptional: false,
        estimatedDays: 1
      },
      {
        order: 3,
        title: 'Esperar resolución empresa',
        description: 'Esperar la respuesta al recurso de reposición.',
        legalBasis: 'Art. 158 Ley 142/94',
        isOptional: false,
        estimatedDays: 15
      },
      {
        order: 4,
        title: 'Apelación ante Superservicios',
        description: 'Si la reposición es desfavorable, se tramita la apelación.',
        legalBasis: 'Art. 159 Ley 142/94',
        isOptional: false,
        estimatedDays: 60
      },
      {
        order: 5,
        title: 'Evaluar acción de tutela',
        description:
          'Si se vulneran derechos fundamentales (servicio suspendido injustificadamente), procede tutela.',
        legalBasis: 'Art. 86 Constitución Política',
        isOptional: true,
        estimatedDays: 10
      }
    ],
    risks: {
      level: 'alto',
      description: 'Proceso largo y desgastante, pero maximiza posibilidades de éxito.',
      mitigationActions: [
        'Pagar Art. 155 desde el inicio',
        'Mantener toda la documentación organizada',
        'Considerar asesoría jurídica'
      ]
    },
    consequences: [
      {
        description: 'Se agotan todas las vías administrativas.',
        isPositive: true,
        probability: 'alta'
      },
      {
        description: 'Mayor presión sobre la empresa por múltiples frentes.',
        isPositive: true,
        probability: 'alta'
      },
      { description: 'Proceso puede durar 3-6 meses.', isPositive: false, probability: 'alta' },
      {
        description: 'Desgaste emocional y de tiempo significativo.',
        isPositive: false,
        probability: 'alta'
      }
    ],
    prerequisites: [
      'Estar dentro del plazo de 5 días hábiles',
      'Tener evidencia documental sólida',
      'Disponibilidad de tiempo para seguimiento'
    ],
    estimatedDurationDays: 120,
    estimatedCost: 'Gratuito (salvo asesoría legal opcional)',
    successProbability: 70
  },
  {
    scenario: 'NO_PAGAR',
    title: 'No pagar la factura',
    description: 'Decidir no pagar la factura como forma de protesta o por falta de recursos.',
    applicableWhen: () => true,
    steps: [
      {
        order: 1,
        title: 'No realizar pago',
        description: 'No pagar la factura en la fecha de vencimiento.',
        legalBasis: 'N/A',
        isOptional: false,
        estimatedDays: 1
      }
    ],
    risks: {
      level: 'critico',
      description: 'Alto riesgo de suspensión del servicio y cobro coactivo. No se recomienda.',
      mitigationActions: [
        'Presentar recurso de reposición antes de la fecha de corte',
        'Pagar al menos el valor no reclamado (Art. 155)'
      ]
    },
    consequences: [
      {
        description: 'Suspensión del servicio después de 2 períodos de mora.',
        isPositive: false,
        probability: 'alta'
      },
      {
        description: 'Inicio de cobro coactivo con intereses de mora.',
        isPositive: false,
        probability: 'alta'
      },
      {
        description: 'Posible reporte a centrales de riesgo.',
        isPositive: false,
        probability: 'media'
      },
      {
        description: 'Pérdida de legitimación para reclamar Art. 155.',
        isPositive: false,
        probability: 'alta'
      }
    ],
    prerequisites: [],
    estimatedDurationDays: 1,
    estimatedCost: '$0 inmediato, pero costos futuros por intereses y reconexión',
    successProbability: 5
  },
  {
    scenario: 'PAGO_PARCIAL_ART_155',
    title: 'Pago parcial Art. 155 + recurso',
    description:
      'Pagar solo el promedio de consumo (Art. 155) y reclamar la diferencia. Estrategia recomendada.',
    applicableWhen: ctx => ctx.isWithinDeadline,
    steps: [
      {
        order: 1,
        title: 'Calcular promedio de consumo',
        description:
          'Determinar el valor promedio de los últimos 6 meses para establecer el pago Art. 155.',
        legalBasis: 'Art. 155 Ley 142/94',
        isOptional: false,
        estimatedDays: 1
      },
      {
        order: 2,
        title: 'Pagar el valor promedio',
        description: 'Realizar el pago parcial correspondiente al promedio de consumo histórico.',
        legalBasis: 'Art. 155 Ley 142/94',
        isOptional: false,
        estimatedDays: 1
      },
      {
        order: 3,
        title: 'Presentar recurso de reposición',
        description: 'Radicar recurso objetando la diferencia entre lo facturado y el promedio.',
        legalBasis: 'Art. 154 Ley 142/94',
        isOptional: false,
        estimatedDays: 1
      },
      {
        order: 4,
        title: 'Conservar comprobante de pago',
        description: 'Guardar soporte del pago Art. 155 como evidencia de cumplimiento.',
        legalBasis: 'Art. 155 Ley 142/94',
        isOptional: false,
        estimatedDays: 1
      }
    ],
    risks: {
      level: 'bajo',
      description: 'Estrategia equilibrada que protege contra suspensión y permite reclamar.',
      mitigationActions: [
        'Documentar el cálculo del promedio',
        'Radicar recurso el mismo día del pago'
      ]
    },
    consequences: [
      {
        description: 'Se protege contra la suspensión del servicio.',
        isPositive: true,
        probability: 'alta'
      },
      {
        description: 'Se mantiene el derecho a reclamar la diferencia.',
        isPositive: true,
        probability: 'alta'
      },
      {
        description: 'Demuestra buena fe del usuario ante la empresa.',
        isPositive: true,
        probability: 'alta'
      },
      {
        description: 'Requiere desembolso parcial inmediato.',
        isPositive: false,
        probability: 'alta'
      }
    ],
    prerequisites: [
      'Estar dentro del plazo de 5 días hábiles',
      'Contar con historial de consumo de 6 meses'
    ],
    estimatedDurationDays: 20,
    estimatedCost: 'Valor promedio de consumo de 6 meses',
    successProbability: 65
  },
  {
    scenario: 'SILENCIO_POSITIVO',
    title: 'Invocar silencio administrativo positivo',
    description:
      'Si la empresa no respondió en 15 días hábiles, invocar el silencio administrativo positivo a favor del usuario.',
    applicableWhen: ctx => ctx.hasResponse === false,
    steps: [
      {
        order: 1,
        title: 'Verificar vencimiento del plazo',
        description:
          'Confirmar que han transcurrido más de 15 días hábiles desde la radicación del recurso sin respuesta.',
        legalBasis: 'Art. 158 Ley 142/94',
        isOptional: false,
        estimatedDays: 1
      },
      {
        order: 2,
        title: 'Redactar solicitud de silencio positivo',
        description:
          'Elaborar escrito invocando el Art. 158, indicando fecha de radicación y vencimiento del plazo.',
        legalBasis: 'Art. 158 Ley 142/94, Art. 84 CCA',
        isOptional: false,
        estimatedDays: 1
      },
      {
        order: 3,
        title: 'Radicar ante la empresa',
        description:
          'Presentar la solicitud de reconocimiento del silencio administrativo positivo.',
        legalBasis: 'Art. 158 Ley 142/94',
        isOptional: false,
        estimatedDays: 1
      },
      {
        order: 4,
        title: 'Queja a Superservicios si no acata',
        description:
          'Si la empresa no reconoce el silencio, presentar queja ante la Superintendencia.',
        legalBasis: 'Art. 79 Ley 142/94',
        isOptional: true,
        estimatedDays: 5
      }
    ],
    risks: {
      level: 'bajo',
      description: 'Si se demuestra que no hubo respuesta, la posición del usuario es muy fuerte.',
      mitigationActions: [
        'Conservar constancia de radicación original',
        'Verificar que la empresa no haya respondido a dirección diferente'
      ]
    },
    consequences: [
      {
        description: 'La reclamación se resuelve a favor del usuario por silencio.',
        isPositive: true,
        probability: 'alta'
      },
      { description: 'La empresa debe ajustar la factura.', isPositive: true, probability: 'alta' },
      {
        description: 'La empresa puede alegar que sí respondió.',
        isPositive: false,
        probability: 'media'
      }
    ],
    prerequisites: [
      'Haber presentado recurso formalmente',
      'Que hayan pasado 15 días hábiles sin respuesta',
      'Tener constancia de radicación'
    ],
    estimatedDurationDays: 10,
    estimatedCost: 'Gratuito',
    successProbability: 80
  }
]

export function useStrategySimulator() {
  function getAvailableScenarios(context: StrategyContext): ScenarioDefinition[] {
    return SCENARIO_DEFINITIONS.filter(def => def.applicableWhen(context))
  }

  function simulateScenario(
    scenario: StrategyScenario,
    context: StrategyContext
  ): StrategySimulation {
    const definition = SCENARIO_DEFINITIONS.find(d => d.scenario === scenario)
    if (!definition) {
      throw new Error(`Escenario no encontrado: ${scenario}`)
    }

    const risk = assessRisk(scenario, context)

    return {
      scenario: definition.scenario,
      title: definition.title,
      description: definition.description,
      steps: definition.steps,
      risks: risk,
      consequences: definition.consequences,
      prerequisites: definition.prerequisites,
      estimatedDurationDays: definition.estimatedDurationDays,
      estimatedCost: definition.estimatedCost,
      successProbability: adjustSuccessProbability(definition, context),
      isRecommended: scenario === getMainRecommendation(context)
    }
  }

  function assessRisk(scenario: StrategyScenario, context: StrategyContext): RiskAssessment {
    const definition = SCENARIO_DEFINITIONS.find(d => d.scenario === scenario)
    if (!definition) {
      return {
        level: 'alto',
        description: 'No se pudo evaluar el riesgo.',
        mitigationActions: []
      }
    }

    const risk = { ...definition.risks }

    if (scenario === 'NO_PAGAR' && !context.isWithinDeadline) {
      risk.level = 'critico'
      risk.description =
        'RIESGO CRÍTICO: Fuera de plazo y sin pago. Suspensión inminente del servicio.'
      risk.mitigationActions = [
        'Pagar inmediatamente al menos el valor promedio',
        'Buscar asesoría jurídica urgente'
      ]
    }

    if (
      (scenario === 'RECLAMAR_REPOSICION' || scenario === 'RECLAMAR_Y_APELAR') &&
      !context.hasPaidArt155
    ) {
      risk.level = risk.level === 'bajo' ? 'medio' : 'alto'
      risk.mitigationActions = [
        ...risk.mitigationActions,
        'URGENTE: Pagar Art. 155 para evitar suspensión durante el trámite'
      ]
    }

    if (scenario === 'PAGO_PARCIAL_ART_155' && context.hasPaidArt155) {
      risk.level = 'bajo'
      risk.description = 'Ya se pagó Art. 155. Posición procesal favorable.'
    }

    return risk
  }

  function getMainRecommendation(context: StrategyContext): StrategyScenario {
    if (!context.hasResponse && context.deadlineBusinessDays > 15) {
      return 'SILENCIO_POSITIVO'
    }

    if (context.isWithinDeadline && context.hasEvidence) {
      if (context.hasPaidArt155) {
        return 'RECLAMAR_Y_APELAR'
      }
      return 'PAGO_PARCIAL_ART_155'
    }

    if (context.isWithinDeadline) {
      return 'PAGO_PARCIAL_ART_155'
    }

    if (!context.isWithinDeadline && !context.hasPaid) {
      return 'PAGAR_Y_NO_RECLAMAR'
    }

    return 'QUEJA_DIRECTA'
  }

  function adjustSuccessProbability(
    definition: ScenarioDefinition,
    context: StrategyContext
  ): number {
    let probability = definition.successProbability

    if (context.hasEvidence) {
      probability = Math.min(100, probability + 10)
    } else {
      probability = Math.max(0, probability - 15)
    }

    if (context.hasPaidArt155) {
      probability = Math.min(100, probability + 5)
    }

    if (!context.isWithinDeadline && definition.scenario !== 'SILENCIO_POSITIVO') {
      probability = Math.max(0, probability - 20)
    }

    if (context.responseIsFavorable === false) {
      probability = Math.max(0, probability - 10)
    }

    return Math.round(probability)
  }

  function getAllScenarios(): ScenarioDefinition[] {
    return [...SCENARIO_DEFINITIONS]
  }

  function getScenarioByType(scenario: StrategyScenario): ScenarioDefinition | undefined {
    return SCENARIO_DEFINITIONS.find(d => d.scenario === scenario)
  }

  return {
    getAvailableScenarios,
    simulateScenario,
    assessRisk,
    getMainRecommendation,
    getAllScenarios,
    getScenarioByType
  }
}
