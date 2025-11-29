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
              Los datos extraídos se muestran a continuación. Puedes revisarlos o subir otra factura.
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
        <div class="sm:col-span-2">
          <label for="serviceProvider" class="block text-sm font-medium text-gray-700">
            Operador de Red
          </label>
          <input
            id="serviceProvider"
            v-model="formData.serviceProvider"
            type="text"
            placeholder="Ej: Air-e S.A.S. E.S.P."
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <!-- NIT -->
        <div>
          <label for="providerNit" class="block text-sm font-medium text-gray-700">
            NIT
          </label>
          <input
            id="providerNit"
            v-model="formData.providerNit"
            type="text"
            placeholder="Ej: 901.380.930-2"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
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
        <div class="sm:col-span-2">
          <label for="accountHolder" class="block text-sm font-medium text-gray-700">
            Titular de Pago / Usuario
          </label>
          <input
            id="accountHolder"
            v-model="formData.accountHolder"
            type="text"
            placeholder="Nombre del titular"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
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
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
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
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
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
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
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
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <!-- ═══════════════════════════════════════════════════════════════ -->
        <!-- SECCIÓN: Direcciones -->
        <!-- ═══════════════════════════════════════════════════════════════ -->
        <div class="sm:col-span-2 lg:col-span-3 mt-4">
          <h3 class="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2 mb-4">
            📍 Direcciones
          </h3>
        </div>

        <!-- Dirección de Suministro -->
        <div class="sm:col-span-2 lg:col-span-2">
          <label for="serviceAddress" class="block text-sm font-medium text-gray-700">
            Dirección de Suministro
          </label>
          <input
            id="serviceAddress"
            v-model="formData.serviceAddress"
            type="text"
            placeholder="Dirección donde se presta el servicio"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <!-- Dirección de Correspondencia -->
        <div class="lg:col-span-1">
          <label for="mailingAddress" class="block text-sm font-medium text-gray-700">
            Dirección de Correspondencia
          </label>
          <input
            id="mailingAddress"
            v-model="formData.mailingAddress"
            type="text"
            placeholder="Dirección para envío de facturas"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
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

        <!-- Fecha de Emisión -->
        <div>
          <label for="issueDate" class="block text-sm font-medium text-gray-700">
            Fecha de Emisión
          </label>
          <input
            id="issueDate"
            v-model="formData.issueDate"
            type="date"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <!-- Fecha Oportuna de Pago -->
        <div>
          <label for="dueDate" class="block text-sm font-medium text-gray-700">
            Fecha Oportuna de Pago
          </label>
          <input
            id="dueDate"
            v-model="formData.dueDate"
            type="date"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <!-- Suspensión a partir de -->
        <div>
          <label for="suspensionDate" class="block text-sm font-medium text-gray-700">
            Suspensión a partir de
          </label>
          <input
            id="suspensionDate"
            v-model="formData.suspensionDate"
            type="date"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <!-- Periodo de Consumo -->
        <div>
          <label for="billingPeriod" class="block text-sm font-medium text-gray-700">
            Periodo de Consumo
          </label>
          <input
            id="billingPeriod"
            v-model="formData.billingPeriod"
            type="text"
            placeholder="Ej: Sep.-25"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <!-- ═══════════════════════════════════════════════════════════════ -->
        <!-- SECCIÓN: Valores y Consumo -->
        <!-- ═══════════════════════════════════════════════════════════════ -->
        <div class="sm:col-span-2 lg:col-span-3 mt-4">
          <h3 class="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2 mb-4">
            💰 Valores y Consumo
          </h3>
        </div>

        <!-- Consumo del Mes (kWh) -->
        <div>
          <label for="kwhUsage" class="block text-sm font-medium text-gray-700">
            Consumo del Mes (kWh)
          </label>
          <input
            id="kwhUsage"
            v-model="formattedKwhUsage"
            type="text"
            inputmode="numeric"
            placeholder="Ej: 445"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <!-- Energía Mes -->
        <div>
          <label for="energyCharge" class="block text-sm font-medium text-gray-700">
            Energía Mes ($)
          </label>
          <input
            id="energyCharge"
            v-model="formattedEnergyCharge"
            type="text"
            inputmode="numeric"
            placeholder="Ej: 472.931"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <!-- Otros Servicios (Aseo) -->
        <div>
          <label for="cleaningService" class="block text-sm font-medium text-gray-700">
            Otros Servicios (Aseo) ($)
          </label>
          <input
            id="cleaningService"
            v-model="formattedCleaningService"
            type="text"
            inputmode="numeric"
            placeholder="Ej: 175.991"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <!-- Impuesto Alumbrado Público -->
        <div>
          <label for="publicLighting" class="block text-sm font-medium text-gray-700">
            Alumbrado Público ($)
          </label>
          <input
            id="publicLighting"
            v-model="formattedPublicLighting"
            type="text"
            inputmode="numeric"
            placeholder="Ej: 723.620"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <!-- Tasa de Seguridad -->
        <div>
          <label for="securityFee" class="block text-sm font-medium text-gray-700">
            Tasa de Seguridad ($)
          </label>
          <input
            id="securityFee"
            v-model="formattedSecurityFee"
            type="text"
            inputmode="numeric"
            placeholder="Ej: 0"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <!-- TOTAL A PAGAR -->
        <div class="sm:col-span-2 lg:col-span-1">
          <label for="totalAmount" class="block text-sm font-medium text-gray-700">
            TOTAL A PAGAR ($)
            <span class="text-red-500">*</span>
          </label>
          <input
            id="totalAmount"
            v-model="formattedTotalAmount"
            type="text"
            inputmode="numeric"
            required
            placeholder="Ej: 723.620"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm font-bold text-lg"
          />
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

// 🔍 DEBUG: Log cuando se carga el componente
console.log('🏁 [BillUploadForm] Componente inicializándose...')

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
  energyCharge: undefined,
  cleaningService: undefined,
  publicLighting: undefined,
  securityFee: undefined,
  kwhUsage: undefined,
})

// ═══════════════════════════════════════════════════════════════
// CAMPOS FORMATEADOS PARA MONEDA (separador de miles)
// ═══════════════════════════════════════════════════════════════

// Campos formateados para mostrar en inputs de texto
const formattedKwhUsage = computed({
  get: () => formData.value.kwhUsage !== undefined ? formatKwh(formData.value.kwhUsage) : '',
  set: (val: string) => {
    formData.value.kwhUsage = parseCurrency(val)
  }
})

const formattedEnergyCharge = computed({
  get: () => formData.value.energyCharge !== undefined ? formatCurrency(formData.value.energyCharge) : '',
  set: (val: string) => {
    formData.value.energyCharge = parseCurrency(val)
  }
})

const formattedCleaningService = computed({
  get: () => formData.value.cleaningService !== undefined ? formatCurrency(formData.value.cleaningService) : '',
  set: (val: string) => {
    formData.value.cleaningService = parseCurrency(val)
  }
})

const formattedPublicLighting = computed({
  get: () => formData.value.publicLighting !== undefined ? formatCurrency(formData.value.publicLighting) : '',
  set: (val: string) => {
    formData.value.publicLighting = parseCurrency(val)
  }
})

const formattedSecurityFee = computed({
  get: () => formData.value.securityFee !== undefined ? formatCurrency(formData.value.securityFee) : '',
  set: (val: string) => {
    formData.value.securityFee = parseCurrency(val)
  }
})

const formattedTotalAmount = computed({
  get: () => formData.value.totalAmount !== undefined ? formatCurrency(formData.value.totalAmount) : '',
  set: (val: string) => {
    formData.value.totalAmount = parseCurrency(val)
  }
})

// 🔍 DEBUG: Watcher para detectar cambios en formData
watch(
  formData,
  (newVal, oldVal) => {
    console.log('👀 [WATCHER formData] formData ha cambiado!')
    console.log('   - Valor anterior:', JSON.stringify(oldVal, null, 2))
    console.log('   - Valor nuevo:', JSON.stringify(newVal, null, 2))
  },
  { deep: true }
)

// 🔍 DEBUG: Watcher para detectar cambios en billData
watch(
  billData,
  (newVal, oldVal) => {
    console.log('👀 [WATCHER billData] billData ha cambiado!')
    console.log('   - Valor anterior:', oldVal)
    console.log('   - Valor nuevo:', newVal)
  },
  { deep: true }
)

// 🔍 DEBUG: onMounted
onMounted(() => {
  console.log('🏁 [BillUploadForm] Componente montado')
  console.log('   - formData inicial:', JSON.stringify(formData.value, null, 2))
  console.log('   - billData inicial:', billData.value)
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
  console.log('🔵 [handleDrop] Archivo soltado via drag & drop')
  isDragging.value = false
  const files = event.dataTransfer?.files
  console.log('🔵 [handleDrop] Archivos recibidos:', files?.length || 0)
  if (files && files.length > 0) {
    const file = files[0]
    if (file) {
      console.log('🔵 [handleDrop] Procesando archivo:', file.name)
      processFile(file)
    }
  }
}

// Manejar selección de archivo
const handleFileSelect = (event: Event) => {
  console.log('🔵 [handleFileSelect] Archivo seleccionado via input')
  const target = event.target as HTMLInputElement
  const files = target.files
  console.log('🔵 [handleFileSelect] Archivos recibidos:', files?.length || 0)
  if (files && files.length > 0) {
    const file = files[0]
    if (file) {
      console.log('🔵 [handleFileSelect] Procesando archivo:', file.name)
      processFile(file)
    }
  }
}

// Procesar archivo seleccionado
const processFile = (file: File) => {
  console.log('🟢 [processFile] Iniciando procesamiento de archivo')
  console.log('🟢 [processFile] Nombre:', file.name)
  console.log('🟢 [processFile] Tipo:', file.type)
  console.log('🟢 [processFile] Tamaño:', file.size, 'bytes')

  // Validar tipo de archivo
  if (!file.type.startsWith('image/')) {
    console.log('🔴 [processFile] ERROR: Tipo de archivo inválido')
    errorMessage.value = 'Por favor, selecciona un archivo de imagen válido'
    return
  }

  // Validar tamaño (10MB)
  if (file.size > 10 * 1024 * 1024) {
    console.log('🔴 [processFile] ERROR: Archivo muy grande')
    errorMessage.value = 'El archivo es demasiado grande. Máximo 10MB'
    return
  }

  console.log('🟢 [processFile] Validaciones pasadas, guardando archivo')
  selectedFile.value = file
  errorMessage.value = null

  // Crear preview
  console.log('🟢 [processFile] Creando preview...')
  const reader = new FileReader()
  reader.onload = e => {
    imagePreview.value = e.target?.result as string
    console.log('🟢 [processFile] Preview creado exitosamente')
  }
  reader.readAsDataURL(file)
}

// Limpiar archivo seleccionado
const clearFile = () => {
  console.log('🟡 [clearFile] Limpiando archivo seleccionado')
  selectedFile.value = null
  imagePreview.value = null
  if (fileInput.value) {
    fileInput.value.value = ''
  }
  console.log('🟡 [clearFile] Archivo limpiado')
}

// Subir archivo y procesar OCR
const handleUpload = async () => {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('🚀 [handleUpload] INICIO - Botón "Subir y procesar" clickeado')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

  if (!selectedFile.value) {
    console.log('🔴 [handleUpload] ERROR: No hay archivo seleccionado')
    return
  }

  console.log('🚀 [handleUpload] Archivo a subir:', {
    nombre: selectedFile.value.name,
    tipo: selectedFile.value.type,
    tamaño: selectedFile.value.size
  })

  uploading.value = true
  errorMessage.value = null
  emit('uploading', true)
  console.log('🚀 [handleUpload] Estado: uploading = true')

  try {
    // Verificar token ANTES de la petición
    const token = localStorage.getItem('auth_token')
    console.log('🔑 [handleUpload] Token en localStorage:', token ? 'EXISTE' : 'NO EXISTE')
    
    if (!token) {
      console.error('🔴 [handleUpload] No hay token de autenticación')
      errorMessage.value = 'No hay sesión activa. Por favor, inicia sesión nuevamente.'
      return
    }
    
    console.log('🔑 [handleUpload] Token (primeros 50 chars):', token.substring(0, 50) + '...')
    
    // Decodificar token para ver si es JWT (opcional, solo para debug)
    try {
      const parts = token.split('.')
      if (parts.length === 3 && parts[1]) {
        const payload = JSON.parse(atob(parts[1]))
        const expDate = new Date(payload.exp * 1000)
        const isExpired = Date.now() > payload.exp * 1000
        console.log('🔑 [handleUpload] Token expira:', expDate.toISOString())
        console.log('🔑 [handleUpload] Token expirado:', isExpired ? '⚠️ SÍ' : '✅ NO')
      }
    } catch {
      console.log('🔑 [handleUpload] Token no es JWT (probablemente opaque token)')
    }

    // Crear FormData
    const uploadData = new FormData()
    // El backend AdonisJS espera el campo 'bill_image' según el validador
    // Crear un nuevo Blob con el tipo MIME correcto para asegurar compatibilidad
    const fileBlob = new Blob([selectedFile.value], { type: selectedFile.value.type })
    uploadData.append('bill_image', fileBlob, selectedFile.value.name)
    console.log('📦 [handleUpload] FormData creado con campo "bill_image" (como Blob)')
    
    // DEBUG: Verificar que el archivo está correctamente en FormData
    const formDataFile = uploadData.get('bill_image')
    console.log('📦 [handleUpload] Verificación FormData.get("bill_image"):', formDataFile)
    if (formDataFile instanceof File) {
      console.log('📦 [handleUpload] ✅ Es un File:', {
        name: formDataFile.name,
        type: formDataFile.type,
        size: formDataFile.size
      })
    }

    // Mostrar contenido del FormData
    console.log('📦 [handleUpload] Contenido de FormData:')
    for (const [key, value] of uploadData.entries()) {
      if (value instanceof File) {
        console.log(`   - ${key}: File(name="${value.name}", type="${value.type}", size=${value.size})`)
      } else {
        console.log(`   - ${key}:`, value)
      }
    }

    console.log('📤 [handleUpload] Enviando petición POST a /api/bills...')
    
    // SOLUCIÓN: Usar fetch nativo en lugar de Axios para FormData
    // Axios tiene un bug conocido donde no maneja correctamente el Content-Type para FormData
    const config = useRuntimeConfig()
    const apiUrl = config.public.apiUrl as string
    
    console.log('📤 [handleUpload] Usando fetch nativo para evitar bug de Axios con FormData')
    console.log('📤 [handleUpload] URL:', `${apiUrl}/api/bills`)
    
    // DEBUG: Mostrar todo el contenido de FormData antes de enviar
    console.log('📤 [handleUpload] FormData entries antes de fetch:')
    for (const pair of uploadData.entries()) {
      const [key, val] = pair
      if (val instanceof File) {
        console.log(`   ${key}: File(${val.name}, ${val.type}, ${val.size} bytes)`)
      } else {
        console.log(`   ${key}: ${val}`)
      }
    }
    
    const fetchResponse = await fetch(`${apiUrl}/api/bills`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`
        // NO establecer Content-Type - fetch lo hará automáticamente para FormData
      },
      body: uploadData
    })
    
    console.log('📥 [handleUpload] Fetch response status:', fetchResponse.status)
    
    if (!fetchResponse.ok) {
      const errorData = await fetchResponse.json()
      console.error('🔴 [handleUpload] Error response:', errorData)
      throw { response: { status: fetchResponse.status, data: errorData } }
    }
    
    const responseData = await fetchResponse.json()
    console.log('📥 [handleUpload] Response data:', responseData)
    console.log('📥 [handleUpload] Response data keys:', Object.keys(responseData))
    
    // El backend ahora solo devuelve: { id, fullTextDetected, imagePath, createdAt, updatedAt }
    const billResponse = responseData.data || responseData
    console.log('📥 [handleUpload] Datos de factura del backend:', billResponse)
    console.log('📥 [handleUpload] fullTextDetected (primeros 500 chars):', billResponse.fullTextDetected?.substring(0, 500))

    if (fetchResponse.status === 201 && billResponse) {
      console.log('✅ [handleUpload] ÉXITO: Factura guardada en backend')
      console.log('[handleUpload] Iniciando extraccion de datos desde fullTextDetected...')
      
      // Usar el composable para extraer datos del texto OCR
      const { extractBillData } = useBillExtractor()
      const extractedData = extractBillData(billResponse.fullTextDetected || '')
      
      console.log('📊 [handleUpload] Datos extraídos:', extractedData)
      console.log('📊 [handleUpload] Confianza de extracción:', extractedData.confidence, '%')
      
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
        updatedAt: billResponse.updatedAt || billResponse.updated_at,
      }
      
      console.log('🔍 [handleUpload] mappedBill final:', JSON.stringify(mappedBill, null, 2))
      
      billData.value = mappedBill

      // Llenar formulario con datos extraídos
      console.log('📝 [handleUpload] Llenando formData con datos extraídos...')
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
        energyCharge: extractedData.energyCharge,
        cleaningService: extractedData.cleaningService,
        publicLighting: extractedData.publicLighting,
        securityFee: extractedData.securityFee,
        kwhUsage: extractedData.kwhUsage,
      }
      
      console.log('✅ [handleUpload] Formulario llenado:', JSON.stringify(formData.value, null, 2))

      emit('uploaded', mappedBill)
    } else {
      console.warn('⚠️ [handleUpload] Respuesta inesperada:', {
        status: fetchResponse.status,
        data: responseData
      })

      errorMessage.value = 'Error al procesar la factura. Por favor, intenta de nuevo.'
    }
  } catch (error: unknown) {
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.error('🔴 [handleUpload] ERROR CAPTURADO')
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.error('🔴 [handleUpload] Error completo:', error)

    const resp = (error as { response?: { status?: number; data?: Record<string, unknown>; headers?: Record<string, string> } })
      ?.response

    if (resp) {
      console.error('🔴 [handleUpload] Response status:', resp.status)
      console.error('🔴 [handleUpload] Response data:', resp.data)
      console.error('🔴 [handleUpload] Response headers:', resp.headers)

      // Si es 401, mostrar mensaje específico (el interceptor manejará el redirect)
      if (resp.status === 401) {
        console.error('🔴 [handleUpload] ERROR 401 - Sesión expirada o token inválido')
        console.error('🔴 [handleUpload] El interceptor de Axios debería redirigir a /login')
        errorMessage.value = 'Sesión expirada. Redirigiendo al login...'
        return
      }

      // Preferir mensaje enviado por el servidor si existe
      const serverMessage =
        (resp.data?.message as string | undefined) || `Error del servidor (${resp.status})`
      errorMessage.value = serverMessage
    } else {
      console.error('🔴 [handleUpload] Error sin respuesta del servidor (network error?)')
      errorMessage.value = 'Error al subir la factura. Por favor, intenta de nuevo.'
    }
  } finally {
    console.log('🏁 [handleUpload] FIN - Limpiando estado')
    uploading.value = false
    emit('uploading', false)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  }
}

// Guardar factura editada
const handleSave = async () => {
  console.log('💾 [handleSave] Iniciando guardado de factura')
  if (!billData.value) {
    console.log('🔴 [handleSave] ERROR: No hay datos de factura')
    return
  }

  saving.value = true
  errorMessage.value = null
  console.log('💾 [handleSave] Datos a guardar:', formData.value)

  try {
    console.log('💾 [handleSave] Enviando PUT a /api/bills/' + billData.value.id)
    const response = await $api.put<Bill>(`/api/bills/${billData.value.id}`, formData.value)

    if (response.data) {
      console.log('✅ [handleSave] Factura guardada:', response.data)
      billData.value = response.data
      emit('saved', response.data)

      // Mostrar mensaje de éxito
      errorMessage.value = null
    }
  } catch (error: unknown) {
    console.error('🔴 [handleSave] Error:', error)
    const message =
      (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
      'Error al guardar la factura. Por favor, intenta de nuevo.'
    errorMessage.value = message
  } finally {
    saving.value = false
    console.log('💾 [handleSave] Proceso finalizado')
  }
}

// Resetear formulario
const handleReset = () => {
  console.log('🔄 [handleReset] Reseteando formulario completo')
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
    energyCharge: undefined,
    cleaningService: undefined,
    publicLighting: undefined,
    securityFee: undefined,
    kwhUsage: undefined,
  }
  errorMessage.value = null
  if (fileInput.value) {
    fileInput.value.value = ''
  }
  console.log('🔄 [handleReset] Formulario reseteado')
}

// Exponer métodos para uso externo
defineExpose({
  reset: handleReset
})
</script>
