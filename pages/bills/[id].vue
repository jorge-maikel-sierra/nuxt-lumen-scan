<template>
  <div>
    <!-- Header con navegación -->
    <div class="mb-6">
      <NuxtLink
        to="/bills"
        class="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4"
      >
        <svg class="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
        Volver a facturas
      </NuxtLink>
      <h1 class="text-3xl font-bold text-gray-900">
        {{ bill?.invoiceNumber || `Factura #${billId}` }}
      </h1>
      <p class="mt-2 text-sm text-gray-600">
        Detalles de la factura procesada
      </p>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="rounded-md bg-red-50 p-4">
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
          <p class="text-sm font-medium text-red-800">{{ error }}</p>
          <NuxtLink to="/bills" class="text-sm text-red-600 hover:text-red-500 underline mt-2 inline-block">
            Volver a la lista de facturas
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Contenido de la factura -->
    <div v-else-if="bill" class="space-y-6">
      <!-- Mensaje de éxito si viene de guardar -->
      <div v-if="showSuccess" class="bg-green-50 border border-green-200 rounded-lg p-4">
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
              ¡Factura guardada exitosamente!
            </p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Imagen de la factura -->
        <div class="bg-white rounded-lg shadow p-6">
          <h2 class="text-lg font-medium text-gray-900 mb-4">Imagen de la factura</h2>
          <div v-if="bill.imagePath" class="relative">
            <img
              :src="getImageUrl(bill.imagePath)"
              alt="Imagen de la factura"
              class="w-full h-auto rounded-lg border border-gray-200 max-h-96 object-contain bg-gray-50"
              @error="handleImageError"
            />
          </div>
          <div v-else class="flex items-center justify-center h-48 bg-gray-100 rounded-lg">
            <p class="text-gray-500">No hay imagen disponible</p>
          </div>
        </div>

        <!-- Datos de la factura -->
        <div class="bg-white rounded-lg shadow p-6">
          <h2 class="text-lg font-medium text-gray-900 mb-4">Datos extraídos</h2>
          <dl class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt class="text-sm font-medium text-gray-500">Número de factura</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ bill.invoiceNumber || '-' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Fecha</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ formatDate(bill.issueDate || bill.date) }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Proveedor</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ bill.vendor || '-' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Consumo (kWh)</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ bill.kwhUsage ?? '-' }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Subtotal</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ formatCurrency(bill.subtotal) }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Impuestos</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ formatCurrency(bill.tax) }}</dd>
            </div>
            <div class="sm:col-span-2">
              <dt class="text-sm font-medium text-gray-500">Total</dt>
              <dd class="mt-1 text-2xl font-bold text-blue-600">
                {{ formatCurrency(bill.totalAmount || bill.total) }}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <!-- Información adicional -->
      <div class="bg-white rounded-lg shadow p-6">
        <h2 class="text-lg font-medium text-gray-900 mb-4">Información del registro</h2>
        <dl class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <dt class="text-sm font-medium text-gray-500">ID</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ bill.id }}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Creado</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ formatDateTime(bill.createdAt) }}</dd>
          </div>
          <div>
            <dt class="text-sm font-medium text-gray-500">Actualizado</dt>
            <dd class="mt-1 text-sm text-gray-900">{{ formatDateTime(bill.updatedAt) }}</dd>
          </div>
        </dl>
      </div>

      <!-- Acciones -->
      <div class="flex justify-end space-x-3">
        <NuxtLink
          to="/bills"
          class="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
        >
          Ver todas las facturas
        </NuxtLink>
        <NuxtLink
          to="/bills/upload"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Subir otra factura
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

const route = useRoute()
const { $api } = useNuxtApp()

const billId = computed(() => route.params.id as string)
const bill = ref<Bill | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const showSuccess = ref(false)

useHead({
  title: computed(() => bill.value?.invoiceNumber 
    ? `${bill.value.invoiceNumber} - Lumen Scan` 
    : 'Detalle de Factura - Lumen Scan')
})

// Obtener URL de imagen del backend
const getImageUrl = (imagePath?: string): string => {
  if (!imagePath) return ''
  const config = useRuntimeConfig()
  const apiUrl = config.public.apiUrl as string
  if (imagePath.startsWith('http')) return imagePath
  return `${apiUrl}/${imagePath}`
}

// Manejar error de imagen
const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.style.display = 'none'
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

// Formatear fecha y hora
const formatDateTime = (date?: string): string => {
  if (!date) return '-'
  return new Date(date).toLocaleString('es-CO', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Cargar factura
const fetchBill = async () => {
  loading.value = true
  error.value = null
  
  try {
    const response = await $api.get<Bill | { data: Bill }>(`/api/bills/${billId.value}`)
    // El backend puede devolver el objeto directamente o { data: {...} }
    bill.value = 'data' in response.data && response.data.data ? response.data.data : response.data as Bill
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
</script>
