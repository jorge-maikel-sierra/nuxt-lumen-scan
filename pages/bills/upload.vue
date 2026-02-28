<template>
  <div>
    <!-- Indicador de pasos -->
    <div class="mb-8">
      <nav aria-label="Pasos del proceso">
        <ol class="flex items-center gap-0">
          <li
            v-for="(step, idx) in steps"
            :key="step.label"
            class="flex items-center"
            :class="idx < steps.length - 1 ? 'flex-1' : ''"
          >
            <div class="flex flex-col items-center">
              <span
                class="flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold ring-2"
                :class="
                  currentStep > idx + 1
                    ? 'bg-green-500 ring-green-500 text-white'
                    : currentStep === idx + 1
                      ? 'bg-blue-600 ring-blue-600 text-white'
                      : 'bg-white ring-gray-300 text-gray-400'
                "
              >
                <svg
                  v-if="currentStep > idx + 1"
                  class="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fill-rule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clip-rule="evenodd"
                  />
                </svg>
                <span v-else>{{ idx + 1 }}</span>
              </span>
              <span
                class="mt-1 text-xs text-center"
                :class="currentStep === idx + 1 ? 'text-blue-600 font-medium' : 'text-gray-400'"
                >{{ step.label }}</span
              >
            </div>
            <div
              v-if="idx < steps.length - 1"
              class="flex-1 h-0.5 mx-2 mb-4"
              :class="currentStep > idx + 1 ? 'bg-green-400' : 'bg-gray-200'"
            />
          </li>
        </ol>
      </nav>
    </div>

    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-900">Subir Factura</h1>
      <p class="mt-2 text-sm text-gray-600">
        Sube la imagen de tu factura para procesarla y generar un documento de reclamación
      </p>
    </div>

    <!-- Banner plan FREE al límite -->
    <div
      v-if="subscriptionStore.isAtLimit"
      class="mb-6 p-5 bg-amber-50 border border-amber-300 rounded-xl flex items-start gap-4"
    >
      <span class="text-2xl shrink-0">⚠️</span>
      <div class="flex-1">
        <p class="font-semibold text-amber-900">Límite del plan gratuito alcanzado</p>
        <p class="text-sm text-amber-700 mt-1">
          Has usado {{ subscriptionStore.documentsUsed }}/{{ subscriptionStore.limit }} documento de
          tu plan FREE. Actualiza a Premium para subir y reclamar sin límites.
        </p>
      </div>
      <NuxtLink
        to="/pricing"
        class="shrink-0 inline-flex items-center px-4 py-2 bg-amber-500 hover:bg-amber-400 text-white text-sm font-semibold rounded-lg transition-colors"
      >
        Actualizar a Premium
      </NuxtLink>
    </div>

    <!-- Error de límite de plan -->
    <div v-if="limitError" class="mb-6 rounded-md bg-amber-50 border border-amber-200 p-4">
      <div class="flex items-start gap-3">
        <svg class="h-5 w-5 text-amber-500 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
          <path
            fill-rule="evenodd"
            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
            clip-rule="evenodd"
          />
        </svg>
        <p class="text-sm text-amber-800">{{ limitError }}</p>
      </div>
    </div>

    <!-- Errores de elegibilidad (OCR insuficiente) -->
    <div
      v-if="eligibilityErrors.length"
      class="mb-6 rounded-md bg-red-50 border border-red-200 p-4"
    >
      <p class="text-sm font-semibold text-red-800 mb-2">
        La factura no cumple los requisitos para generar una reclamación:
      </p>
      <ul class="space-y-1">
        <li
          v-for="err in eligibilityErrors"
          :key="err"
          class="flex items-center gap-2 text-sm text-red-700"
        >
          <svg class="h-4 w-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path
              fill-rule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clip-rule="evenodd"
            />
          </svg>
          {{ err }}
        </li>
      </ul>
      <button class="mt-3 text-sm text-red-700 underline hover:text-red-900" @click="resetUpload">
        Intentar con otra factura
      </button>
    </div>

    <div class="card">
      <BillUploadForm @saved="handleSaved" @uploading="handleUploading" />
    </div>

    <!-- Loading overlay -->
    <UiLoading
      :show="isProcessing"
      message="Procesando factura..."
      subtitle="Esto puede tomar unos segundos"
    />
  </div>
</template>

<script setup lang="ts">
import type { Bill } from '~/types/bill'
import type { OcrInvoice, OcrEligibility } from '~/stores/claims'

definePageMeta({ middleware: 'auth' })

useHead({
  title: 'Subir Factura - Lumen Scan',
  meta: [{ name: 'description', content: 'Sube y procesa facturas con OCR' }]
})

const router = useRouter()
const claimsStore = useClaimsStore()
const subscriptionStore = useSubscriptionStore()

const isProcessing = ref(false)
const limitError = ref<string | null>(null)
const eligibilityErrors = ref<string[]>([])

// Refrescar estado de suscripción al entrar a la página
onMounted(() => {
  subscriptionStore.fetchSubscription()
})
const currentStep = ref(1)
const steps = [
  { label: 'Subir factura' },
  { label: 'Revisar información' },
  { label: 'Descargar documento' }
]

const handleUploading = (status: boolean) => {
  isProcessing.value = status
  if (status) {
    limitError.value = null
    eligibilityErrors.value = []
  }
}

/**
 * Mapear las claves de eligibility (snake_case ya convertido a camelCase por axios)
 * a mensajes en español para el usuario
 */
function buildEligibilityErrors(eligibility: OcrEligibility): string[] {
  const errors: string[] = []
  if (!eligibility.nitValid) errors.push('NIT del proveedor no detectado o inválido')
  if (!eligibility.providerDetected) errors.push('Empresa de servicios públicos no identificada')
  if (!eligibility.amountValid) errors.push('Monto total de la factura no detectado')
  if (!eligibility.invoiceNumberPresent) errors.push('Número de factura no encontrado')
  if (!eligibility.ocrTextSufficient)
    errors.push('El texto extraído por OCR es insuficiente — intenta con una imagen más clara')
  return errors
}

const handleSaved = (bill: Bill & { eligibility?: OcrEligibility; invoice?: OcrInvoice }) => {
  // El componente BillUploadForm emite el objeto completo de /api/bills
  // que incluye invoice y eligibility
  const eligibility = bill.eligibility

  if (eligibility) {
    if (!eligibility.eligible) {
      // Mostrar errores OCR y no redirigir
      eligibilityErrors.value = buildEligibilityErrors(eligibility)
      isProcessing.value = false
      return
    }

    // Guardar datos OCR en store para pre-rellenar /claims/new
    const invoice: OcrInvoice = bill.invoice ?? {
      id: bill.id,
      fullTextDetected: bill.fullTextDetected,
      imagePath: bill.imagePath,
      invoiceNumber: (bill as Bill).invoiceNumber,
      billingPeriod: (bill as Bill).billingPeriod,
      serviceProvider: (bill as Bill).serviceProvider,
      providerNit: (bill as Bill).providerNit,
      totalAmount: (bill as Bill).totalAmount,
      serviceAddress: (bill as Bill).serviceAddress,
      nic: (bill as Bill).nic,
      stratum: (bill as Bill).stratum,
      kwhUsage: (bill as Bill).kwhUsage
    }
    claimsStore.setOcrInvoice(invoice, eligibility)

    currentStep.value = 2
    router.push('/claims/new')
    return
  }

  // Compatibilidad retroactiva: si el backend no devuelve eligibility
  if (bill?.id) {
    router.push(`/bills/${bill.id}?saved=true`)
  } else {
    router.push('/bills')
  }
}

const resetUpload = () => {
  eligibilityErrors.value = []
  limitError.value = null
}
</script>
