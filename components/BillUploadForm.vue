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
          :src="imagePreview"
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
              Factura procesada correctamente. Revisa y edita los datos si es necesario.
            </p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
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

        <!-- Fecha -->
        <div>
          <label for="date" class="block text-sm font-medium text-gray-700"> Fecha </label>
          <input
            id="date"
            v-model="formData.date"
            type="date"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <!-- Proveedor -->
        <div>
          <label for="vendor" class="block text-sm font-medium text-gray-700"> Proveedor </label>
          <input
            id="vendor"
            v-model="formData.vendor"
            type="text"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <!-- Subtotal -->
        <div>
          <label for="subtotal" class="block text-sm font-medium text-gray-700"> Subtotal </label>
          <input
            id="subtotal"
            v-model.number="formData.subtotal"
            type="number"
            step="0.01"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <!-- Impuestos -->
        <div>
          <label for="tax" class="block text-sm font-medium text-gray-700"> Impuestos </label>
          <input
            id="tax"
            v-model.number="formData.tax"
            type="number"
            step="0.01"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <!-- Total -->
        <div>
          <label for="total" class="block text-sm font-medium text-gray-700"> Total </label>
          <input
            id="total"
            v-model.number="formData.total"
            type="number"
            step="0.01"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          />
        </div>
      </div>

      <!-- Items de la factura -->
      <div v-if="formData.items && formData.items.length > 0">
        <label class="block text-sm font-medium text-gray-700 mb-2"> Items </label>
        <div class="space-y-2">
          <div
            v-for="(item, index) in formData.items"
            :key="index"
            class="grid grid-cols-1 gap-4 sm:grid-cols-4 p-4 border border-gray-200 rounded-lg"
          >
            <div class="sm:col-span-2">
              <label class="block text-xs font-medium text-gray-500 mb-1"> Descripción </label>
              <input
                v-model="item.description"
                type="text"
                class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              />
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1"> Cantidad </label>
              <input
                v-model.number="item.quantity"
                type="number"
                step="0.01"
                class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              />
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1"> Precio Unitario </label>
              <input
                v-model.number="item.unitPrice"
                type="number"
                step="0.01"
                class="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Botones de acción -->
      <div class="flex justify-end space-x-3">
        <button
          type="button"
          class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
          @click="handleReset"
        >
          Subir otra factura
        </button>
        <button
          type="button"
          :disabled="saving"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          @click="handleSave"
        >
          {{ saving ? 'Guardando...' : 'Guardar factura' }}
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
import { ref, computed, watch } from 'vue'
import type { Bill, BillFormData, BillUploadResponse } from '~/types/bill'

interface Props {
  billId?: string
}

const props = withDefaults(defineProps<Props>(), {
  billId: undefined
})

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
  invoiceNumber: '',
  date: '',
  total: undefined,
  tax: undefined,
  subtotal: undefined,
  vendor: '',
  items: []
})

// Manejar drag & drop
const handleDrop = (event: DragEvent) => {
  isDragging.value = false
  const files = event.dataTransfer?.files
  if (files && files.length > 0) {
    processFile(files[0])
  }
}

// Manejar selección de archivo
const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  const files = target.files
  if (files && files.length > 0) {
    processFile(files[0])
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
  if (!selectedFile.value) return

  uploading.value = true
  errorMessage.value = null
  emit('uploading', true)

  try {
    const formData = new FormData()
    formData.append('file', selectedFile.value)

    const response = await $api.post<BillUploadResponse>('/api/bills', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })

    if (response.status === 201 && response.data.bill) {
      billData.value = response.data.bill

      // Llenar formulario con datos extraídos
      formData.value = {
        invoiceNumber: response.data.bill.invoiceNumber || '',
        date: response.data.bill.date || '',
        total: response.data.bill.total,
        tax: response.data.bill.tax,
        subtotal: response.data.bill.subtotal,
        vendor: response.data.bill.vendor || '',
        items: response.data.bill.items || []
      }

      emit('uploaded', response.data.bill)
    } else {
      // Loguear respuesta inesperada para debug

      console.warn('[BillUploadForm] unexpected response', {
        status: response.status,
        data: response.data
      })

      errorMessage.value = 'Error al procesar la factura. Por favor, intenta de nuevo.'
    }
  } catch (error: unknown) {
    // Log completo para depuración

    console.error('[BillUploadForm] upload error', error)

    const resp = (error as { response?: { status?: number; data?: any } })?.response
    if (resp) {
      console.error('[BillUploadForm] response status/data', resp.status, resp.data)

      // Preferir mensaje enviado por el servidor si existe
      const serverMessage = resp.data?.message || `Error del servidor (${resp.status})`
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
  if (!billData.value) return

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
    invoiceNumber: '',
    date: '',
    total: undefined,
    tax: undefined,
    subtotal: undefined,
    vendor: '',
    items: []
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
