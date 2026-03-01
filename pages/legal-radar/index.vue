<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="min-w-0">
        <h1 class="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">
          ⏱️ Control de Plazos Legales
        </h1>
        <p class="mt-1 text-sm text-gray-600 leading-snug">
          No pierdas tu derecho a reclamar — actúa antes de que venza el plazo
        </p>
      </div>
      <button
        class="self-start sm:self-auto shrink-0 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm font-medium"
        @click="showCreateModal = true"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 4v16m8-8H4"
          />
        </svg>
        Agregar plazo
      </button>
    </div>

    <!-- Alerta crítica si hay plazos urgentes -->
    <div
      v-if="radarStore.alertSummary.critical > 0"
      class="bg-red-600 text-white rounded-xl p-5 shadow-lg animate-pulse"
    >
      <div class="flex items-center gap-3">
        <svg class="h-8 w-8 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
          />
        </svg>
        <div>
          <p class="text-lg font-bold">
            ¡{{ radarStore.alertSummary.critical }} plazo{{
              radarStore.alertSummary.critical > 1 ? 's' : ''
            }}
            vence{{ radarStore.alertSummary.critical > 1 ? 'n' : '' }} HOY!
          </p>
          <p class="text-red-100 text-sm mt-1">
            Si no actúa hoy, perderá su derecho a reclamar. No deje pasar ni un día más.
          </p>
        </div>
      </div>
    </div>

    <!-- Resumen de alertas -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-3 sm:p-4 text-center">
        <p class="text-2xl sm:text-3xl font-bold text-blue-600">
          {{ radarStore.alertSummary.totalActive }}
        </p>
        <p class="text-xs text-gray-500 mt-1">Plazos activos</p>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-orange-200 p-3 sm:p-4 text-center">
        <p class="text-2xl sm:text-3xl font-bold text-orange-600">
          {{ radarStore.alertSummary.urgent }}
        </p>
        <p class="text-xs text-gray-500 mt-1">Urgentes (≤2 días)</p>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-red-200 p-3 sm:p-4 text-center">
        <p class="text-2xl sm:text-3xl font-bold text-red-600">
          {{ radarStore.alertSummary.critical }}
        </p>
        <p class="text-xs text-gray-500 mt-1">¡Último día!</p>
      </div>
      <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-3 sm:p-4 text-center">
        <p class="text-2xl sm:text-3xl font-bold text-gray-400">
          {{ radarStore.alertSummary.expired }}
        </p>
        <p class="text-xs text-gray-500 mt-1">Vencidos</p>
      </div>
    </div>

    <!-- Próximo deadline -->
    <div
      v-if="radarStore.alertSummary.nextDeadline"
      class="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-4 sm:p-5"
    >
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0 flex-1">
          <p class="text-sm font-medium text-blue-600">Próximo plazo a vencer</p>
          <p class="text-base sm:text-lg font-bold text-blue-900 mt-1 leading-tight">
            {{ radarStore.alertSummary.nextDeadline.title }}
          </p>
          <p class="text-sm text-blue-700 mt-1">
            {{ radarStore.alertSummary.nextDeadline.actionRequired }}
          </p>
        </div>
        <div class="text-center shrink-0">
          <p
            class="text-3xl sm:text-4xl font-bold"
            :class="
              radarStore.alertSummary.nextDeadline.businessDaysRemaining <= 2
                ? 'text-red-600'
                : 'text-blue-600'
            "
          >
            {{ radarStore.alertSummary.nextDeadline.businessDaysRemaining }}
          </p>
          <p class="text-xs text-blue-500">días hábiles</p>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="radarStore.loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>

    <!-- Lista vacía -->
    <div v-else-if="radarStore.events.length === 0" class="text-center py-12">
      <div class="mx-auto w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mb-4">
        <svg class="w-10 h-10 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <h3 class="text-lg font-medium text-gray-900">No hay plazos registrados</h3>
      <p class="mt-2 text-sm text-gray-500 max-w-md mx-auto">
        Cuando presente una reclamación o reciba una notificación, agregue el plazo aquí para que el
        sistema le avise antes de que venza.
      </p>
      <button
        class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        @click="showCreateModal = true"
      >
        Agregar primer plazo
      </button>
    </div>

    <!-- Lista de eventos ordenados por urgencia -->
    <div v-else class="space-y-3">
      <div
        v-for="event in radarStore.sortedByUrgency"
        :key="event.id"
        class="bg-white rounded-xl shadow-sm border p-4 sm:p-5 transition-all hover:shadow-md"
        :class="getEventBorderColor(event.status)"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2 mb-1">
              <span class="text-base">{{ getStatusEmoji(event.status) }}</span>
              <h3 class="font-semibold text-gray-900 text-sm sm:text-base leading-tight">
                {{ event.title }}
              </h3>
              <span
                class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium shrink-0"
                :class="getStatusBadgeColor(event.status)"
              >
                {{ getStatusLabel(event.status) }}
              </span>
            </div>
            <p v-if="event.description" class="text-sm text-gray-600 mt-1">
              {{ event.description }}
            </p>
            <div
              class="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 mt-2 text-xs text-gray-500"
            >
              <span>📅 Notificación: {{ formatDate(event.notificationDate) }}</span>
              <span>⏰ Vence: {{ formatDate(event.deadlineDate) }}</span>
              <span v-if="event.legalBasis">📜 {{ event.legalBasis }}</span>
            </div>
            <p class="text-sm font-medium mt-2" :class="getStatusTextColor(event.status)">
              {{ event.actionRequired }}
            </p>
          </div>
          <div class="text-center shrink-0 min-w-[60px]">
            <p
              class="text-2xl sm:text-3xl font-bold"
              :class="
                event.businessDaysRemaining <= 2
                  ? 'text-red-600'
                  : event.businessDaysRemaining <= 5
                    ? 'text-orange-600'
                    : 'text-green-600'
              "
            >
              {{ event.businessDaysRemaining }}
            </p>
            <p class="text-xs text-gray-500 leading-tight">
              {{ event.businessDaysRemaining === 1 ? 'día hábil' : 'días hábiles' }}
            </p>
          </div>
        </div>

        <!-- Acciones -->
        <div
          v-if="event.status !== 'COMPLETADO' && event.status !== 'CANCELADO'"
          class="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-gray-100"
        >
          <button
            v-if="event.status !== 'VENCIDO'"
            class="px-3 py-1.5 text-sm bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
            @click="completeEvent(event.id)"
          >
            ✅ Marcar como completado
          </button>
          <button
            class="px-3 py-1.5 text-sm bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
            @click="removeEvent(event.id)"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>

    <!-- Modal crear plazo -->
    <div
      v-if="showCreateModal"
      class="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        class="bg-white rounded-t-2xl sm:rounded-2xl shadow-xl w-full sm:max-w-lg p-5 sm:p-6 max-h-[90dvh] overflow-y-auto"
      >
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg sm:text-xl font-bold text-gray-900">Agregar plazo</h2>
          <button
            class="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            @click="showCreateModal = false"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Tipo de documento</label>
            <select
              v-model="form.documentType"
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
            >
              <option value="RECURSO_REPOSICION">Recurso de Reposición (5 días hábiles)</option>
              <option value="PETICION_INICIAL">Derecho de Petición (15 días)</option>
              <option value="RECURSO_APELACION">Recurso de Apelación (5 días)</option>
              <option value="RECURSO_QUEJA">Queja ante Superintendencia (15 días)</option>
              <option value="QUEJA_SUPERSERVICIOS">Queja Superservicios (15 días)</option>
              <option value="ACCION_TUTELA">Acción de Tutela (10 días)</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Fecha de notificación
              <span class="text-xs text-gray-400">(cuando recibió la factura o respuesta)</span>
            </label>
            <input
              v-model="form.notificationDate"
              type="date"
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Título</label>
            <input
              v-model="form.title"
              type="text"
              :placeholder="generatedTitle"
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <textarea
              v-model="form.description"
              rows="2"
              :placeholder="generatedDescription"
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
            ></textarea>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Empresa</label>
            <input
              v-model="form.companyName"
              type="text"
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
            />
          </div>

          <!-- Preview del deadline calculado -->
          <div v-if="calculatedDeadline" class="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p class="text-sm text-blue-700">
              <strong>Fecha límite:</strong> {{ calculatedDeadline.deadlineFormatted }}
            </p>
            <p class="text-xs text-blue-600 mt-1">
              {{ calculatedDeadline.businessDaysRemaining }} días hábiles restantes (sábados
              hábiles, sin domingos ni festivos)
            </p>
          </div>
        </div>

        <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-6">
          <button
            class="w-full sm:w-auto px-4 py-2.5 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 text-center"
            @click="showCreateModal = false"
          >
            Cancelar
          </button>
          <button
            class="w-full sm:w-auto px-4 py-2.5 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 text-center font-medium"
            :disabled="!form.notificationDate || !form.title"
            @click="createEvent"
          >
            Proteger mi derecho
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import type { ClaimDocumentType } from '~/types/claim'
import type { LegalEventStatus } from '~/types/legal-radar'

definePageMeta({
  middleware: 'auth'
})

const radarStore = useLegalRadarStore()
const { calculateDeadline } = useDeadlineCalculator()

const showCreateModal = ref(false)

// Obtener fecha de hoy en formato YYYY-MM-DD
const getTodayDate = (): string => {
  const today = new Date()
  const isoString = today.toISOString()
  return isoString.split('T')[0]!
}

const form = ref({
  documentType: 'RECURSO_REPOSICION' as ClaimDocumentType,
  notificationDate: getTodayDate(),
  title: '',
  description: '',
  companyName: 'Air-e S.A.S.'
})

// Mapeo de tipos de documento a nombres legibles
const documentTypeNames: Record<ClaimDocumentType, string> = {
  RECURSO_REPOSICION: 'Recurso de Reposición',
  PETICION_INICIAL: 'Derecho de Petición',
  RECURSO_APELACION: 'Recurso de Apelación',
  QUEJA_SUPERSERVICIOS: 'Queja Superservicios',
  RECURSO_QUEJA: 'Queja ante Superintendencia',
  ACCION_TUTELA: 'Acción de Tutela'
}

// Mapeo de tipos de documento a descripciones
const documentDescriptions: Record<ClaimDocumentType, string> = {
  RECURSO_REPOSICION:
    'Recurso de reposición contra la resolución de reclamo. Este es el primer nivel de recurso administrativo para impugnar decisiones de la empresa de servicios públicos.',
  PETICION_INICIAL:
    'Derecho de petición para solicitar información o formular reclamo inicial ante la empresa de servicios públicos.',
  RECURSO_APELACION:
    'Recurso de apelación contra la decisión de primera instancia. Este recurso busca que la decisión sea revisada por una instancia superior.',
  QUEJA_SUPERSERVICIOS:
    'Queja presentada ante la Superintendencia de Servicios Públicos Domiciliarios para la protección de derechos.',
  RECURSO_QUEJA:
    'Queja ante la Superintendencia de Servicios Públicos contra decisiones de la empresa de servicios públicos.',
  ACCION_TUTELA:
    'Acción de tutela para la protección inmediata de derechos constitucionales fundamentales.'
}

// Track si el título fue editado manualmente por el usuario
const titleManuallyEdited = ref(false)
const descriptionManuallyEdited = ref(false)

// Auto-generar título basado en documentType y notificationDate
const generatedTitle = computed(() => {
  if (!form.value.notificationDate) return ''
  const docType = documentTypeNames[form.value.documentType] || form.value.documentType
  const date = new Date(form.value.notificationDate)
  const monthName =
    date.toLocaleDateString('es-CO', { month: 'long' }).charAt(0).toUpperCase() +
    date.toLocaleDateString('es-CO', { month: 'long' }).slice(1)
  return `${docType} — ${monthName} 2025`
})

// Auto-generar descripción basada en documentType
const generatedDescription = computed(() => {
  return documentDescriptions[form.value.documentType] || ''
})

// Watch para auto-completar título y descripción cuando cambian documentType o notificationDate
watch(
  () => [form.value.documentType, form.value.notificationDate],
  () => {
    // Auto-llenar título si no ha sido editado manualmente
    if (!titleManuallyEdited.value && generatedTitle.value) {
      form.value.title = generatedTitle.value
    }
    // Auto-llenar descripción si no ha sido editada manualmente
    if (!descriptionManuallyEdited.value && generatedDescription.value) {
      form.value.description = generatedDescription.value
    }
  }
)

// Watch para detectar cuando el usuario edita manualmente el título
watch(
  () => form.value.title,
  newTitle => {
    if (newTitle && newTitle !== generatedTitle.value) {
      titleManuallyEdited.value = true
    } else if (!newTitle) {
      titleManuallyEdited.value = false
    }
  }
)

// Watch para detectar cuando el usuario edita manualmente la descripción
watch(
  () => form.value.description,
  newDescription => {
    if (newDescription && newDescription !== generatedDescription.value) {
      descriptionManuallyEdited.value = true
    } else if (!newDescription) {
      descriptionManuallyEdited.value = false
    }
  }
)

// Preview del deadline calculado
const calculatedDeadline = computed(() => {
  if (!form.value.notificationDate) return null
  return calculateDeadline(form.value.notificationDate, form.value.documentType)
})

// Cargar eventos al montar
onMounted(async () => {
  await radarStore.fetchAll()
  radarStore.refreshStatuses()
})

// Crear evento
const createEvent = async () => {
  await radarStore.create({
    eventType: 'PLAZO_RECURSO',
    documentType: form.value.documentType,
    notificationDate: form.value.notificationDate,
    title: form.value.title,
    description: form.value.description,
    companyName: form.value.companyName
  })
  showCreateModal.value = false
  // Resetear el formulario
  form.value = {
    documentType: 'RECURSO_REPOSICION',
    notificationDate: getTodayDate(),
    title: '',
    description: '',
    companyName: 'Air-e S.A.S.'
  }
  titleManuallyEdited.value = false
  descriptionManuallyEdited.value = false
}

const completeEvent = async (id: number | string) => {
  await radarStore.markCompleted(id)
}

const removeEvent = async (id: number | string) => {
  if (confirm('¿Está seguro de eliminar este plazo?')) {
    await radarStore.remove(id)
  }
}

const formatDate = (dateStr: string | undefined): string => {
  if (!dateStr) return 'N/A'
  return new Date(dateStr).toLocaleDateString('es-CO', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const getStatusEmoji = (status: LegalEventStatus): string => {
  const emojis: Record<LegalEventStatus, string> = {
    ACTIVO: '🟢',
    URGENTE: '🟠',
    CRITICO: '🔴',
    COMPLETADO: '✅',
    VENCIDO: '❌',
    CANCELADO: '⚪'
  }
  return emojis[status]
}

const getStatusLabel = (status: LegalEventStatus): string => {
  const labels: Record<LegalEventStatus, string> = {
    ACTIVO: 'En plazo',
    URGENTE: '¡Urgente!',
    CRITICO: '¡ÚLTIMO DÍA!',
    COMPLETADO: 'Completado',
    VENCIDO: 'Vencido',
    CANCELADO: 'Cancelado'
  }
  return labels[status]
}

const getEventBorderColor = (status: LegalEventStatus): string => {
  const colors: Record<LegalEventStatus, string> = {
    ACTIVO: 'border-green-200',
    URGENTE: 'border-orange-300',
    CRITICO: 'border-red-400 ring-2 ring-red-200',
    COMPLETADO: 'border-blue-200',
    VENCIDO: 'border-red-300 opacity-75',
    CANCELADO: 'border-gray-200 opacity-50'
  }
  return colors[status]
}

const getStatusBadgeColor = (status: LegalEventStatus): string => {
  const colors: Record<LegalEventStatus, string> = {
    ACTIVO: 'bg-green-100 text-green-700',
    URGENTE: 'bg-orange-100 text-orange-700',
    CRITICO: 'bg-red-100 text-red-700 animate-pulse',
    COMPLETADO: 'bg-blue-100 text-blue-700',
    VENCIDO: 'bg-red-200 text-red-800',
    CANCELADO: 'bg-gray-100 text-gray-500'
  }
  return colors[status]
}

const getStatusTextColor = (status: LegalEventStatus): string => {
  const colors: Record<LegalEventStatus, string> = {
    ACTIVO: 'text-green-700',
    URGENTE: 'text-orange-700',
    CRITICO: 'text-red-700',
    COMPLETADO: 'text-blue-700',
    VENCIDO: 'text-red-800',
    CANCELADO: 'text-gray-500'
  }
  return colors[status]
}
</script>
