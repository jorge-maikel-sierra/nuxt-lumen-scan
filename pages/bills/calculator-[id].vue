<template>
  <div>
    <div class="mb-6">
      <NuxtLink
        :to="`/bills/${billId}`"
        class="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
      >
        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M15 19l-7-7 7-7"
          />
        </svg>
        Volver a la factura
      </NuxtLink>
      <h1 class="mt-2 text-3xl font-bold text-gray-900">Pague lo que debe</h1>
      <p class="mt-1 text-sm text-gray-600">
        Calculador según Art. 155, Ley 142/94 — Desglose de monto reclamado vs. obligatorio
      </p>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="rounded-md bg-red-50 p-4">
      <p class="text-sm font-medium text-red-800">{{ error }}</p>
    </div>

    <div v-else-if="bill" class="space-y-6">
      <!-- Info de la factura -->
      <div class="bg-white shadow rounded-lg p-6">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">Factura</p>
            <p class="text-lg font-semibold text-gray-900">
              {{ bill.invoiceNumber || `#${bill.id}` }} — {{ bill.serviceProvider || 'N/A' }}
            </p>
          </div>
          <div class="text-right">
            <p class="text-sm text-gray-500">Total facturado</p>
            <p class="text-2xl font-bold text-gray-900">{{ formatCurrency(bill.totalAmount) }}</p>
          </div>
        </div>
      </div>

      <!-- Explicación legal -->
      <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div class="flex items-start gap-3">
          <svg
            class="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <div class="text-sm text-yellow-800">
            <p class="font-semibold mb-1">Art. 155, Ley 142 de 1994</p>
            <p>
              Al presentar un recurso contra la factura, usted debe cancelar oportunamente las sumas
              que <strong>NO</strong> sean objeto de recurso. De lo contrario, la empresa puede
              declarar inadmisible su reclamación.
            </p>
          </div>
        </div>
      </div>

      <!-- Selección de conceptos a reclamar -->
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          Seleccione los conceptos a reclamar
        </h2>
        <div class="space-y-3">
          <label
            v-for="option in claimOptions"
            :key="option.conceptName"
            class="flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors"
            :class="
              selectedConcepts.includes(option.conceptName)
                ? 'border-orange-300 bg-orange-50'
                : 'border-gray-200 hover:bg-gray-50'
            "
          >
            <div class="flex items-center gap-3">
              <input
                v-model="selectedConcepts"
                type="checkbox"
                :value="option.conceptName"
                class="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
              />
              <span class="text-sm font-medium text-gray-900">{{ option.conceptName }}</span>
            </div>
            <span class="text-sm font-semibold text-gray-700">{{
              formatCurrency(option.amount)
            }}</span>
          </label>
        </div>

        <!-- Consumo promedio opcional -->
        <div class="mt-6 pt-4 border-t border-gray-200">
          <label for="avgConsumption" class="block text-sm font-medium text-gray-700">
            Consumo promedio mensual (kWh) — opcional
          </label>
          <div class="mt-1 flex items-center gap-3">
            <input
              id="avgConsumption"
              v-model.number="averageConsumption"
              type="number"
              min="0"
              placeholder="Ej: 150"
              class="block w-40 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            />
            <span class="text-xs text-gray-500">Usado para calcular el exceso por estimación</span>
          </div>
        </div>
      </div>

      <!-- Resultado del cálculo -->
      <div v-if="splitResult" class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Resultado del cálculo</h2>

        <!-- Barra visual -->
        <div class="mb-6">
          <div class="flex h-8 rounded-lg overflow-hidden">
            <div
              class="bg-green-500 flex items-center justify-center text-xs font-semibold text-white"
              :style="{ width: `${100 - splitResult.claimPercentage}%` }"
            >
              {{ splitResult.claimPercentage < 90 ? 'Obligatorio' : '' }}
            </div>
            <div
              class="bg-orange-500 flex items-center justify-center text-xs font-semibold text-white"
              :style="{ width: `${splitResult.claimPercentage}%` }"
            >
              {{ splitResult.claimPercentage > 10 ? 'Reclamado' : '' }}
            </div>
          </div>
          <div class="flex justify-between mt-1 text-xs text-gray-500">
            <span>{{ Math.round(100 - splitResult.claimPercentage) }}% obligatorio</span>
            <span>{{ Math.round(splitResult.claimPercentage) }}% reclamado</span>
          </div>
        </div>

        <!-- Desglose numérico -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <!-- Debe pagar -->
          <div class="bg-green-50 rounded-lg p-4 text-center">
            <p class="text-sm text-green-600 font-medium">Debe pagar</p>
            <p class="text-2xl font-bold text-green-700 mt-1">
              {{ splitResult.obligatoryPaymentFormatted }}
            </p>
            <p class="text-xs text-green-600 mt-1">Para que el recurso sea admisible</p>
          </div>

          <!-- Reclama -->
          <div class="bg-orange-50 rounded-lg p-4 text-center">
            <p class="text-sm text-orange-600 font-medium">Monto reclamado</p>
            <p class="text-2xl font-bold text-orange-700 mt-1">
              {{ splitResult.totalClaimedFormatted }}
            </p>
            <p class="text-xs text-orange-600 mt-1">Posible reembolso si gana</p>
          </div>

          <!-- Total factura -->
          <div class="bg-gray-50 rounded-lg p-4 text-center">
            <p class="text-sm text-gray-600 font-medium">Total facturado</p>
            <p class="text-2xl font-bold text-gray-700 mt-1">
              {{ splitResult.totalBilledFormatted }}
            </p>
            <p class="text-xs text-gray-500 mt-1">{{ bill.billingPeriod || 'Período actual' }}</p>
          </div>
        </div>

        <!-- Desglose por conceptos -->
        <div class="mt-6">
          <h3 class="text-sm font-semibold text-gray-700 mb-3">Desglose por concepto</h3>
          <div class="space-y-2">
            <div
              v-for="concept in splitResult.concepts"
              :key="concept.name"
              class="flex items-center justify-between py-2 px-3 rounded"
              :class="concept.isReclaimed ? 'bg-orange-50' : 'bg-green-50'"
            >
              <div class="flex items-center gap-2">
                <span
                  class="inline-flex h-2 w-2 rounded-full"
                  :class="concept.isReclaimed ? 'bg-orange-500' : 'bg-green-500'"
                ></span>
                <span class="text-sm text-gray-700">{{ concept.name }}</span>
                <span
                  class="text-xs px-1.5 py-0.5 rounded"
                  :class="
                    concept.isReclaimed
                      ? 'bg-orange-100 text-orange-700'
                      : 'bg-green-100 text-green-700'
                  "
                >
                  {{ concept.isReclaimed ? 'Reclamado' : 'Obligatorio' }}
                </span>
              </div>
              <span class="text-sm font-semibold text-gray-900">{{
                formatCurrency(concept.amount)
              }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Acciones -->
      <div class="flex flex-wrap gap-3">
        <button
          v-if="selectedConcepts.length > 0"
          class="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 text-sm font-medium"
          type="button"
          @click="handleCreateClaim"
        >
          Crear reclamación con estos valores
        </button>
        <NuxtLink
          :to="`/bills/${billId}`"
          class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 text-sm font-medium"
        >
          Volver a la factura
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Bill } from '~/types/bill'

definePageMeta({
  middleware: 'auth'
})

useHead({
  title: 'Calculador Art. 155 - Lumen Scan'
})

const route = useRoute()
const { $api } = useNuxtApp()
const router = useRouter()
const { extractBillData } = useBillExtractor()
const { calculateSplit, calculateEstimatedSplit, getClaimOptions } = usePaymentSplit()
const { formatCurrency } = useCurrencyFormat()

const billId = computed(() => route.params.id as string)
const bill = ref<Bill | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const selectedConcepts = ref<string[]>([])
const averageConsumption = ref<number | undefined>(undefined)

const claimOptions = computed(() => {
  if (!bill.value) return []
  return getClaimOptions(bill.value)
})

const splitResult = computed(() => {
  if (!bill.value) return null

  if (
    bill.value.billingType === 'ESTIMADA' &&
    averageConsumption.value &&
    averageConsumption.value > 0
  ) {
    return calculateEstimatedSplit(bill.value, averageConsumption.value)
  }

  return calculateSplit(bill.value, selectedConcepts.value)
})

const getCalculationKey = (id: string | number) => `bill_calculation_${id}`

const persistCalculation = () => {
  if (!bill.value || !splitResult.value) return

  const payload = {
    billId: bill.value.id,
    claimedAmount: splitResult.value.totalClaimed || 0,
    selectedConcepts: [...selectedConcepts.value],
    calculatedAt: new Date().toISOString()
  }

  try {
    sessionStorage.setItem(getCalculationKey(bill.value.id), JSON.stringify(payload))
  } catch (err) {
    console.warn('No se pudo guardar el cálculo en sesión', err)
  }
}

const handleCreateClaim = () => {
  if (!bill.value || !splitResult.value) return

  persistCalculation()

  router.push({
    path: '/claims/new',
    query: {
      billId: String(bill.value.id),
      claimedAmount: String(splitResult.value.totalClaimed || 0)
    }
  })
}

// Cargar factura
const fetchBill = async () => {
  loading.value = true
  error.value = null

  try {
    const response = await $api.get(`/api/bills/${billId.value}`)
    const rawBill =
      'data' in response.data && response.data.data ? response.data.data : (response.data as Bill)

    if (rawBill.fullTextDetected && !rawBill.serviceProvider) {
      const extractedData = extractBillData(rawBill.fullTextDetected)
      bill.value = { ...rawBill, ...extractedData }
    } else {
      bill.value = rawBill
    }

    // Pre-seleccionar conceptos reclamables por defecto
    if (bill.value) {
      const options = getClaimOptions(bill.value)
      selectedConcepts.value = options.map(o => o.conceptName)
    }
  } catch (err: unknown) {
    const resp = err as { response?: { data?: { message?: string } } }
    error.value = resp.response?.data?.message || 'Error al cargar la factura'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchBill()
})
</script>
