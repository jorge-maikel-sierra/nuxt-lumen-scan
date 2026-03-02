<template>
  <div class="space-y-6">
    <!-- Zona de Drag & Drop -->
    <div
      v-if="!selectedFile"
      :class="[
        'border-2 border-dashed rounded-lg p-12 text-center transition-colors',
        isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
      ]"
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      @drop.prevent="handleDrop"
    >
      <input
        id="file-upload"
        ref="fileInput"
        name="file-upload"
        type="file"
        accept="image/*"
        class="hidden"
        @change="handleFileSelect"
      />

      <div class="flex flex-col items-center">
        <svg
          class="mx-auto h-12 w-12 text-gray-400"
          stroke="currentColor"
          fill="none"
          viewBox="0 0 48 48"
        >
          <path
            d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <div class="mt-4">
          <label
            for="file-upload"
            class="cursor-pointer rounded-md bg-white font-medium text-blue-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-2 hover:text-blue-500"
          >
            <span>Selecciona un archivo</span>
          </label>
          <p class="pl-1 inline">o arrastra y suelta</p>
        </div>
        <p class="mt-2 text-xs text-gray-500">PNG, JPG, GIF hasta 10MB</p>
      </div>
    </div>

    <!-- Preview de imagen -->
    <div v-if="selectedFile && !billData" class="space-y-4">
      <div class="relative">
        <img
          :src="imagePreview ?? undefined"
          alt="Preview"
          class="w-full h-auto rounded-lg border border-gray-300 max-h-96 object-contain bg-gray-50"
        />
        <button
          type="button"
          class="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-full hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
          @click="clearFile"
        >
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      <div class="flex justify-end">
        <button
          type="button"
          class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 mr-3"
          @click="clearFile"
        >
          Cancelar
        </button>
        <button
          type="button"
          :disabled="uploading"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          @click="handleUpload"
        >
          {{ uploading ? 'Subiendo...' : 'Subir y procesar' }}
        </button>
      </div>
    </div>

    <!-- Formulario de edición de datos extraídos -->
    <div v-if="billData" class="space-y-6">
      <div class="bg-green-50 border border-green-200 rounded-lg p-4">
        <div class="flex">
          <div class="flex-shrink-0">
            <svg class="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
              <path
                fill-rule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clip-rule="evenodd"
              />
            </svg>
          </div>
          <div class="ml-3">
            <p class="text-sm font-medium text-green-800">
              ¡Factura procesada y guardada correctamente!
              <span v-if="billData?.id" class="text-green-600">(ID: {{ billData.id }})</span>
            </p>
            <p class="text-xs text-green-600 mt-1">
              Los datos extraídos se muestran a continuación. Puedes revisarlos o subir otra
              factura.
            </p>
          </div>
        </div>
      </div>

      <!-- Preview de la imagen procesada -->
      <div v-if="billData.imagePath || imagePreview" class="relative">
        <p class="text-sm font-medium text-gray-700 mb-2">Imagen de la factura</p>
        <img
          :src="imagePreview || getImageUrl(billData.imagePath)"
          alt="Factura procesada"
          class="w-full h-auto rounded-lg border border-gray-300 max-h-64 object-contain bg-gray-50"
        />
      </div>

      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <!-- ═══════════════════════════════════════════════════════════════ -->
        <!-- SECCIÓN: Empresa de Servicios -->
        <!-- ═══════════════════════════════════════════════════════════════ -->
        <div class="sm:col-span-2 lg:col-span-3">
          <h3 class="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2 mb-4">
            🏢 Empresa de Servicios
          </h3>
        </div>

        <!-- Operador de Red -->
        <div class="sm:col-span-2 lg:col-span-1">
          <label for="serviceProvider" class="block text-sm font-medium text-gray-700">
            Operador de Red
          </label>
          <input
            id="serviceProvider"
            v-model="formData.serviceProvider"
            type="text"
            placeholder="Ej: Air-e S.A.S. E.S.P."
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          />
        </div>

        <!-- NIT -->
        <div>
          <label for="providerNit" class="block text-sm font-medium text-gray-700"> NIT </label>
          <input
            id="providerNit"
            v-model="formData.providerNit"
            type="text"
            placeholder="Ej: 901.380.930-2"
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          />
        </div>

        <!-- ═══════════════════════════════════════════════════════════════ -->
        <!-- SECCIÓN: Datos del Suscriptor -->
        <!-- ═══════════════════════════════════════════════════════════════ -->
        <div class="sm:col-span-2 lg:col-span-3 mt-4">
          <h3 class="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2 mb-4">
            👤 Datos del Suscriptor
          </h3>
        </div>

        <!-- Titular de Pago -->
        <div class="sm:col-span-2 lg:col-span-1">
          <label for="accountHolder" class="block text-sm font-medium text-gray-700">
            Nombre del titular
          </label>
          <input
            id="accountHolder"
            v-model="formData.accountHolder"
            type="text"
            placeholder="Nombre del titular"
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          />
        </div>

        <!-- Estrato/Clasificación -->
        <div>
          <label for="stratum" class="block text-sm font-medium text-gray-700">
            Estrato / Clasificación
          </label>
          <input
            id="stratum"
            v-model="formData.stratum"
            type="text"
            placeholder="Ej: Comercial, Estrato 3"
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          />
        </div>

        <!-- NIU -->
        <div>
          <label for="niu" class="block text-sm font-medium text-gray-700">
            NIU
            <span class="text-xs text-gray-500">(Número Identificación Único)</span>
          </label>
          <input
            id="niu"
            v-model="formData.niu"
            type="text"
            placeholder="Ej: 18604606"
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          />
        </div>

        <!-- NIC -->
        <div>
          <label for="nic" class="block text-sm font-medium text-gray-700">
            NIC
            <span class="text-xs text-gray-500">(Número Identificación Contrato)</span>
          </label>
          <input
            id="nic"
            v-model="formData.nic"
            type="text"
            placeholder="Ej: 6854207"
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          />
        </div>

        <!-- Número de factura -->
        <div>
          <label for="invoiceNumber" class="block text-sm font-medium text-gray-700">
            Número de factura
          </label>
          <input
            id="invoiceNumber"
            v-model="formData.invoiceNumber"
            type="text"
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          />
        </div>

        <!-- Dirección de Suministro -->
        <div class="sm:col-span-2 lg:col-span-1">
          <label for="serviceAddress" class="block text-sm font-medium text-gray-700">
            Dirección de Suministro
          </label>
          <input
            id="serviceAddress"
            v-model="formData.serviceAddress"
            type="text"
            placeholder="Dirección donde se presta el servicio"
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          />
        </div>

        <!-- ═══════════════════════════════════════════════════════════════ -->
        <!-- SECCIÓN: Fechas Importantes -->
        <!-- ═══════════════════════════════════════════════════════════════ -->
        <div class="sm:col-span-2 lg:col-span-3 mt-4">
          <h3 class="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2 mb-4">
            📅 Fechas Importantes
          </h3>
        </div>

        <!-- Grid anidado: 4 campos en una fila en escritorio -->
        <div class="sm:col-span-2 lg:col-span-3">
          <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label for="issueDate" class="block text-sm font-medium text-gray-700"
                >Fecha de Emisión</label
              >
              <input
                id="issueDate"
                v-model="formData.issueDate"
                type="date"
                class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
              />
            </div>

            <div>
              <label for="dueDate" class="block text-sm font-medium text-gray-700"
                >Fecha Oportuna de Pago</label
              >
              <input
                id="dueDate"
                v-model="formData.dueDate"
                type="date"
                class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
              />
            </div>

            <div>
              <label for="suspensionDate" class="block text-sm font-medium text-gray-700"
                >Suspensión a partir de</label
              >
              <input
                id="suspensionDate"
                v-model="formData.suspensionDate"
                type="date"
                class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
              />
            </div>

            <div>
              <label for="billingPeriod" class="block text-sm font-medium text-gray-700"
                >Periodo de Consumo</label
              >
              <input
                id="billingPeriod"
                v-model="formData.billingPeriod"
                type="text"
                placeholder="Ej: Sep.-25"
                class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
              />
            </div>
          </div>
        </div>

        <!-- ═══════════════════════════════════════════════════════════════ -->
        <!-- SECCIÓN: Valores y Consumo -->
        <!-- ═══════════════════════════════════════════════════════════════ -->
        <div class="sm:col-span-2 lg:col-span-3 mt-4">
          <h3 class="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2 mb-4">
            💰 Valores y Consumo
          </h3>
        </div>

        <!-- Grid anidado: en lg mostrar 4 columnas en la primera fila y 3 en la segunda -->
        <div class="sm:col-span-2 lg:col-span-3">
          <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <!-- Primera fila (4 elementos) -->
            <div>
              <label for="kwhUsage" class="block text-sm font-medium text-gray-700"
                >Consumo del Mes (kWh)</label
              >
              <input
                id="kwhUsage"
                v-model="formattedKwhUsage"
                type="text"
                inputmode="numeric"
                placeholder="Ej: 445"
                class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
              />
            </div>

            <div>
              <label for="energyCharge" class="block text-sm font-medium text-gray-700"
                >Energía Mes ($)</label
              >
              <input
                id="energyCharge"
                v-model="formattedEnergyCharge"
                type="text"
                inputmode="numeric"
                placeholder="Ej: 472.931"
                class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
              />
            </div>

            <div>
              <label for="cleaningService" class="block text-sm font-medium text-gray-700"
                >Otros Servicios (Aseo) ($)</label
              >
              <input
                id="cleaningService"
                v-model="formattedCleaningService"
                type="text"
                inputmode="numeric"
                placeholder="Ej: 175.991"
                class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
              />
            </div>

            <div>
              <label for="publicLighting" class="block text-sm font-medium text-gray-700"
                >Alumbrado Público ($)</label
              >
              <input
                id="publicLighting"
                v-model="formattedPublicLighting"
                type="text"
                inputmode="numeric"
                placeholder="Ej: 723.620"
                class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
              />
            </div>

            <!-- Segunda fila (3 elementos) -->
            <div class="lg:col-span-1">
              <label for="securityFee" class="block text-sm font-medium text-gray-700"
                >Tasa de Seguridad ($)</label
              >
              <input
                id="securityFee"
                v-model="formattedSecurityFee"
                type="text"
                inputmode="numeric"
                placeholder="Ej: 0"
                class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
              />
            </div>

            <div class="lg:col-span-1">
              <label for="totalAmount" class="block text-sm font-medium text-gray-700"
                >TOTAL A PAGAR ($) <span class="text-red-500">*</span></label
              >
              <input
                id="totalAmount"
                v-model="formattedTotalAmount"
                type="text"
                inputmode="numeric"
                required
                placeholder="Ej: 723.620"
                class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
              />
            </div>

            <div class="lg:col-span-1">
              <label for="monthlyTotal" class="block text-sm font-medium text-gray-700"
                >Total Mes ($)</label
              >
              <input
                id="monthlyTotal"
                v-model="formattedMonthlyTotal"
                type="text"
                inputmode="numeric"
                placeholder="Ej: 279.530"
                class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Botones de acción -->
      <div class="flex justify-end space-x-3 mt-6">
        <button
          type="button"
          class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
          @click="handleReset"
        >
          Subir otra factura
        </button>
        <!-- Solo mostrar botón guardar si tenemos un ID válido (el backend soporta actualizaciones) -->
        <button
          v-if="billData?.id"
          type="button"
          :disabled="saving"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          @click="handleSave"
        >
          {{ saving ? 'Guardando...' : 'Guardar cambios' }}
        </button>
      </div>
    </div>

    <!-- Mensaje de error -->
    <div v-if="errorMessage" class="rounded-md bg-red-50 p-4">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
            <path
              fill-rule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clip-rule="evenodd"
            />
          </svg>
        </div>
        <div class="ml-3">
          <p class="text-sm font-medium text-red-800">
            {{ errorMessage }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import type { Bill, BillFormData } from '~/types/bill'

// Composable para formateo de moneda
const { formatCurrency, parseCurrency, formatKwh } = useCurrencyFormat()

const emit = defineEmits<{
  uploaded: [bill: Bill]
  saved: [bill: Bill]
  uploading: [status: boolean]
}>()

const { $api } = useNuxtApp()

// Referencias
const fileInput = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)
const imagePreview = ref<string | null>(null)
const isDragging = ref(false)
const uploading = ref(false)
const saving = ref(false)
const errorMessage = ref<string | null>(null)

// Datos de la factura
const billData = ref<Bill | null>(null)
const formData = ref<BillFormData>({
  // Empresa de servicios
  serviceProvider: '',
  providerNit: '',
  // Datos del suscriptor
  accountHolder: '',
  stratum: '',
  niu: '',
  nic: '',
  invoiceNumber: '',
  // Direcciones
  serviceAddress: '',
  mailingAddress: '',
  // Fechas
  issueDate: '',
  dueDate: '',
  suspensionDate: '',
  billingPeriod: '',
  // Valores
  totalAmount: undefined,
  monthlyTotal: undefined,
  energyCharge: undefined,
  cleaningService: undefined,
  publicLighting: undefined,
  securityFee: undefined,
  kwhUsage: undefined
})

// ═══════════════════════════════════════════════════════════════
// CAMPOS FORMATEADOS PARA MONEDA (separador de miles)
// ═══════════════════════════════════════════════════════════════

// Campos formateados para mostrar en inputs de texto
const formattedKwhUsage = computed({
  get: () => (formData.value.kwhUsage !== undefined ? formatKwh(formData.value.kwhUsage) : ''),
  set: (val: string) => {
    formData.value.kwhUsage = parseCurrency(val)
  }
})

const formattedEnergyCharge = computed({
  get: () =>
    formData.value.energyCharge !== undefined ? formatCurrency(formData.value.energyCharge) : '',
  set: (val: string) => {
    formData.value.energyCharge = parseCurrency(val)
  }
})

const formattedCleaningService = computed({
  get: () =>
    formData.value.cleaningService !== undefined
      ? formatCurrency(formData.value.cleaningService)
      : '',
  set: (val: string) => {
    formData.value.cleaningService = parseCurrency(val)
  }
})

const formattedPublicLighting = computed({
  get: () =>
    formData.value.publicLighting !== undefined
      ? formatCurrency(formData.value.publicLighting)
      : '',
  set: (val: string) => {
    formData.value.publicLighting = parseCurrency(val)
  }
})

const formattedSecurityFee = computed({
  get: () =>
    formData.value.securityFee !== undefined ? formatCurrency(formData.value.securityFee) : '',
  set: (val: string) => {
    formData.value.securityFee = parseCurrency(val)
  }
})

const formattedTotalAmount = computed({
  get: () =>
    formData.value.totalAmount !== undefined ? formatCurrency(formData.value.totalAmount) : '',
  set: (val: string) => {
    formData.value.totalAmount = parseCurrency(val)
  }
})

const formattedMonthlyTotal = computed({
  get: () =>
    formData.value.monthlyTotal !== undefined ? formatCurrency(formData.value.monthlyTotal) : '',
  set: (val: string) => {
    formData.value.monthlyTotal = parseCurrency(val)
  }
})

// Watcher para detectar cambios en formData
watch(
  formData,
  () => {
    // formData actualizado
  },
  { deep: true }
)

// Watcher para detectar cambios en billData
watch(
  billData,
  () => {
    // billData actualizado
  },
  { deep: true }
)

onMounted(() => {
  // Componente montado
})

// Obtener URL de imagen del backend
const getImageUrl = (imagePath?: string): string => {
  if (!imagePath) return ''
  const config = useRuntimeConfig()
  const apiUrl = config.public.apiUrl as string
  // Si ya es una URL completa, devolverla
  if (imagePath.startsWith('http')) return imagePath
  // Construir URL completa
  return `${apiUrl}/${imagePath}`
}

// Manejar drag & drop
const handleDrop = (event: DragEvent) => {
  isDragging.value = false
  const files = event.dataTransfer?.files
  if (files && files.length > 0) {
    const file = files[0]
    if (file) {
      processFile(file)
    }
  }
}

// Manejar selección de archivo
const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  const files = target.files
  if (files && files.length > 0) {
    const file = files[0]
    if (file) {
      processFile(file)
    }
  }
}

// Procesar archivo seleccionado
const processFile = (file: File) => {
  // Validar tipo de archivo
  if (!file.type.startsWith('image/')) {
    errorMessage.value = 'Por favor, selecciona un archivo de imagen válido'
    return
  }

  // Validar tamaño (10MB)
  if (file.size > 10 * 1024 * 1024) {
    errorMessage.value = 'El archivo es demasiado grande. Máximo 10MB'
    return
  }

  selectedFile.value = file
  errorMessage.value = null

  // Crear preview
  const reader = new FileReader()
  reader.onload = e => {
    imagePreview.value = e.target?.result as string
  }
  reader.readAsDataURL(file)
}

// Limpiar archivo seleccionado
const clearFile = () => {
  selectedFile.value = null
  imagePreview.value = null
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

// Subir archivo y procesar OCR
const handleUpload = async () => {
  if (!selectedFile.value) {
    return
  }

  uploading.value = true
  errorMessage.value = null
  emit('uploading', true)

  try {
    // Verificar token ANTES de la petición
    const token = localStorage.getItem('auth_token')

    if (!token) {
      errorMessage.value = 'No hay sesión activa. Por favor, inicia sesión nuevamente.'
      return
    }

    // Crear FormData
    const uploadData = new FormData()
    // El backend AdonisJS espera el campo 'bill_image' según el validador
    // Crear un nuevo Blob con el tipo MIME correcto para asegurar compatibilidad
    const fileBlob = new Blob([selectedFile.value], { type: selectedFile.value.type })
    uploadData.append('bill_image', fileBlob, selectedFile.value.name)

    // SOLUCIÓN: Usar fetch nativo en lugar de Axios para FormData
    // Axios tiene un bug conocido donde no maneja correctamente el Content-Type para FormData
    const config = useRuntimeConfig()
    const apiUrl = config.public.apiUrl as string

    const fetchResponse = await fetch(`${apiUrl}/api/bills`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`
        // NO establecer Content-Type - fetch lo hará automáticamente para FormData
      },
      body: uploadData
    })

    if (!fetchResponse.ok) {
      const errorData = await fetchResponse.json()
      throw { response: { status: fetchResponse.status, data: errorData } }
    }

    const responseData = await fetchResponse.json()

    // El backend ahora solo devuelve: { id, fullTextDetected, imagePath, createdAt, updatedAt }
    const billResponse = responseData.data || responseData

    if (fetchResponse.status === 201 && billResponse) {
      // Usar el composable para extraer datos del texto OCR
      const { extractBillData } = useBillExtractor()
      const extractedData = extractBillData(billResponse.fullTextDetected || '')

      // Crear el objeto Bill combinando datos del backend + datos extraídos
      const mappedBill: Bill = {
        id: billResponse.id,
        // Datos del backend (OCR crudo)
        fullTextDetected: billResponse.fullTextDetected,
        imagePath: billResponse.imagePath || billResponse.image_path,
        // Datos extraídos por el frontend
        ...extractedData,
        // Metadata
        status: 'completed',
        createdAt: billResponse.createdAt || billResponse.created_at,
        updatedAt: billResponse.updatedAt || billResponse.updated_at
      }

      billData.value = mappedBill

      // Llenar formulario con datos extraídos
      formData.value = {
        serviceProvider: extractedData.serviceProvider || '',
        providerNit: extractedData.providerNit || '',
        accountHolder: extractedData.accountHolder || '',
        stratum: extractedData.stratum || '',
        niu: extractedData.niu || '',
        nic: extractedData.nic || '',
        invoiceNumber: extractedData.invoiceNumber || '',
        serviceAddress: extractedData.serviceAddress || '',
        mailingAddress: extractedData.mailingAddress || '',
        issueDate: extractedData.issueDate || '',
        dueDate: extractedData.dueDate || '',
        suspensionDate: extractedData.suspensionDate || '',
        billingPeriod: extractedData.billingPeriod || '',
        totalAmount: extractedData.totalAmount,
        monthlyTotal: extractedData.monthlyTotal,
        energyCharge: extractedData.energyCharge,
        cleaningService: extractedData.cleaningService,
        publicLighting: extractedData.publicLighting,
        securityFee: extractedData.securityFee,
        kwhUsage: extractedData.kwhUsage
      }

      emit('uploaded', mappedBill)
    } else {
      errorMessage.value = 'Error al procesar la factura. Por favor, intenta de nuevo.'
    }
  } catch (error: unknown) {
    const resp = (
      error as {
        response?: {
          status?: number
          data?: Record<string, unknown>
          headers?: Record<string, string>
        }
      }
    )?.response

    if (resp) {
      // Si es 401, mostrar mensaje específico (el interceptor manejará el redirect)
      if (resp.status === 401) {
        errorMessage.value = 'Sesión expirada. Redirigiendo al login...'
        return
      }

      // Rate limiting
      if (resp.status === 429) {
        errorMessage.value =
          (resp.data?.message as string) ||
          'Has subido demasiadas facturas. Por favor, espera unos momentos.'
        return
      }

      // Preferir mensaje enviado por el servidor si existe
      const serverMessage =
        (resp.data?.message as string | undefined) || `Error del servidor (${resp.status})`
      errorMessage.value = serverMessage
    } else {
      errorMessage.value = 'Error al subir la factura. Por favor, intenta de nuevo.'
    }
  } finally {
    uploading.value = false
    emit('uploading', false)
  }
}

// Guardar factura editada
const handleSave = async () => {
  if (!billData.value) {
    return
  }

  saving.value = true
  errorMessage.value = null

  try {
    const response = await $api.put<Bill>(`/api/bills/${billData.value.id}`, formData.value)

    if (response.data) {
      billData.value = response.data
      emit('saved', response.data)

      // Mostrar mensaje de éxito
      errorMessage.value = null
    }
  } catch (error: unknown) {
    const message =
      (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
      'Error al guardar la factura. Por favor, intenta de nuevo.'
    errorMessage.value = message
  } finally {
    saving.value = false
  }
}

// Resetear formulario
const handleReset = () => {
  billData.value = null
  selectedFile.value = null
  imagePreview.value = null
  formData.value = {
    // Empresa de servicios
    serviceProvider: '',
    providerNit: '',
    // Datos del suscriptor
    accountHolder: '',
    stratum: '',
    niu: '',
    nic: '',
    invoiceNumber: '',
    // Direcciones
    serviceAddress: '',
    mailingAddress: '',
    // Fechas
    issueDate: '',
    dueDate: '',
    suspensionDate: '',
    billingPeriod: '',
    // Valores
    totalAmount: undefined,
    monthlyTotal: undefined,
    energyCharge: undefined,
    cleaningService: undefined,
    publicLighting: undefined,
    securityFee: undefined,
    kwhUsage: undefined
  }
  errorMessage.value = null
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

// Exponer métodos para uso externo
defineExpose({
  reset: handleReset
})
</script>
