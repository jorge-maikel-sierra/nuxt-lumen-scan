<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">📄 Analizar Respuesta de la Empresa</h1>
        <p class="mt-2 text-sm text-gray-600">
          Sube la respuesta que recibiste de la empresa y analizaremos si es favorable, qué
          debilidades tiene y cómo contraargumentar.
        </p>
      </div>
      <button class="text-sm text-gray-500 hover:text-gray-700" @click="$router.back()">
        ← Volver
      </button>
    </div>

    <!-- Subir respuesta -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">Cargar documento de respuesta</h2>

      <!-- Upload area -->
      <div
        class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer"
        :class="{ 'border-blue-500 bg-blue-50': isDragging }"
        @dragover.prevent="isDragging = true"
        @dragleave="isDragging = false"
        @drop.prevent="handleDrop"
        @click="triggerFileInput"
      >
        <input
          ref="fileInput"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.webp"
          class="hidden"
          @change="handleFileSelect"
        />
        <div v-if="!selectedFile">
          <p class="text-4xl mb-3">📎</p>
          <p class="text-sm text-gray-600">
            Arrastra la respuesta aquí o
            <span class="text-blue-600 font-medium">selecciona un archivo</span>
          </p>
          <p class="text-xs text-gray-400 mt-1">PDF, JPG o PNG — máximo 10MB</p>
        </div>
        <div v-else class="flex items-center justify-center gap-3">
          <span class="text-2xl">📄</span>
          <div class="text-left">
            <p class="text-sm font-medium text-gray-900">{{ selectedFile.name }}</p>
            <p class="text-xs text-gray-500">{{ formatFileSize(selectedFile.size) }}</p>
          </div>
          <button
            class="ml-4 text-red-500 hover:text-red-700 text-sm"
            @click.stop="selectedFile = null"
          >
            Quitar
          </button>
        </div>
      </div>

      <!-- Texto manual -->
      <div class="mt-4">
        <p class="text-xs text-gray-500 mb-2">O pega el texto de la respuesta directamente:</p>
        <textarea
          v-model="responseText"
          rows="5"
          class="w-full border border-gray-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Pega aquí el contenido de la respuesta de la empresa..."
        ></textarea>
      </div>

      <!-- Botón analizar -->
      <div class="mt-4 flex gap-3">
        <button
          class="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
          :disabled="(!selectedFile && !responseText.trim()) || analyzing"
          @click="runAnalysis"
        >
          <span v-if="analyzing" class="flex items-center gap-2">
            <svg class="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
                fill="none"
              />
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            Analizando...
          </span>
          <span v-else>🔍 Analizar respuesta</span>
        </button>
        <button
          v-if="responseText.trim() && !analyzing"
          class="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
          @click="runQuickAnalysis"
        >
          ⚡ Análisis rápido (sin IA)
        </button>
      </div>
    </div>

    <!-- Aviso de fallback local -->
    <div
      v-if="analysisError"
      class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3"
    >
      <span class="text-yellow-600 text-lg">⚠️</span>
      <div>
        <p class="text-sm text-yellow-800 font-medium">Análisis local</p>
        <p class="text-xs text-yellow-700 mt-1">{{ analysisError }}</p>
      </div>
    </div>

    <!-- Resultados -->
    <div v-if="analysis" class="space-y-4">
      <!-- Decisión detectada -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900">Resultado del análisis</h2>
          <span
            class="px-3 py-1 rounded-full text-xs font-bold"
            :class="getDecisionBadgeClass(analysis.decisionType)"
          >
            {{ getDecisionLabel(analysis.decisionType) }}
          </span>
        </div>

        <!-- Score -->
        <div class="mb-4">
          <div class="flex items-center justify-between mb-1">
            <span class="text-sm text-gray-600">Fortaleza de tu caso para recurso</span>
            <span class="text-sm font-bold" :class="getScoreColor(analysis.caseStrengthScore)">
              {{ analysis.caseStrengthScore }}%
            </span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-2.5">
            <div
              class="h-2.5 rounded-full transition-all duration-500"
              :class="getScoreBarColor(analysis.caseStrengthScore)"
              :style="{ width: `${analysis.caseStrengthScore}%` }"
            ></div>
          </div>
        </div>

        <p class="text-sm text-gray-700">{{ analysis.decisionSummary }}</p>
      </div>

      <!-- Fundamentos legales detectados -->
      <div
        v-if="analysis.legalFoundations.length > 0"
        class="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
      >
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          📜 Fundamentos legales citados por la empresa
        </h2>
        <div class="space-y-3">
          <div
            v-for="foundation in analysis.legalFoundations"
            :key="foundation.fullReference"
            class="p-3 rounded-lg bg-gray-50"
          >
            <div class="flex items-center justify-between mb-1">
              <p class="font-medium text-sm text-gray-900">{{ foundation.fullReference }}</p>
              <span
                class="text-xs px-2 py-0.5 rounded-full"
                :class="
                  foundation.isCorrectlyApplied
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                "
              >
                {{
                  foundation.isCorrectlyApplied ? 'Aplicación correcta' : 'Aplicación cuestionable'
                }}
              </span>
            </div>
            <p v-if="foundation.interpretation" class="text-xs text-gray-600 mt-1">
              {{ foundation.interpretation }}
            </p>
            <p v-if="foundation.counterInterpretation" class="text-xs text-blue-600 mt-1">
              💡 {{ foundation.counterInterpretation }}
            </p>
          </div>
        </div>
      </div>

      <!-- Debilidades detectadas -->
      <div
        v-if="analysis.weaknesses.length > 0"
        class="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
      >
        <h2 class="text-lg font-semibold text-gray-900 mb-4">⚠️ Debilidades en la respuesta</h2>
        <div class="space-y-3">
          <div
            v-for="weakness in analysis.weaknesses"
            :key="weakness.description"
            class="p-3 rounded-lg border border-yellow-200 bg-yellow-50"
          >
            <div class="flex items-center gap-2 mb-1">
              <span class="text-xs px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700">
                {{ getWeaknessTypeLabel(weakness.type) }}
              </span>
              <span class="text-xs text-yellow-600">Severidad: {{ weakness.severity }}/10</span>
            </div>
            <p class="text-sm text-gray-900 mt-1">{{ weakness.description }}</p>
            <p v-if="weakness.exploitStrategy" class="text-xs text-blue-600 mt-1">
              🎯 <strong>Cómo aprovecharlo:</strong> {{ weakness.exploitStrategy }}
            </p>
          </div>
        </div>
      </div>

      <!-- Contraargumentos -->
      <div
        v-if="analysis.counterArguments.length > 0"
        class="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
      >
        <h2 class="text-lg font-semibold text-gray-900 mb-4">💪 Contraargumentos sugeridos</h2>
        <div class="space-y-3">
          <div
            v-for="(arg, idx) in analysis.counterArguments"
            :key="idx"
            class="p-4 rounded-lg bg-blue-50 border border-blue-100"
          >
            <p class="font-medium text-sm text-gray-900">{{ arg.argument }}</p>
            <p v-if="arg.legalBasis.length" class="text-xs text-blue-600 mt-1">
              📜 {{ arg.legalBasis.join(', ') }}
            </p>
            <div class="flex items-center gap-2 mt-2">
              <span
                class="text-xs px-2 py-0.5 rounded-full"
                :class="
                  arg.strength === 'strong'
                    ? 'bg-green-100 text-green-700'
                    : arg.strength === 'moderate'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-gray-100 text-gray-600'
                "
              >
                {{
                  arg.strength === 'strong'
                    ? 'Fuerte'
                    : arg.strength === 'moderate'
                      ? 'Moderado'
                      : 'Débil'
                }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Acción recomendada -->
      <div
        v-if="analysis.recommendedAction"
        class="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
      >
        <h2 class="text-lg font-semibold text-gray-900 mb-4">🎯 Próximo paso recomendado</h2>
        <div
          class="flex items-start gap-3 p-3 rounded-lg"
          :class="
            analysis.recommendedAction.urgencyLevel === 'critical' ||
            analysis.recommendedAction.urgencyLevel === 'high'
              ? 'bg-red-50'
              : analysis.recommendedAction.urgencyLevel === 'medium'
                ? 'bg-yellow-50'
                : 'bg-gray-50'
          "
        >
          <span class="text-lg">
            {{
              analysis.recommendedAction.urgencyLevel === 'critical' ||
              analysis.recommendedAction.urgencyLevel === 'high'
                ? '🔴'
                : analysis.recommendedAction.urgencyLevel === 'medium'
                  ? '🟡'
                  : '🟢'
            }}
          </span>
          <div>
            <p class="font-medium text-sm text-gray-900">{{ analysis.recommendedAction.title }}</p>
            <p class="text-xs text-gray-600 mt-1">{{ analysis.recommendedAction.description }}</p>
            <p v-if="analysis.recommendedAction.deadline" class="text-xs text-red-600 mt-1">
              ⏰ Plazo: {{ analysis.recommendedAction.deadline }}
            </p>
            <div v-if="analysis.recommendedAction.prerequisites.length > 0" class="mt-2">
              <p class="text-xs text-gray-500">Requisitos previos:</p>
              <ul class="text-xs text-gray-600 list-disc list-inside mt-1">
                <li v-for="prereq in analysis.recommendedAction.prerequisites" :key="prereq">
                  {{ prereq }}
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
import { ref } from 'vue'
import type {
  ResponseAnalysis,
  ResponseDecisionType,
  WeaknessType
} from '~/types/response-analysis'

definePageMeta({
  middleware: 'auth'
})

const { quickAnalyze, analyzeResponse } = useResponseAnalyzer()

const fileInput = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)
const responseText = ref('')
const isDragging = ref(false)
const analyzing = ref(false)
const analysis = ref<ResponseAnalysis | null>(null)

const triggerFileInput = () => {
  fileInput.value?.click()
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files?.[0]) {
    selectedFile.value = target.files[0]
  }
}

const handleDrop = (event: DragEvent) => {
  isDragging.value = false
  const file = event.dataTransfer?.files[0]
  if (file) {
    selectedFile.value = file
  }
}

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}

/**
 * Extraer texto de un archivo PDF o imagen
 * Para PDFs: lee como texto plano (funciona con PDFs de texto)
 * Para imágenes: no se puede extraer texto sin OCR backend
 */
const extractTextFromFile = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      resolve(text || '')
    }
    reader.onerror = () => reject(new Error('Error al leer el archivo'))
    reader.readAsText(file)
  })
}

const analysisError = ref<string | null>(null)

const runAnalysis = async () => {
  analyzing.value = true
  analysisError.value = null

  try {
    // Intentar primero con el backend (IA)
    if (selectedFile.value) {
      const result = await analyzeResponse({ file: selectedFile.value })
      analysis.value = result
    } else if (responseText.value.trim()) {
      const result = await analyzeResponse({ text: responseText.value })
      analysis.value = result
    }
  } catch {
    // Si el backend no está disponible, usar análisis local
    try {
      let textToAnalyze = responseText.value.trim()

      // Si hay archivo pero no texto, intentar extraer texto del archivo
      if (!textToAnalyze && selectedFile.value) {
        textToAnalyze = await extractTextFromFile(selectedFile.value)
      }

      if (textToAnalyze) {
        analysis.value = quickAnalyze(textToAnalyze)
        analysisError.value =
          'El análisis con IA no está disponible. Se realizó un análisis local basado en patrones.'
      } else {
        analysisError.value =
          'No se pudo extraer texto del archivo. Intenta pegando el texto manualmente y usando "Análisis rápido".'
      }
    } catch {
      analysisError.value =
        'No se pudo analizar el archivo. Intenta pegando el texto manualmente.'
    }
  } finally {
    analyzing.value = false
  }
}

const runQuickAnalysis = () => {
  analysisError.value = null
  if (responseText.value.trim()) {
    analysis.value = quickAnalyze(responseText.value)
  }
}

const getDecisionLabel = (type: ResponseDecisionType): string => {
  const labels: Record<ResponseDecisionType, string> = {
    FAVORABLE: 'Favorable',
    PARCIALMENTE_FAVORABLE: 'Parcialmente favorable',
    DESFAVORABLE: 'Desfavorable',
    SIN_RESPUESTA: 'Sin respuesta',
    EXTEMPORANEA: 'Extemporánea',
    NO_DETERMINADA: 'No determinada'
  }
  return labels[type] || type
}

const getDecisionBadgeClass = (type: ResponseDecisionType): string => {
  const classes: Record<ResponseDecisionType, string> = {
    FAVORABLE: 'bg-green-100 text-green-700',
    PARCIALMENTE_FAVORABLE: 'bg-yellow-100 text-yellow-700',
    DESFAVORABLE: 'bg-red-100 text-red-700',
    SIN_RESPUESTA: 'bg-purple-100 text-purple-700',
    EXTEMPORANEA: 'bg-orange-100 text-orange-700',
    NO_DETERMINADA: 'bg-gray-100 text-gray-700'
  }
  return classes[type] || 'bg-gray-100 text-gray-700'
}

const getWeaknessTypeLabel = (type: WeaknessType): string => {
  const labels: Record<WeaknessType, string> = {
    CONTRADICCION_INTERNA: 'Contradicción',
    OMISION_LEGAL: 'Omisión legal',
    APLICACION_INCORRECTA: 'Aplicación incorrecta',
    FALTA_PRUEBA: 'Falta de prueba',
    VIOLACION_PROCEDIMIENTO: 'Violación procedimiento',
    RESPUESTA_INCOMPLETA: 'Respuesta incompleta',
    PLAZO_VENCIDO: 'Plazo vencido',
    FALTA_NOTIFICACION: 'Falta de notificación'
  }
  return labels[type] || type
}

const getScoreColor = (score: number): string => {
  if (score >= 70) return 'text-green-600'
  if (score >= 40) return 'text-yellow-600'
  return 'text-red-600'
}

const getScoreBarColor = (score: number): string => {
  if (score >= 70) return 'bg-green-500'
  if (score >= 40) return 'bg-yellow-500'
  return 'bg-red-500'
}
</script>
