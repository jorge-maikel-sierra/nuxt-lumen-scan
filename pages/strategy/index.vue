<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-3xl font-bold text-gray-900">🎯 Simulador de Estrategia</h1>
      <p class="mt-2 text-sm text-gray-600">
        ¿Qué pasa si pago, si no pago, si apelo? Conoce tus opciones y sus consecuencias.
      </p>
    </div>

    <!-- Selector de contexto -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">Tu situación actual</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label class="flex items-center gap-2">
            <input
              v-model="context.isWithinDeadline"
              type="checkbox"
              class="rounded text-blue-600"
            />
            <span class="text-sm text-gray-700">Estoy dentro del plazo para recurrir</span>
          </label>
        </div>
        <div>
          <label class="flex items-center gap-2">
            <input v-model="context.hasResponse" type="checkbox" class="rounded text-blue-600" />
            <span class="text-sm text-gray-700">La empresa ya respondió mi reclamación</span>
          </label>
        </div>
        <div v-if="context.hasResponse">
          <label class="flex items-center gap-2">
            <input
              v-model="context.responseIsFavorable"
              type="checkbox"
              class="rounded text-blue-600"
            />
            <span class="text-sm text-gray-700">La respuesta fue favorable</span>
          </label>
        </div>
        <div>
          <label class="flex items-center gap-2">
            <input v-model="context.hasPaidArt155" type="checkbox" class="rounded text-blue-600" />
            <span class="text-sm text-gray-700">Ya pagué lo no reclamado (Art. 155)</span>
          </label>
        </div>
        <div>
          <label class="flex items-center gap-2">
            <input v-model="context.hasPaid" type="checkbox" class="rounded text-blue-600" />
            <span class="text-sm text-gray-700">Ya pagué la factura completa</span>
          </label>
        </div>
        <div>
          <label class="flex items-center gap-2">
            <input v-model="context.hasEvidence" type="checkbox" class="rounded text-blue-600" />
            <span class="text-sm text-gray-700">Tengo evidencia documental (fotos, historial)</span>
          </label>
        </div>
      </div>
    </div>

    <!-- Recomendación principal -->
    <div class="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-xl p-6 shadow-lg">
      <p class="text-sm text-blue-200">Recomendación para tu caso</p>
      <p class="text-xl font-bold mt-1">
        {{ getScenarioLabel(mainRecommendation) }}
      </p>
      <p class="text-blue-100 text-sm mt-2">
        {{ getRiskAssessment(mainRecommendation).description }}
      </p>
    </div>

    <!-- Escenarios disponibles -->
    <div class="space-y-4">
      <h2 class="text-lg font-semibold text-gray-900">Escenarios posibles</h2>

      <div
        v-for="scenario in availableScenarios"
        :key="scenario"
        class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer transition-all hover:shadow-md"
        :class="{ 'ring-2 ring-blue-500': selectedScenario === scenario }"
        @click="selectedScenario = selectedScenario === scenario ? null : scenario"
      >
        <div class="p-5">
          <div class="flex items-center justify-between">
            <div class="flex-1">
              <h3 class="font-semibold text-gray-900">{{ getScenarioLabel(scenario) }}</h3>
              <p class="text-sm text-gray-600 mt-1">
                {{ getRiskAssessment(scenario).description }}
              </p>
            </div>
            <div class="flex items-center gap-2 ml-4">
              <span
                class="text-xs px-2 py-1 rounded-full"
                :class="getRiskColor(getRiskAssessment(scenario).level)"
              >
                Riesgo {{ getRiskAssessment(scenario).level }}
              </span>
              <svg
                class="w-5 h-5 text-gray-400 transition-transform"
                :class="{ 'rotate-180': selectedScenario === scenario }"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>
        </div>

        <!-- Detalle expandido -->
        <div v-if="selectedScenario === scenario" class="border-t border-gray-100 p-5 bg-gray-50">
          <div class="space-y-4">
            <!-- Info de la simulación -->
            <div class="flex items-center gap-4 text-sm text-gray-600">
              <span>Duracion: {{ getSimulation(scenario).estimatedDurationDays }} dias</span>
              <span>Costo: {{ getSimulation(scenario).estimatedCost }}</span>
              <span>Probabilidad: {{ getSimulation(scenario).successProbability }}%</span>
            </div>

            <!-- Pasos -->
            <div class="space-y-3">
              <h4 class="font-medium text-gray-800">Pasos a seguir:</h4>
              <div
                v-for="step in getSimulation(scenario).steps"
                :key="step.order"
                class="flex gap-3"
              >
                <div
                  class="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-bold"
                >
                  {{ step.order }}
                </div>
                <div class="flex-1">
                  <p class="font-medium text-gray-900 text-sm">{{ step.title }}</p>
                  <p class="text-xs text-gray-600 mt-0.5">{{ step.description }}</p>
                  <p v-if="step.legalBasis" class="text-xs text-blue-600 mt-1">
                    📖 Base legal: {{ step.legalBasis }}
                  </p>
                  <p v-if="step.deadline" class="text-xs text-orange-600 mt-1">
                    ⏰ {{ step.deadline }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Riesgos -->
            <div class="bg-red-50 rounded-lg p-3">
              <p class="text-sm font-medium text-red-800 mb-1">
                ⚠️ Riesgo ({{ getSimulation(scenario).risks.level }}):
              </p>
              <p class="text-xs text-red-700">{{ getSimulation(scenario).risks.description }}</p>
              <ul
                v-if="getSimulation(scenario).risks.mitigationActions.length > 0"
                class="text-xs text-red-700 space-y-1 mt-2"
              >
                <li
                  v-for="(action, ai) in getSimulation(scenario).risks.mitigationActions"
                  :key="ai"
                >
                  • {{ action }}
                </li>
              </ul>
            </div>

            <!-- Consecuencias -->
            <div v-if="getSimulation(scenario).consequences.length > 0" class="space-y-2">
              <p class="text-sm font-medium text-gray-800">Consecuencias:</p>
              <div
                v-for="(consequence, ci) in getSimulation(scenario).consequences"
                :key="ci"
                class="text-xs px-3 py-2 rounded-lg"
                :class="
                  consequence.isPositive
                    ? 'bg-green-50 text-green-700'
                    : 'bg-orange-50 text-orange-700'
                "
              >
                {{ consequence.isPositive ? '✅' : '⚠️' }} {{ consequence.description }}
                <span class="text-gray-400 ml-1">({{ consequence.probability }})</span>
              </div>
            </div>

            <!-- Prerequisitos -->
            <div
              v-if="getSimulation(scenario).prerequisites.length > 0"
              class="bg-blue-50 rounded-lg p-3"
            >
              <p class="text-sm font-medium text-blue-800 mb-1">📋 Requisitos previos:</p>
              <ul class="text-xs text-blue-700 space-y-1">
                <li v-for="(prereq, pi) in getSimulation(scenario).prerequisites" :key="pi">
                  • {{ prereq }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import type { StrategyScenario } from '~/types/strategy'
import { STRATEGY_SCENARIO_LABELS } from '~/types/strategy'

definePageMeta({
  middleware: 'auth'
})

const { getAvailableScenarios, simulateScenario, assessRisk, getMainRecommendation } =
  useStrategySimulator()

const context = reactive({
  bill: null,
  hasResponse: false,
  responseIsFavorable: null as boolean | null,
  hasPaid: false,
  hasPaidArt155: false,
  isWithinDeadline: true,
  deadlineBusinessDays: 5,
  hasEvidence: false
})

const selectedScenario = ref<StrategyScenario | null>(null)

const availableScenarios = computed(() => {
  const definitions = getAvailableScenarios(context)
  return definitions.map(d => d.scenario)
})
const mainRecommendation = computed(() => getMainRecommendation(context))

const getScenarioLabel = (scenario: StrategyScenario): string => {
  return STRATEGY_SCENARIO_LABELS[scenario]
}

const getSimulation = (scenario: StrategyScenario) => {
  return simulateScenario(scenario, context)
}

const getRiskAssessment = (scenario: StrategyScenario) => {
  return assessRisk(scenario, context)
}

const getRiskColor = (risk: string): string => {
  const colors: Record<string, string> = {
    bajo: 'bg-green-100 text-green-700',
    medio: 'bg-yellow-100 text-yellow-700',
    alto: 'bg-red-100 text-red-700',
    critico: 'bg-red-200 text-red-900'
  }
  return colors[risk] || 'bg-gray-100 text-gray-700'
}
</script>
