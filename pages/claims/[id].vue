<template>
  <div>
    <!-- Stepper del proceso (paso 3 activo) -->
    <div class="mb-8">
      <nav aria-label="Pasos del proceso">
        <ol class="flex items-center gap-0">
          <!-- Paso 1: Subir factura (completado) -->
          <li class="flex items-center flex-1">
            <div class="flex flex-col items-center">
              <span
                class="flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold ring-2 bg-green-500 ring-green-500 text-white"
              >
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fill-rule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clip-rule="evenodd"
                  />
                </svg>
              </span>
              <span class="mt-1 text-xs text-center text-green-600 font-medium">Subir factura</span>
            </div>
            <div class="flex-1 h-0.5 mx-2 mb-4 bg-green-400" />
          </li>
          <!-- Paso 2: Revisar información (completado) -->
          <li class="flex items-center flex-1">
            <div class="flex flex-col items-center">
              <span
                class="flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold ring-2 bg-green-500 ring-green-500 text-white"
              >
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fill-rule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clip-rule="evenodd"
                  />
                </svg>
              </span>
              <span class="mt-1 text-xs text-center text-green-600 font-medium"
                >Revisar información</span
              >
            </div>
            <div class="flex-1 h-0.5 mx-2 mb-4 bg-green-400" />
          </li>
          <!-- Paso 3: Descargar documento (activo) -->
          <li class="flex items-center">
            <div class="flex flex-col items-center">
              <span
                class="flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold ring-2 bg-blue-600 ring-blue-600 text-white"
                >3</span
              >
              <span class="mt-1 text-xs text-center text-blue-600 font-medium"
                >Descargar documento</span
              >
            </div>
          </li>
        </ol>
      </nav>
    </div>

    <!-- Loading -->
    <div v-if="store.loading && !claim" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
    </div>

    <!-- Error -->
    <div v-else-if="store.error" class="rounded-md bg-red-50 p-4">
      <p class="text-sm font-medium text-red-800">{{ store.error }}</p>
    </div>

    <!-- Detalle de la reclamación -->
    <div v-else-if="claim" class="space-y-6">
      <!-- Header -->
      <div class="flex items-start justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">
            {{ getDocTypeLabel(claim.claimType) }}
          </h1>
          <p class="mt-1 text-sm text-gray-600">
            {{ claim.argumentText || 'Sin detalle' }} — Factura #{{ claim.billId }}
          </p>
        </div>
        <div class="flex items-center gap-2">
          <span
            class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
            :class="getStatusColor(claim.status)"
          >
            {{ getStatusLabel(claim.status) }}
          </span>
        </div>
      </div>

      <!-- Timeline de plazos -->
      <div v-if="timeline" class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Plazos legales</h2>
        <div class="space-y-3">
          <div
            v-if="timeline.appealDeadline"
            class="flex items-center gap-3 p-3 rounded-lg bg-gray-50"
          >
            <svg
              class="h-5 w-5 flex-shrink-0"
              :class="timeline.appealDeadline.statusColor"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <p class="text-sm font-medium" :class="timeline.appealDeadline.statusColor">
                Recurso de Reposición: {{ timeline.appealDeadline.statusText }}
              </p>
              <p class="text-xs text-gray-500">
                Vence: {{ timeline.appealDeadline.deadlineFormatted }}
              </p>
            </div>
          </div>
          <div
            v-if="timeline.responseDeadline"
            class="flex items-center gap-3 p-3 rounded-lg bg-gray-50"
          >
            <svg
              class="h-5 w-5 flex-shrink-0"
              :class="timeline.responseDeadline.statusColor"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <p class="text-sm font-medium" :class="timeline.responseDeadline.statusColor">
                Respuesta de la empresa: {{ timeline.responseDeadline.statusText }}
              </p>
              <p class="text-xs text-gray-500">
                Vence: {{ timeline.responseDeadline.deadlineFormatted }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Monto reclamado -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div v-if="claim.bill?.disputableAmount" class="bg-white shadow rounded-lg p-4 text-center">
          <p class="text-sm text-gray-500">Monto reclamado</p>
          <p class="text-2xl font-bold text-orange-600">
            {{ formatCurrency(claim.bill.disputableAmount) }}
          </p>
        </div>
        <div
          v-if="claim.undisputedPaymentAmount"
          class="bg-white shadow rounded-lg p-4 text-center"
        >
          <p class="text-sm text-gray-500">Pago obligatorio</p>
          <p class="text-2xl font-bold text-green-600">
            {{ formatCurrency(claim.undisputedPaymentAmount) }}
          </p>
        </div>
        <div v-if="claim.filingNumber" class="bg-white shadow rounded-lg p-4 text-center">
          <p class="text-sm text-gray-500">N° Radicado</p>
          <p class="text-xl font-bold text-gray-900">{{ claim.filingNumber }}</p>
        </div>
      </div>

      <!-- Documento generado -->
      <div v-if="claim.generatedDocument" class="bg-white shadow rounded-lg p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900">Documento</h2>
          <button
            class="px-3 py-1.5 text-sm font-medium text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-50"
            @click="printDocument"
          >
            Imprimir / PDF
          </button>
        </div>
        <div class="border border-gray-200 rounded-lg p-8 bg-white max-h-[500px] overflow-y-auto">
          <div class="prose prose-sm max-w-none" v-html="claim.generatedDocument"></div>
        </div>
      </div>

      <!-- Acciones: Descargar PDF / Enviar Email -->
      <div v-if="claim.status !== 'BORRADOR'" class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Acciones del documento</h2>

        <!-- Badge del tipo de documento -->
        <div class="mb-4">
          <span
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-blue-50 text-blue-700"
          >
            📄 {{ getDocTypeLabel(claim.claimType) }}
          </span>
        </div>

        <!-- Alerta de perfil incompleto -->
        <div
          v-if="claimActions.isProfileIncomplete.value"
          class="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-lg"
        >
          <div class="flex items-start gap-3">
            <svg
              class="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.27 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
            <div>
              <p class="text-sm font-medium text-amber-800">
                Para usar esta función, completa tu perfil
              </p>
              <ul
                v-if="claimActions.missingProfileFields.value.length > 0"
                class="mt-2 text-xs text-amber-700 space-y-1"
              >
                <li
                  v-for="field in claimActions.missingProfileFields.value"
                  :key="field.key"
                  class="flex items-center gap-1"
                >
                  <span class="w-1.5 h-1.5 bg-amber-500 rounded-full"></span>
                  {{ field.label }}
                </li>
              </ul>
              <NuxtLink
                to="/profile"
                class="inline-flex items-center gap-1 mt-2 text-xs font-medium text-amber-700 hover:text-amber-900 underline"
              >
                Ir al perfil →
              </NuxtLink>
            </div>
          </div>
        </div>

        <!-- Error de descarga -->
        <div
          v-if="claimActions.downloadError.value && !claimActions.isProfileIncomplete.value"
          class="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg"
        >
          <p class="text-sm text-red-700">{{ claimActions.downloadError.value }}</p>
        </div>

        <!-- Botones de acción -->
        <div class="flex flex-wrap gap-3">
          <!-- Descargar PDF -->
          <button
            class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            :disabled="claimActions.isDownloading.value"
            @click="handleDownloadPdf"
          >
            <svg
              v-if="claimActions.isDownloading.value"
              class="animate-spin h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              />
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            <svg v-else class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            {{ claimActions.isDownloading.value ? 'Descargando...' : 'Descargar PDF' }}
          </button>

          <!-- Enviar por Email -->
          <button
            class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            @click="showEmailModal = true"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
            Enviar por email
          </button>
        </div>
      </div>

      <!-- Modal de envío de email -->
      <SendClaimEmailModal
        :is-open="showEmailModal"
        :claim="claim"
        @close="showEmailModal = false"
        @sent="handleEmailSent"
      />

      <!-- Cambiar estado -->
      <div v-if="availableTransitions.length > 0" class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Actualizar estado</h2>

        <!-- Datos adicionales para radicación -->
        <div v-if="showFilingForm" class="mb-4 space-y-3">
          <div>
            <label for="filingNumber" class="block text-sm font-medium text-gray-700">
              Número de radicado
            </label>
            <input
              id="filingNumber"
              v-model="filingData.filingNumber"
              type="text"
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
            />
          </div>
          <div>
            <label for="filingDate" class="block text-sm font-medium text-gray-700">
              Fecha de radicación
            </label>
            <input
              id="filingDate"
              v-model="filingData.filingDate"
              type="date"
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
            />
          </div>
          <div>
            <label for="filingMethod" class="block text-sm font-medium text-gray-700">
              Medio de radicación
            </label>
            <select
              id="filingMethod"
              v-model="filingData.filingMethod"
              class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
            >
              <option value="presencial">Presencial</option>
              <option value="virtual">Virtual</option>
              <option value="correo">Correo certificado</option>
            </select>
          </div>
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            v-for="transition in availableTransitions"
            :key="transition.to"
            class="px-4 py-2 text-sm font-medium rounded-lg transition-colors"
            :class="
              transition.to === 'FINALIZADO'
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-orange-600 text-white hover:bg-orange-700'
            "
            :disabled="store.loading"
            @click="handleTransition(transition)"
          >
            {{ transition.label }}
          </button>
        </div>
      </div>

      <!-- Zona de peligro -->
      <div
        v-if="claim.status === 'BORRADOR'"
        class="bg-white shadow rounded-lg p-6 border border-red-200"
      >
        <h2 class="text-lg font-semibold text-red-700 mb-2">Zona de peligro</h2>
        <p class="text-sm text-gray-600 mb-4">
          Solo se pueden eliminar reclamaciones en estado borrador.
        </p>
        <button
          class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
          :disabled="deleting"
          @click="handleDelete"
        >
          {{ deleting ? 'Eliminando...' : 'Eliminar reclamación' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ClaimDocumentType, ClaimStatus, ClaimStatusTransition } from '~/types/claim'
import {
  CLAIM_DOCUMENT_TYPE_LABELS,
  CLAIM_STATUS_LABELS,
  CLAIM_STATUS_COLORS,
  CLAIM_STATUS_TRANSITIONS
} from '~/types/claim'

definePageMeta({
  middleware: 'auth'
})

const route = useRoute()
const router = useRouter()
const store = useClaimsStore()
const { formatCurrency } = useCurrencyFormat()
const { generateTimeline } = useDeadlineCalculator()
const claimActions = useClaimActions()

const deleting = ref(false)
const showFilingForm = ref(false)
const showEmailModal = ref(false)

const filingData = reactive({
  filingNumber: '',
  filingDate: new Date().toISOString().split('T')[0],
  filingMethod: 'presencial'
})

const claim = computed(() => store.currentClaim)

// Helper functions (deben estar antes de useHead para evitar hoisting issues)
const getDocTypeLabel = (type: ClaimDocumentType): string =>
  CLAIM_DOCUMENT_TYPE_LABELS[type] || type
const getStatusLabel = (status: ClaimStatus): string => CLAIM_STATUS_LABELS[status] || status

const getStatusColor = (status: ClaimStatus): string => {
  const colors = CLAIM_STATUS_COLORS[status]
  return colors ? `${colors.bg} ${colors.text}` : 'bg-gray-100 text-gray-700'
}

useHead({
  title: computed(() =>
    claim.value
      ? `${getDocTypeLabel(claim.value.claimType)} - Lumen Scan`
      : 'Reclamación - Lumen Scan'
  )
})

const timeline = computed(() => {
  if (!claim.value?.createdAt) return null
  const billDate = claim.value.bill?.issueDate || claim.value.createdAt || ''
  return generateTimeline(billDate, claim.value.filedDate)
})

const availableTransitions = computed((): ClaimStatusTransition[] => {
  if (!claim.value) return []
  return CLAIM_STATUS_TRANSITIONS.filter(t => t.from === claim.value!.status)
})

const handleTransition = async (transition: ClaimStatusTransition) => {
  if (!claim.value) return

  // Si necesita fecha (ej: radicado), mostrar formulario
  if (transition.requiresDate && !showFilingForm.value && transition.to === 'RADICADO') {
    showFilingForm.value = true
    return
  }

  const extraData: Record<string, string> = {}
  if (transition.to === 'RADICADO' && filingData.filingDate) {
    extraData.filingDate = filingData.filingDate
    extraData.filingNumber = filingData.filingNumber
    extraData.filingMethod = filingData.filingMethod
  }

  await store.updateStatus(claim.value.id, transition.to, extraData)
  showFilingForm.value = false
}

const handleDelete = async () => {
  if (!claim.value) return
  if (!confirm('¿Estás seguro de que deseas eliminar esta reclamación?')) return

  deleting.value = true
  const success = await store.remove(claim.value.id)
  deleting.value = false

  if (success) {
    router.push('/claims')
  }
}

const printDocument = () => {
  window.print()
}

const handleDownloadPdf = async () => {
  if (!claim.value) return
  const success = await claimActions.downloadPdf(claim.value.id, claim.value)
  // Si la descarga se inició correctamente y existe la marca en sessionStorage,
  // redirigimos al usuario a la página de pricing para que actualice su plan.
  if (success && import.meta.client) {
    try {
      const flag = sessionStorage.getItem('redirect_after_download')
      if (flag === 'pricing_limit') {
        // Limpiar la marca e ir a pricing
        sessionStorage.removeItem('redirect_after_download')
        // Pequeño delay para asegurar que la descarga se inicie/complete en browsers
        setTimeout(() => {
          window.location.href = '/pricing?reason=limit'
        }, 800)
      }
    } catch (e) {
      console.warn('No se pudo leer redirect_after_download', e)
    }
  }
}

const handleEmailSent = () => {
  // Mantener el modal abierto para mostrar el mensaje de éxito
  // El usuario puede cerrarlo manualmente
}

onMounted(() => {
  const id = route.params.id as string
  store.fetchById(id)
})
</script>
