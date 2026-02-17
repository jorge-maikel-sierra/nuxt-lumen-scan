<template>
  <div>
    <div class="mb-6">
      <NuxtLink
        to="/claims"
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
        Volver a reclamaciones
      </NuxtLink>
      <h1 class="mt-2 text-3xl font-bold text-gray-900">Nueva Reclamación</h1>
      <p class="mt-1 text-sm text-gray-600">
        Genera un documento legal para reclamar ante tu empresa de servicios públicos
      </p>
    </div>

    <!-- Step 1: Seleccionar factura -->
    <div v-if="step === 1" class="space-y-6">
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Paso 1: Seleccionar factura</h2>

        <!-- Factura pre-seleccionada -->
        <div v-if="selectedBill" class="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-semibold text-gray-900">
                Factura {{ selectedBill.invoiceNumber || `#${selectedBill.id}` }}
              </p>
              <p class="text-xs text-gray-600">
                {{ selectedBill.serviceProvider }} — {{ formatCurrency(selectedBill.totalAmount) }}
              </p>
            </div>
            <button class="text-xs text-blue-600 hover:text-blue-800" @click="clearBill">
              Cambiar
            </button>
          </div>
        </div>

        <!-- Buscar factura -->
        <div v-else>
          <p class="text-sm text-gray-600 mb-3">
            Selecciona la factura que deseas reclamar. Puedes buscarla por su ID.
          </p>
          <div class="flex gap-3">
            <input
              v-model="billIdInput"
              type="text"
              placeholder="ID de la factura"
              class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            />
            <button
              class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm whitespace-nowrap"
              :disabled="!billIdInput || loadingBill"
              @click="loadBill"
            >
              {{ loadingBill ? 'Buscando...' : 'Buscar' }}
            </button>
          </div>
          <p v-if="billError" class="mt-2 text-sm text-red-600">{{ billError }}</p>
        </div>
      </div>

      <div v-if="selectedBill" class="flex justify-end">
        <button
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
          @click="step = 2"
        >
          Siguiente
        </button>
      </div>
    </div>

    <!-- Step 2: Configurar reclamación -->
    <div v-else-if="step === 2" class="space-y-6">
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Paso 2: Tipo de reclamación</h2>

        <div class="space-y-4">
          <!-- Tipo de documento -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2"
              >Tipo de documento legal</label
            >
            <div class="grid gap-3 sm:grid-cols-2">
              <label
                v-for="(label, type) in documentTypes"
                :key="type"
                class="flex items-start p-3 rounded-lg border cursor-pointer transition-colors"
                :class="
                  form.documentType === type
                    ? 'border-orange-300 bg-orange-50'
                    : 'border-gray-200 hover:bg-gray-50'
                "
              >
                <input
                  v-model="form.documentType"
                  type="radio"
                  :value="type"
                  class="mt-0.5 h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300"
                />
                <div class="ml-3">
                  <p class="text-sm font-medium text-gray-900">{{ label.title }}</p>
                  <p class="text-xs text-gray-500">{{ label.description }}</p>
                </div>
              </label>
            </div>
          </div>

          <!-- Motivo -->
          <div>
            <label for="reason" class="block text-sm font-medium text-gray-700"
              >Motivo de la reclamación</label
            >
            <select
              id="reason"
              v-model="form.reason"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            >
              <option value="">Seleccionar motivo...</option>
              <option value="FACTURACION_ESTIMADA">Facturación por estimación (Art. 146)</option>
              <option value="COBRO_EXCESIVO">Cobro excesivo</option>
              <option value="DOBLE_FACTURACION">Doble facturación</option>
              <option value="SERVICIO_NO_PRESTADO">Servicio no prestado</option>
              <option value="ERROR_LECTURA">Error en lectura del medidor</option>
              <option value="CONSUMO_ATIPICO">Consumo atípico</option>
              <option value="COBRO_INDEBIDO">Cobros indebidos</option>
              <option value="OTRO">Otro motivo</option>
            </select>
          </div>

          <!-- Detalle del motivo -->
          <div>
            <label for="reasonDetail" class="block text-sm font-medium text-gray-700">
              Descripción detallada del motivo
            </label>
            <textarea
              id="reasonDetail"
              v-model="form.reasonDetail"
              rows="4"
              placeholder="Describa detalladamente la situación que motiva esta reclamación..."
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            ></textarea>

            <!-- Filtro emocional -->
            <div
              v-if="form.reasonDetail.length > 20 && emotionalAnalysis.emotionalScore > 30"
              class="mt-3 p-3 rounded-lg bg-yellow-50 border border-yellow-200"
            >
              <div class="flex items-start gap-2">
                <span class="text-lg">⚠️</span>
                <div class="flex-1">
                  <p class="text-xs font-medium text-yellow-800">
                    Detectamos lenguaje emocional ({{ emotionalAnalysis.emotionalScore }}%) — Esto
                    puede debilitar tu reclamación
                  </p>
                  <p class="text-xs text-yellow-600 mt-1">
                    Los recursos legales son más efectivos cuando usan lenguaje técnico y objetivo.
                  </p>
                  <button
                    class="mt-2 text-xs px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    @click="applyEmotionalFilter"
                  >
                    🛡️ Convertir a lenguaje técnico
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Monto reclamado -->
          <div>
            <label for="claimedAmount" class="block text-sm font-medium text-gray-700">
              Monto reclamado (COP)
            </label>
            <input
              id="claimedAmount"
              v-model.number="form.claimedAmount"
              type="number"
              min="0"
              :placeholder="`Total factura: ${formatCurrency(selectedBill?.totalAmount)}`"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            />
            <p class="mt-1 text-xs text-gray-500">
              Use el
              <NuxtLink
                :to="`/bills/${selectedBill?.id}/calculator`"
                class="text-blue-600 hover:underline"
                >Calculador Art. 155</NuxtLink
              >
              para determinar el monto correcto.
            </p>
          </div>
        </div>
      </div>

      <div class="flex justify-between">
        <button
          class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 text-sm"
          @click="step = 1"
        >
          Anterior
        </button>
        <button
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
          :disabled="!form.documentType || !form.reason"
          @click="step = 3"
        >
          Siguiente
        </button>
      </div>
    </div>

    <!-- Step 3: Datos del reclamante -->
    <div v-else-if="step === 3" class="space-y-6">
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Paso 3: Sus datos</h2>
        <p class="text-sm text-gray-600 mb-4">
          Estos datos aparecerán en el documento legal generado.
        </p>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label for="fullName" class="block text-sm font-medium text-gray-700"
              >Nombre completo *</label
            >
            <input
              id="fullName"
              v-model="claimantData.fullName"
              type="text"
              required
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            />
          </div>
          <div>
            <label for="idNumber" class="block text-sm font-medium text-gray-700"
              >Número de identificación *</label
            >
            <input
              id="idNumber"
              v-model="claimantData.identificationNumber"
              type="text"
              required
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            />
          </div>
          <div>
            <label for="idType" class="block text-sm font-medium text-gray-700"
              >Tipo de documento</label
            >
            <select
              id="idType"
              v-model="claimantData.identificationType"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            >
              <option value="C.C.">Cédula de Ciudadanía</option>
              <option value="C.E.">Cédula de Extranjería</option>
              <option value="NIT">NIT</option>
              <option value="Pasaporte">Pasaporte</option>
            </select>
          </div>
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700"
              >Correo electrónico *</label
            >
            <input
              id="email"
              v-model="claimantData.email"
              type="email"
              required
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            />
          </div>
          <div>
            <label for="phone" class="block text-sm font-medium text-gray-700">Teléfono</label>
            <input
              id="phone"
              v-model="claimantData.phone"
              type="tel"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            />
          </div>
          <div>
            <label for="city" class="block text-sm font-medium text-gray-700">Ciudad *</label>
            <input
              id="city"
              v-model="claimantData.city"
              type="text"
              required
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            />
          </div>
          <div class="sm:col-span-2">
            <label for="address" class="block text-sm font-medium text-gray-700"
              >Dirección de notificación *</label
            >
            <input
              id="address"
              v-model="claimantData.address"
              type="text"
              required
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            />
          </div>
        </div>
      </div>

      <div class="flex justify-between">
        <button
          class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 text-sm"
          @click="step = 2"
        >
          Anterior
        </button>
        <button
          class="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 text-sm"
          :disabled="!canGenerate"
          @click="generateAndPreview"
        >
          🛡️ Proteger mi derecho
        </button>
      </div>
    </div>

    <!-- Step 4: Vista previa y guardar -->
    <div v-else-if="step === 4 && generatedDoc" class="space-y-6">
      <div class="bg-white shadow rounded-lg p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-gray-900">Vista previa del documento</h2>
          <span
            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700"
          >
            Borrador
          </span>
        </div>

        <div class="border border-gray-200 rounded-lg p-8 bg-white max-h-[600px] overflow-y-auto">
          <h3 class="text-center text-lg font-bold text-gray-900 mb-6">{{ generatedDoc.title }}</h3>
          <div class="prose prose-sm max-w-none" v-html="generatedDoc.content"></div>
        </div>
      </div>

      <!-- Acciones -->
      <div class="flex justify-between">
        <button
          class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 text-sm"
          @click="step = 3"
        >
          Editar datos
        </button>
        <div class="flex gap-3">
          <button
            class="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm"
            :disabled="saving"
            @click="saveAsDraft"
          >
            {{ saving ? 'Guardando...' : 'Guardar borrador' }}
          </button>
          <button
            class="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 text-sm"
            :disabled="saving"
            @click="saveAndFinalize"
          >
            {{ saving ? 'Guardando...' : '🛡️ Finalizar y proteger mi derecho' }}
          </button>
        </div>
      </div>

      <p v-if="saveError" class="text-sm text-red-600 text-right">{{ saveError }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Bill } from '~/types/bill'
import type { ClaimDocumentType, ClaimReason, ClaimTemplateVariables } from '~/types/claim'
import { CLAIM_REASON_LABELS } from '~/types/claim'

definePageMeta({
  middleware: 'auth'
})

useHead({
  title: 'Nueva Reclamación - Lumen Scan'
})

const route = useRoute()
const router = useRouter()
const { $api } = useNuxtApp()
const authStore = useAuthStore()
const claimsStore = useClaimsStore()
const { extractBillData } = useBillExtractor()
const { generateDocument } = useClaimsGenerator()
const { analyzeBill } = useBillAnalyzer()
const { formatCurrency } = useCurrencyFormat()
const { analyzeText, applyTechnicalFilter } = useEmotionalFilter()

const step = ref(1)
const selectedBill = ref<Bill | null>(null)
const billIdInput = ref('')
const loadingBill = ref(false)
const billError = ref('')
const saving = ref(false)
const saveError = ref('')
const generatedDoc = ref<ReturnType<typeof generateDocument> | null>(null)

// Formulario de reclamación
const form = reactive({
  documentType: '' as ClaimDocumentType | '',
  reason: '' as ClaimReason | '',
  reasonDetail: '',
  claimedAmount: 0
})

// Datos del reclamante
const claimantData = reactive({
  fullName: authStore.user?.fullName || '',
  identificationNumber: '',
  identificationType: 'C.C.',
  email: authStore.user?.email || '',
  phone: '',
  city: '',
  address: ''
})

const documentTypes = {
  PETICION_INICIAL: {
    title: 'Derecho de Petición',
    description:
      'Solicitud formal a la empresa (Art. 152-153, Ley 142/94). Primer paso recomendado.'
  },
  RECURSO_REPOSICION: {
    title: 'Recurso de Reposición',
    description: 'Recurso ante la empresa dentro de 5 días hábiles (Art. 154, Ley 142/94).'
  },
  RECURSO_APELACION: {
    title: 'Recurso de Apelación',
    description: 'Apelación ante Superservicios si la empresa niega el recurso (Art. 158).'
  },
  QUEJA_SUPERSERVICIOS: {
    title: 'Queja ante Superservicios',
    description: 'Queja formal ante la Superintendencia de Servicios Públicos.'
  }
} as Record<string, { title: string; description: string }>

const canGenerate = computed(() => {
  return (
    claimantData.fullName &&
    claimantData.identificationNumber &&
    claimantData.email &&
    claimantData.city &&
    claimantData.address
  )
})

// Análisis emocional del texto de motivo
const emotionalAnalysis = computed(() => analyzeText(form.reasonDetail))

const applyEmotionalFilter = () => {
  if (form.reasonDetail) {
    form.reasonDetail = applyTechnicalFilter(form.reasonDetail)
  }
}

// Cargar factura si viene en query params
onMounted(() => {
  const billId = route.query.billId as string
  if (billId) {
    billIdInput.value = billId
    loadBill()
  }

  const claimedAmount = route.query.claimedAmount
  if (claimedAmount) {
    form.claimedAmount = Number(claimedAmount)
  }
})

const loadBill = async () => {
  if (!billIdInput.value) return

  loadingBill.value = true
  billError.value = ''

  try {
    const response = await $api.get(`/api/bills/${billIdInput.value}`)
    const rawBill =
      'data' in response.data && response.data.data ? response.data.data : (response.data as Bill)

    if (rawBill.fullTextDetected && !rawBill.serviceProvider) {
      const extractedData = extractBillData(rawBill.fullTextDetected)
      selectedBill.value = { ...rawBill, ...extractedData }
    } else {
      selectedBill.value = rawBill
    }

    // Auto-detectar motivo si la factura es estimada
    if (selectedBill.value) {
      const analysis = analyzeBill(selectedBill.value)
      if (analysis.billingType === 'ESTIMADA' && !form.reason) {
        form.reason = 'FACTURACION_ESTIMADA'
      }
      if (!form.claimedAmount && selectedBill.value.totalAmount) {
        form.claimedAmount = selectedBill.value.totalAmount
      }
      if (!form.reasonDetail && analysis.reasons.length > 0) {
        form.reasonDetail = analysis.reasons.join('. ') + '.'
      }
    }
  } catch {
    billError.value = 'No se encontró la factura. Verifica el ID.'
  } finally {
    loadingBill.value = false
  }
}

const clearBill = () => {
  selectedBill.value = null
  billIdInput.value = ''
}

const generateAndPreview = () => {
  if (!selectedBill.value || !form.documentType) return

  const bill = selectedBill.value
  const analysis = analyzeBill(bill)

  const variables: ClaimTemplateVariables = {
    fullName: claimantData.fullName,
    identificationNumber: claimantData.identificationNumber,
    identificationType: claimantData.identificationType,
    address: claimantData.address,
    city: claimantData.city,
    phone: claimantData.phone,
    email: claimantData.email,
    nic: bill.nic || '',
    meterSerial: '',
    serviceAddress: bill.serviceAddress || claimantData.address,
    stratum: Number(bill.stratum) || 1,
    accountNumber: '',
    companyName: bill.serviceProvider || 'Empresa de Servicios',
    companyNit: bill.providerNit,
    invoiceNumber: bill.invoiceNumber,
    billingPeriod: bill.billingPeriod,
    issueDate: bill.issueDate || '',
    totalAmount: bill.totalAmount || 0,
    totalAmountFormatted: formatCurrency(bill.totalAmount),
    reason: form.reason ? CLAIM_REASON_LABELS[form.reason as ClaimReason] || form.reason : '',
    reasonDetail: form.reasonDetail || 'Sin descripción detallada.',
    claimedAmount: form.claimedAmount || bill.totalAmount || 0,
    claimedAmountFormatted: formatCurrency(form.claimedAmount || bill.totalAmount),
    kwhUsage: bill.kwhUsage ?? undefined,
    previousReading: bill.previousReading ?? undefined,
    currentReading: bill.currentReading ?? undefined,
    averageConsumption: bill.averageConsumption,
    currentDate: new Date().toISOString(),
    currentDateFormatted: new Date().toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }),
    applicableLaws: analysis.applicableLaws
  }

  generatedDoc.value = generateDocument(form.documentType as ClaimDocumentType, variables)
  step.value = 4
}

const saveAsDraft = async () => {
  await saveClaim('BORRADOR')
}

const saveAndFinalize = async () => {
  await saveClaim('GENERADO')
}

const saveClaim = async (status: 'BORRADOR' | 'GENERADO') => {
  if (!selectedBill.value || !generatedDoc.value) return

  saving.value = true
  saveError.value = ''

  try {
    // Enviar todo en una sola llamada: datos + documento + estado
    const claim = await claimsStore.create({
      billId: selectedBill.value.id,
      claimType: form.documentType as ClaimDocumentType,
      argumentText: [
        form.reason ? CLAIM_REASON_LABELS[form.reason as ClaimReason] : '',
        form.reasonDetail
      ]
        .filter(Boolean)
        .join(': '),
      generatedDocument: generatedDoc.value.content,
      status
    })

    if (claim) {
      router.push(`/claims/${claim.id}`)
    } else {
      saveError.value = claimsStore.error || 'Error al guardar la reclamación'
    }
  } catch {
    saveError.value = 'Error inesperado al guardar'
  } finally {
    saving.value = false
  }
}
</script>
