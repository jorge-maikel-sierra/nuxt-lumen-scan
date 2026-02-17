<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-3xl font-bold text-gray-900">🔍 Detector de Riesgo de Estimación</h1>
      <p class="mt-2 text-sm text-gray-600">
        ¿La empresa puede legalmente estimar tu consumo? Responde estas preguntas para saberlo.
      </p>
    </div>

    <!-- Formulario de preguntas -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">
        Evaluación según Art. 146, Ley 142/94
      </h2>
      <p class="text-sm text-gray-500 mb-6">
        Responda cada pregunta con la mayor honestidad posible. La precisión del análisis depende de
        sus respuestas.
      </p>

      <div class="space-y-6">
        <div
          v-for="(question, index) in questions"
          :key="question.id"
          class="border-b border-gray-100 pb-4 last:border-0"
        >
          <div class="flex items-start gap-3">
            <span
              class="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-bold mt-0.5"
            >
              {{ index + 1 }}
            </span>
            <div class="flex-1">
              <p class="font-medium text-gray-900">{{ question.question }}</p>
              <p class="text-xs text-gray-500 mt-1">{{ question.helpText }}</p>
              <p class="text-xs text-blue-600 mt-1">📜 {{ question.legalBasis }}</p>

              <div class="flex items-center gap-4 mt-3">
                <label class="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    :name="`question_${question.id}`"
                    :value="true"
                    :checked="answers[question.id] === true"
                    class="text-blue-600"
                    @change="answers[question.id] = true"
                  />
                  <span class="text-sm text-gray-700">Sí</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    :name="`question_${question.id}`"
                    :value="false"
                    :checked="answers[question.id] === false"
                    class="text-blue-600"
                    @change="answers[question.id] = false"
                  />
                  <span class="text-sm text-gray-700">No</span>
                </label>
                <button
                  v-if="answers[question.id] !== null"
                  class="text-xs text-gray-400 hover:text-gray-600"
                  @click="answers[question.id] = null"
                >
                  Limpiar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Resultado del análisis -->
    <div v-if="answeredCount > 0" class="space-y-4">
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
import { reactive, computed } from 'vue'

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
