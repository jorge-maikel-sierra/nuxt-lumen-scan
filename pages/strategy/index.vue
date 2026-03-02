<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-3xl font-bold text-gray-900">🎯 Simulador de Estrategia</h1>
      <p class="mt-2 text-sm text-gray-600">
        ¿Qué pasa si pago, si no pago, si apelo? Conoce tus opciones y sus consecuencias.
      </p>
    </div>

    <!-- Wizard -->
    <div class="wizard max-w-4xl mx-auto">
      <div class="wizard-header mb-6">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-gray-900">Simulador interactivo</h2>
          <div class="text-sm text-gray-500">Paso {{ currentStep + 1 }} de {{ steps.length }}</div>
        </div>
      </div>

      <transition name="step">
        <div v-if="currentStep === 0" key="diagnosis">
          <StrategyDiagnosis :initial="context" @continue="onDiagnosisContinue" />
        </div>

        <div v-else-if="currentStep === 1" key="strategies">
          <h3 class="text-lg font-semibold mb-3">Paso 2 — Estrategias disponibles</h3>
          <div class="grid grid-cols-1 gap-4">
            <StrategyCard
              v-for="scenario in availableScenarios"
              :key="scenario"
              :title="getScenarioLabel(scenario)"
              :badge="getRiskAssessment(scenario).level"
              :short="getRiskAssessment(scenario).description"
              :detail="
                getSimulation(scenario).detailedExplanation || getSimulation(scenario).description
              "
              :risk="getRiskAssessment(scenario).level"
              :steps="getSimulation(scenario).steps"
            />
          </div>

          <div class="flex justify-between mt-6">
            <button class="px-4 py-2 rounded-md" @click="prevStep">← Anterior</button>
            <button class="px-4 py-2 rounded-md bg-blue-600 text-white" @click="nextStep">
              Continuar →
            </button>
          </div>
        </div>

        <div v-else-if="currentStep === 2" key="result">
          <StrategyResult
            :label="getScenarioLabel(mainRecommendation)"
            :risk="getRiskAssessment(mainRecommendation).level"
            :explanation="
              getSimulation(mainRecommendation).finalExplanation ||
              getRiskAssessment(mainRecommendation).description
            "
            :can-claim="true"
            :bill-id="context.bill?.id || null"
          />

          <div class="flex justify-between mt-6">
            <button class="px-4 py-2 rounded-md" @click="prevStep">← Anterior</button>
            <NuxtLink to="/claims/new" class="px-4 py-2 rounded-md bg-green-600 text-white"
              >Ir a crear derecho</NuxtLink
            >
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import StrategyDiagnosis from '~/components/StrategyDiagnosis.vue'
import StrategyCard from '~/components/StrategyCard.vue'
import StrategyResult from '~/components/StrategyResult.vue'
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

// Wizard state
const steps = ['diagnosis', 'strategies', 'result']
const currentStep = ref(0)

const onDiagnosisContinue = (payload: Record<string, boolean>) => {
  // map selected boolean flags into context (only the known keys)
  context.isWithinDeadline = !!payload.isWithinDeadline
  context.hasResponse = !!payload.hasResponse
  context.hasPaidArt155 = !!payload.hasPaidArt155
  context.hasPaid = !!payload.hasPaid
  context.hasEvidence = !!payload.hasEvidence

  nextStep()
}

const nextStep = () => {
  if (currentStep.value < steps.length - 1) currentStep.value++
}

const prevStep = () => {
  if (currentStep.value > 0) currentStep.value--
}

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

// (Removed unused helper)
</script>
