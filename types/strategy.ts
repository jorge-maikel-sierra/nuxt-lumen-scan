/**
 * Tipos para el Simulador de Estrategia Procesal
 * Funcionalidad: Árbol de decisiones que muestra consecuencias de cada acción
 *
 * Basado en: Art. 155 exige pago previo, el usuario no conoce consecuencias
 */

import type { ClaimDocumentType } from '~/types/claim'

/**
 * Nodo del árbol de decisiones
 */
export interface StrategyNode {
  id: string
  title: string
  description: string
  type: StrategyNodeType
  legalBasis?: string
  consequences: StrategyConsequence[]
  children: StrategyNode[]
  isTerminal: boolean
  icon: string
  color: string
}

/**
 * Tipo de nodo en el árbol
 */
export type StrategyNodeType =
  | 'DECISION'
  | 'ACTION'
  | 'OUTCOME'
  | 'WARNING'
  | 'INFO'
  | 'PREREQUISITE'

/**
 * Consecuencia de tomar una decisión
 */
export interface StrategyConsequence {
  description: string
  isPositive: boolean
  probability: 'alta' | 'media' | 'baja'
  legalBasis?: string
}

/**
 * Simulación de escenario completo
 */
export interface StrategySimulation {
  scenario: StrategyScenario
  title: string
  description: string
  steps: StrategyStep[]
  risks: RiskAssessment
  consequences: StrategyConsequence[]
  prerequisites: string[]
  estimatedDurationDays: number
  estimatedCost: string
  successProbability: number
  isRecommended: boolean
}

/**
 * Escenarios predefinidos
 */
export type StrategyScenario =
  | 'PAGAR_Y_NO_RECLAMAR'
  | 'RECLAMAR_REPOSICION'
  | 'RECLAMAR_Y_APELAR'
  | 'QUEJA_DIRECTA'
  | 'ESCALAMIENTO_COMPLETO'
  | 'NO_PAGAR'
  | 'PAGO_PARCIAL_ART_155'
  | 'SILENCIO_POSITIVO'

/**
 * Paso en la simulación
 */
export interface StrategyStep {
  order: number
  title: string
  description: string
  legalBasis?: string
  isOptional: boolean
  estimatedDays: number
  documentType?: ClaimDocumentType
  deadline?: string
  cost?: number
}

/**
 * Evaluación de riesgo por escenario
 */
export interface RiskAssessment {
  level: 'bajo' | 'medio' | 'alto' | 'critico'
  description: string
  mitigationActions: string[]
}

/**
 * Labels para escenarios
 */
export const STRATEGY_SCENARIO_LABELS: Record<StrategyScenario, string> = {
  PAGAR_Y_NO_RECLAMAR: 'Pagar y no reclamar',
  RECLAMAR_REPOSICION: 'Presentar recurso de reposición',
  RECLAMAR_Y_APELAR: 'Reposición + apelación',
  QUEJA_DIRECTA: 'Queja directa ante Superservicios',
  ESCALAMIENTO_COMPLETO: 'Escalamiento completo (todas las instancias)',
  NO_PAGAR: 'No pagar (riesgo de suspensión)',
  PAGO_PARCIAL_ART_155: 'Pago parcial según Art. 155',
  SILENCIO_POSITIVO: 'Esperar silencio administrativo positivo'
}
