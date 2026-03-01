<template>
  <div>
    <!-- Stepper del proceso (paso 2 activo) -->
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
          <!-- Paso 2: Revisar información (activo) -->
          <li class="flex items-center flex-1">
            <div class="flex flex-col items-center">
              <span
                class="flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold ring-2 bg-blue-600 ring-blue-600 text-white"
                >2</span
              >
              <span class="mt-1 text-xs text-center text-blue-600 font-medium"
                >Revisar información</span
              >
            </div>
            <div class="flex-1 h-0.5 mx-2 mb-4 bg-gray-200" />
          </li>
          <!-- Paso 3: Descargar documento (pendiente) -->
          <li class="flex items-center">
            <div class="flex flex-col items-center">
              <span
                class="flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold ring-2 bg-white ring-gray-300 text-gray-400"
                >3</span
              >
              <span class="mt-1 text-xs text-center text-gray-400">Descargar documento</span>
            </div>
          </li>
        </ol>
      </nav>
    </div>

    <!-- Header de navegación -->
    <div class="mb-6 flex items-center justify-between">
      <NuxtLink
        to="/bills/upload"
        class="inline-flex items-center text-sm text-gray-500 hover:text-gray-700"
      >
        <svg class="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M15 19l-7-7 7-7"
          />
        </svg>
        Subir otra factura
      </NuxtLink>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="rounded-md bg-red-50 p-4">
      <div class="flex">
        <svg class="h-5 w-5 text-red-400 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
          <path
            fill-rule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
            clip-rule="evenodd"
          />
        </svg>
        <div class="ml-3">
          <p class="text-sm font-medium text-red-800">{{ error }}</p>
          <NuxtLink
            to="/bills/upload"
            class="text-sm text-red-600 hover:text-red-500 underline mt-2 inline-block"
          >
            Subir nueva factura
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Contenido simplificado -->
    <div v-else-if="bill" class="space-y-5">
      <!-- Banner de éxito -->
      <div
        v-if="showSuccess"
        class="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3"
      >
        <svg class="h-5 w-5 text-green-500 shrink-0" viewBox="0 0 20 20" fill="currentColor">
          <path
            fill-rule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
            clip-rule="evenodd"
          />
        </svg>
        <p class="text-sm font-medium text-green-800">¡Factura procesada correctamente!</p>
      </div>

      <!-- Tarjeta principal: imagen izquierda + info derecha -->
      <div class="bg-white rounded-xl shadow overflow-hidden">
        <div class="flex flex-col sm:flex-row">
          <!-- Columna izquierda: imagen -->
          <div
            class="sm:w-56 sm:shrink-0 bg-gray-50 border-b sm:border-b-0 sm:border-r border-gray-100 flex items-center justify-center p-4 min-h-48"
          >
            <div v-if="imageLoading" class="flex items-center justify-center h-full">
              <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
            <button
              v-else-if="imageUrl && !imageError"
              class="group relative w-full"
              @click="showImageModal = true"
            >
              <img
                :src="imageUrl"
                alt="Factura"
                class="w-full h-auto rounded-lg border border-gray-200 object-contain group-hover:opacity-90 transition-opacity"
              />
              <span
                class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg"
              >
                <span class="text-xs text-white bg-black bg-opacity-60 px-2 py-1 rounded"
                  >Ampliar</span
                >
              </span>
            </button>
            <div v-else class="flex flex-col items-center gap-2 text-gray-400">
              <svg class="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.5"
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span class="text-xs">Sin imagen</span>
            </div>
          </div>

          <!-- Columna derecha: info + CTA -->
          <div class="flex-1 p-6 flex flex-col justify-between gap-5">
            <!-- Info empresa y total -->
            <div class="flex items-start justify-between gap-4 flex-wrap">
              <div class="space-y-1">
                <p class="text-xs font-medium text-gray-400 uppercase tracking-wide">Empresa</p>
                <p class="text-xl font-bold text-gray-900">
                  {{ bill.serviceProvider || 'No detectada' }}
                </p>
                <p v-if="bill.providerNit" class="text-sm text-gray-500">
                  NIT {{ bill.providerNit }}
                </p>
              </div>
              <div class="text-right">
                <p class="text-xs font-medium text-gray-400 uppercase tracking-wide">
                  Total a pagar
                </p>
                <p class="text-3xl font-bold text-blue-600">
                  {{ formatCurrency(bill.totalAmount) }}
                </p>
              </div>
            </div>

            <!-- Pills de datos -->
            <div class="flex flex-wrap gap-2">
              <span
                v-if="bill.invoiceNumber"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 text-xs font-medium text-gray-700"
              >
                <svg
                  class="w-3.5 h-3.5 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                Factura {{ bill.invoiceNumber }}
              </span>
              <span
                v-if="bill.billingPeriod"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 text-xs font-medium text-gray-700"
              >
                <svg
                  class="w-3.5 h-3.5 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                {{ bill.billingPeriod }}
              </span>
              <span
                v-if="bill.dueDate"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700"
              >
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Pago hasta {{ formatDate(bill.dueDate) }}
              </span>
              <span
                v-if="bill.kwhUsage"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-yellow-50 text-xs font-medium text-yellow-700"
              >
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
                {{ bill.kwhUsage }} kWh
              </span>
              <span
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                :class="
                  bill.billingType === 'ESTIMADA'
                    ? 'bg-red-100 text-red-700'
                    : bill.billingType === 'REAL'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-600'
                "
              >
                {{
                  bill.billingType === 'REAL'
                    ? '✓ Lectura real'
                    : bill.billingType === 'ESTIMADA'
                      ? '⚠ Facturación estimada'
                      : 'Tipo no determinado'
                }}
              </span>
            </div>

            <!-- CTA: generar documento -->
            <div class="pt-4 border-t border-gray-100">
              <NuxtLink
                :to="`/bills/calculator-${bill.id}`"
                class="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                Generar documento de reclamación
              </NuxtLink>
              <p class="mt-2 text-xs text-gray-400">
                Genera un Derecho de Petición en minutos y protege tus derechos.
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Análisis de impugnabilidad -->
      <div
        v-if="analysis"
        class="bg-white rounded-xl shadow p-6"
        :class="
          analysis.isImpugnable && !isAppealDeadlineExpired ? 'border-l-4 border-l-orange-500' : ''
        "
      >
        <h2 class="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Análisis</h2>

        <!-- Sin problemas -->
        <div
          v-if="!analysis.isImpugnable"
          class="flex items-start gap-3 p-4 bg-green-50 rounded-lg"
        >
          <svg
            class="w-5 h-5 text-green-500 shrink-0 mt-0.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p class="text-sm text-green-800">
            No se detectaron anomalías. Los valores parecen corresponder a facturación regular.
          </p>
        </div>

        <!-- Con problemas pero plazo vencido -->
        <div
          v-else-if="isAppealDeadlineExpired"
          class="flex items-start gap-3 p-4 bg-gray-100 rounded-lg"
        >
          <svg
            class="w-5 h-5 text-gray-500 shrink-0 mt-0.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
          <div>
            <p class="text-sm font-semibold text-gray-700">Plazo de impugnación vencido</p>
            <p class="text-xs text-gray-500 mt-1">
              Esta factura tiene más de 5 meses. El plazo legal para impugnarla ha expirado (Art.
              154, Ley 142/94).
            </p>
          </div>
        </div>

        <!-- Impugnable y dentro de plazo -->
        <div v-else class="space-y-3">
          <div class="flex items-start gap-3 p-4 bg-orange-50 rounded-lg">
            <svg
              class="w-5 h-5 text-orange-500 shrink-0 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
            <div>
              <p class="text-sm font-semibold text-orange-800">Esta factura puede ser impugnada</p>
              <ul class="mt-1.5 space-y-0.5">
                <li
                  v-for="(reason, idx) in analysis.reasons"
                  :key="idx"
                  class="text-xs text-orange-700"
                >
                  • {{ reason }}
                </li>
              </ul>
            </div>
          </div>
          <div v-if="appealDeadline" class="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
            <svg
              class="w-4 h-4 shrink-0"
              :class="appealDeadline.statusColor"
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
            <p class="text-xs" :class="appealDeadline.statusColor">
              {{ appealDeadline.statusText }} — plazo hasta
              {{ appealDeadline.deadlineFormatted }} (Art. 154)
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal imagen ampliada -->
    <div
      v-if="showImageModal && imageUrl"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75"
      @click="showImageModal = false"
    >
      <div class="relative max-w-4xl max-h-[90vh] p-4" @click.stop>
        <button
          class="absolute top-2 right-2 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100 z-10"
          @click="showImageModal = false"
        >
          <svg class="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
        <img
          :src="imageUrl"
          alt="Factura ampliada"
          class="max-w-full max-h-[85vh] object-contain rounded-lg"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Bill, BillImpugnabilityAnalysis } from '~/types/bill'

definePageMeta({
  middleware: 'auth'
})

const route = useRoute()
const { $api } = useNuxtApp()
const { extractBillData } = useBillExtractor()
const { analyzeBill, enrichBillWithAnalysis } = useBillAnalyzer()
const { calculateAppealDeadline } = useDeadlineCalculator()

const billId = computed(() => route.params.id as string)
const bill = ref<Bill | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const showSuccess = ref(false)
const showImageModal = ref(false)
const imageUrl = ref<string | null>(null)
const imageLoading = ref(false)
const imageError = ref(false)
const analysis = ref<BillImpugnabilityAnalysis | null>(null)
const appealDeadline = ref<ReturnType<typeof calculateAppealDeadline>>(null)

// Verificar si el plazo de impugnación está vencido (más de 5 meses desde emisión)
const isAppealDeadlineExpired = computed(() => {
  if (!bill.value?.issueDate) return false

  const billDateObj = new Date(bill.value.issueDate)
  const now = new Date()

  // Calcular meses de diferencia
  const monthsDifference =
    (now.getFullYear() - billDateObj.getFullYear()) * 12 + (now.getMonth() - billDateObj.getMonth())

  // Vencido si tiene más de 5 meses
  return monthsDifference >= 5
})

useHead({
  title: computed(() =>
    bill.value?.invoiceNumber
      ? `${bill.value.invoiceNumber} - Lumen Scan`
      : 'Detalle de Factura - Lumen Scan'
  )
})

// Cargar imagen de la factura desde el endpoint autenticado del backend
const loadBillImage = async () => {
  if (!bill.value?.imagePath) {
    imageError.value = true
    return
  }

  imageLoading.value = true
  imageError.value = false

  try {
    const response = await $api.get(`/api/bills/${billId.value}/image`, {
      responseType: 'blob'
    })

    const blob = response.data as Blob
    imageUrl.value = URL.createObjectURL(blob)
  } catch (err) {
    console.error('Error al cargar imagen:', err)
    imageError.value = true
  } finally {
    imageLoading.value = false
  }
}

// Formatear moneda
const formatCurrency = (amount?: number): string => {
  if (amount === undefined || amount === null) return '-'
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0
  }).format(amount)
}

// Formatear fecha
const formatDate = (date?: string): string => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// Cargar factura
const fetchBill = async () => {
  loading.value = true
  error.value = null

  try {
    const response = await $api.get<Bill | { data: Bill }>(`/api/bills/${billId.value}`)
    // El backend puede devolver el objeto directamente o { data: {...} }
    const rawBill =
      'data' in response.data && response.data.data ? response.data.data : (response.data as Bill)

    // Si la factura tiene fullTextDetected pero no tiene campos extraídos,
    // extraer los datos del texto OCR
    if (rawBill.fullTextDetected && !rawBill.serviceProvider) {
      const extractedData = extractBillData(rawBill.fullTextDetected)
      bill.value = {
        ...rawBill,
        ...extractedData
      }
    } else {
      bill.value = rawBill
    }

    // Analizar impugnabilidad de la factura
    if (bill.value) {
      analysis.value = analyzeBill(bill.value)
      bill.value = enrichBillWithAnalysis(bill.value)

      // Calcular plazo de recurso si hay fecha de emisión
      if (bill.value.issueDate) {
        appealDeadline.value = calculateAppealDeadline(bill.value.issueDate)
      }
    }

    // Cargar la imagen de la factura si existe
    if (bill.value?.imagePath) {
      await loadBillImage()
    }
  } catch (err: unknown) {
    console.error('Error al cargar factura:', err)
    const resp = err as { response?: { status?: number; data?: { message?: string } } }
    if (resp.response?.status === 404) {
      error.value = 'Factura no encontrada'
    } else {
      error.value = resp.response?.data?.message || 'Error al cargar la factura'
    }
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  // Mostrar mensaje de éxito si viene de guardar
  if (route.query.saved === 'true') {
    showSuccess.value = true
    // Ocultar después de 5 segundos
    setTimeout(() => {
      showSuccess.value = false
    }, 5000)
  }

  fetchBill()
})

// Limpiar URL del blob al desmontar el componente
onUnmounted(() => {
  if (imageUrl.value) {
    URL.revokeObjectURL(imageUrl.value)
  }
})
</script>
