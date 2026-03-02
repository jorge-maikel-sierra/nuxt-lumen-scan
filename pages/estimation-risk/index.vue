<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-3xl font-bold text-gray-900">🔍 Detector de Riesgo de Estimación</h1>
      <p class="mt-2 text-sm text-gray-600">
        ¿La empresa puede legalmente estimar tu consumo? Responde estas preguntas para saberlo.
      </p>
    </div>

    <!-- Wizard stepper -->
    <div class="wizard max-w-3xl mx-auto">
      <div class="wizard-header mb-6">
        <div class="progress h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            class="progress-bar h-2 rounded-full transition-all duration-300"
            :style="{ width: `${Math.round((currentIndex / questions.length) * 100)}%` }"
            :class="getProgressColor(assessment.riskLevel)"
          ></div>
        </div>
        <div class="mt-2 text-sm text-gray-600 flex justify-between">
          <div>Pregunta {{ currentIndex + 1 }} de {{ questions.length }}</div>
          <div>{{ Math.round((currentIndex / questions.length) * 100) }}%</div>
        </div>
      </div>

      <transition name="step">
        <EstimationRiskCard
          v-if="currentQuestion"
          :key="currentQuestion.id"
          :question="currentQuestion"
          :index="currentIndex"
          :total="questions.length"
          :answer="answers[currentQuestion.id] ?? null"
          @answered="onAnswered(currentQuestion.id, $event)"
          @cleared="onCleared(currentQuestion.id)"
        />
      </transition>

      <div class="mt-6 flex items-center justify-between">
        <button
          class="px-4 py-2 text-sm rounded-md bg-gray-100"
          :disabled="currentIndex === 0"
          @click="prev"
        >
          ← Anterior
        </button>

        <div class="flex items-center gap-3">
          <button
            v-if="currentQuestion && answers[currentQuestion.id] === null"
            class="px-4 py-2 text-sm rounded-md bg-gray-50"
            @click="skip"
          >
            Omitir
          </button>
          <button
            v-if="currentIndex < questions.length - 1"
            class="px-4 py-2 text-sm rounded-md bg-blue-600 text-white"
            @click="next"
          >
            Siguiente →
          </button>
          <button
            v-else
            class="px-4 py-2 text-sm rounded-md bg-green-600 text-white"
            @click="finish"
          >
            Ver resultado
          </button>
        </div>
      </div>
    </div>

    <!-- Resultado del análisis (vista final) -->
    <div v-if="showResult" class="mt-6">
      <EstimationRiskResult
        :score="assessment.riskScore"
        :label="assessment.riskLabel"
        :summary="assessment.riskLabel"
        :answers="answers"
        :can-claim="assessment.userHasDefense"
      />
    </div>

    <div v-else-if="answeredCount > 0" class="space-y-4">
      <!-- Score general -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Resultado del análisis</h2>

        <div class="flex items-center gap-6 mb-4">
          <!-- Barra de progreso -->
          <div class="flex-1">
            <div class="flex items-center justify-between mb-1">
              <span class="text-sm font-medium text-gray-700">Fortaleza de tu caso</span>
              <span class="text-sm font-bold" :class="getRiskColor(assessment.riskLevel)">
                {{ assessment.riskScore }}%
              </span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-3">
              <div
                class="h-3 rounded-full transition-all duration-500"
                :class="getProgressColor(assessment.riskLevel)"
                :style="{ width: `${assessment.riskScore}%` }"
              ></div>
            </div>
          </div>
        </div>

        <div class="p-4 rounded-lg" :class="getRiskBgColor(assessment.riskLevel)">
          <p class="text-sm font-medium" :class="getRiskColor(assessment.riskLevel)">
            {{ assessment.riskLabel }}
          </p>
        </div>

        <!-- Indicadores clave -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
          <div class="text-center p-3 rounded-lg bg-gray-50">
            <p class="text-2xl">{{ assessment.userHasDefense ? '✅' : '❌' }}</p>
            <p class="text-xs text-gray-600 mt-1">Tienes argumentos de defensa</p>
          </div>
          <div class="text-center p-3 rounded-lg bg-gray-50">
            <p class="text-2xl">{{ assessment.companyCanEstimate ? '⚠️' : '🛡️' }}</p>
            <p class="text-xs text-gray-600 mt-1">
              {{
                assessment.companyCanEstimate
                  ? 'La empresa podría justificar'
                  : 'La estimación parece injustificada'
              }}
            </p>
          </div>
          <div class="text-center p-3 rounded-lg bg-gray-50">
            <p class="text-2xl">{{ answeredCount }}/{{ questions.length }}</p>
            <p class="text-xs text-gray-600 mt-1">Preguntas respondidas</p>
          </div>
        </div>
      </div>

      <!-- Recomendaciones -->
      <div
        v-if="assessment.recommendations.length > 0"
        class="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
      >
        <h2 class="text-lg font-semibold text-gray-900 mb-4">📋 Recomendaciones</h2>
        <div class="space-y-3">
          <div
            v-for="rec in assessment.recommendations"
            :key="rec.title"
            class="flex items-start gap-3 p-3 rounded-lg"
            :class="
              rec.priority === 'alta'
                ? 'bg-red-50'
                : rec.priority === 'media'
                  ? 'bg-yellow-50'
                  : 'bg-gray-50'
            "
          >
            <span class="text-lg">
              {{ rec.priority === 'alta' ? '🔴' : rec.priority === 'media' ? '🟡' : '🟢' }}
            </span>
            <div>
              <p class="font-medium text-sm text-gray-900">{{ rec.title }}</p>
              <p class="text-xs text-gray-600 mt-1">{{ rec.description }}</p>
              <p v-if="rec.legalBasis" class="text-xs text-blue-600 mt-1">
                📜 {{ rec.legalBasis }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Evidencia sugerida -->
      <div
        v-if="assessment.suggestedEvidence.length > 0"
        class="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
      >
        <h2 class="text-lg font-semibold text-gray-900 mb-4">📸 Evidencia que debes recopilar</h2>
        <div class="space-y-3">
          <div
            v-for="ev in assessment.suggestedEvidence"
            :key="ev.type"
            class="p-3 rounded-lg border"
            :class="
              ev.importance === 'obligatoria'
                ? 'border-red-200 bg-red-50'
                : ev.importance === 'recomendada'
                  ? 'border-yellow-200 bg-yellow-50'
                  : 'border-gray-200 bg-gray-50'
            "
          >
            <div class="flex items-center justify-between mb-1">
              <p class="font-medium text-sm text-gray-900">{{ ev.type }}</p>
              <span
                class="text-xs px-2 py-0.5 rounded-full"
                :class="
                  ev.importance === 'obligatoria'
                    ? 'bg-red-100 text-red-700'
                    : ev.importance === 'recomendada'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-gray-100 text-gray-700'
                "
              >
                {{ ev.importance }}
              </span>
            </div>
            <p class="text-xs text-gray-600">{{ ev.description }}</p>
            <p class="text-xs text-gray-500 mt-1">
              <strong>Cómo obtener:</strong> {{ ev.howToObtain }}
            </p>
            <p class="text-xs text-blue-600 mt-1">
              <strong>Valor legal:</strong> {{ ev.legalValue }}
            </p>
          </div>
        </div>
      </div>

      <!-- Detalle por factor -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Detalle por factor</h2>
        <div class="space-y-3">
          <div
            v-for="factor in assessment.factors.filter(f => f.answer !== null)"
            :key="factor.id"
            class="p-3 rounded-lg"
            :class="factor.favorableForUser ? 'bg-green-50' : 'bg-red-50'"
          >
            <div class="flex items-center gap-2 mb-1">
              <span>{{ factor.favorableForUser ? '✅' : '⚠️' }}</span>
              <p class="text-sm font-medium text-gray-900">{{ factor.question }}</p>
            </div>
            <p class="text-xs text-gray-600 ml-7">{{ factor.explanation }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, ref } from 'vue'
import EstimationRiskCard from '~/components/EstimationRiskCard.vue'
import EstimationRiskResult from '~/components/EstimationRiskResult.vue'

definePageMeta({
  middleware: 'auth'
})

const { evaluateRisk, getQuestions } = useEstimationRiskDetector()

const questions = getQuestions()
const answers = reactive<Record<string, boolean | null>>(
  Object.fromEntries(questions.map(q => [q.id, null]))
)

const answeredCount = computed(() => Object.values(answers).filter(a => a !== null).length)

const assessment = computed(() => evaluateRisk(answers))

// Wizard state
const currentIndex = ref(0)
const showResult = ref(false)

const onAnswered = (id: string, value: boolean) => {
  answers[id] = value
  // avanzar automáticamente al siguiente paso si lo hay
  if (currentIndex.value < questions.length - 1) {
    currentIndex.value++
  } else {
    // mostrar resultado al completar la última pregunta
    showResult.value = true
  }
}

const onCleared = (id: string) => {
  answers[id] = null
}

const prev = () => {
  if (currentIndex.value > 0) currentIndex.value--
}

const next = () => {
  if (currentIndex.value < questions.length - 1) currentIndex.value++
}

const skip = () => {
  const q = questions[currentIndex.value]
  if (q) answers[q.id] = null
  next()
}

const finish = () => {
  showResult.value = true
}

const currentQuestion = computed(() => questions[currentIndex.value] ?? null)

const getRiskColor = (level: string): string => {
  const colors: Record<string, string> = {
    bajo: 'text-red-600',
    medio: 'text-yellow-600',
    alto: 'text-green-600',
    muy_alto: 'text-emerald-600'
  }
  return colors[level] || 'text-gray-600'
}

const getRiskBgColor = (level: string): string => {
  const colors: Record<string, string> = {
    bajo: 'bg-red-50',
    medio: 'bg-yellow-50',
    alto: 'bg-green-50',
    muy_alto: 'bg-emerald-50'
  }
  return colors[level] || 'bg-gray-50'
}

const getProgressColor = (level: string): string => {
  const colors: Record<string, string> = {
    bajo: 'bg-red-500',
    medio: 'bg-yellow-500',
    alto: 'bg-green-500',
    muy_alto: 'bg-emerald-500'
  }
  return colors[level] || 'bg-gray-500'
}
</script>

<style scoped>
/* step animations */
.step-enter-active,
.step-leave-active {
  transition: all 320ms cubic-bezier(0.2, 0.9, 0.2, 1);
}
.step-enter-from {
  opacity: 0;
  transform: translateX(12px) scale(0.995);
}
.step-enter-to {
  opacity: 1;
  transform: translateX(0) scale(1);
}
.step-leave-from {
  opacity: 1;
  transform: translateX(0);
}
.step-leave-to {
  opacity: 0;
  transform: translateX(-12px);
}

.progress-bar {
  min-width: 8px;
}

/* small responsive tweaks */
.wizard {
  padding: 0 1rem;
}
</style>
