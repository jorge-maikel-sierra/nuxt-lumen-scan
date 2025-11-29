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
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">
            Factura {{ bill?.invoiceNumber || `#${billId}` }}
          </h1>
          <p class="mt-2 text-sm text-gray-600">
            {{ bill?.serviceProvider || 'Detalles de la factura procesada' }}
          </p>
        </div>
        <!-- Total destacado -->
        <div v-if="bill?.totalAmount" class="text-right">
          <p class="text-sm text-gray-500">Total a Pagar</p>
          <p class="text-3xl font-bold text-blue-600">{{ formatCurrency(bill.totalAmount) }}</p>
        </div>
      </div>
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

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Columna izquierda: Imagen -->
        <div class="lg:col-span-1">
          <div class="bg-white rounded-lg shadow p-6 sticky top-6">
            <h2 class="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <svg class="w-5 h-5 mr-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Imagen de la factura
            </h2>
            <!-- Loading de imagen -->
            <div v-if="imageLoading" class="flex items-center justify-center h-48 bg-gray-100 rounded-lg">
              <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
            <!-- Imagen cargada -->
            <div v-else-if="imageUrl && !imageError" class="relative">
              <img
                :src="imageUrl"
                alt="Imagen de la factura"
                class="w-full h-auto rounded-lg border border-gray-200 object-contain bg-gray-50 cursor-pointer hover:opacity-90 transition-opacity"
                @error="handleImageError"
                @click="openImageModal"
              />
              <p class="text-xs text-gray-400 mt-2 text-center">Click para ampliar</p>
            </div>
            <!-- Error o sin imagen -->
            <div v-else class="flex items-center justify-center h-48 bg-gray-100 rounded-lg">
              <p class="text-gray-500">{{ imageError ? 'Error al cargar la imagen' : 'No hay imagen disponible' }}</p>
            </div>
          </div>
        </div>

        <!-- Columna derecha: Datos -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Empresa de Servicios -->
          <div class="bg-white rounded-lg shadow p-6">
            <h2 class="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <svg class="w-5 h-5 mr-2 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              Empresa de Servicios
            </h2>
            <dl class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <dt class="text-sm font-medium text-gray-500">Proveedor</dt>
                <dd class="mt-1 text-sm text-gray-900 font-semibold">{{ bill.serviceProvider || '-' }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">NIT</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ bill.providerNit || '-' }}</dd>
              </div>
            </dl>
          </div>

          <!-- Datos del Suscriptor -->
          <div class="bg-white rounded-lg shadow p-6">
            <h2 class="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <svg class="w-5 h-5 mr-2 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Datos del Suscriptor
            </h2>
            <dl class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div class="sm:col-span-2 lg:col-span-3">
                <dt class="text-sm font-medium text-gray-500">Titular</dt>
                <dd class="mt-1 text-sm text-gray-900 font-semibold">{{ bill.accountHolder || '-' }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">Estrato / Clasificación</dt>
                <dd class="mt-1 text-sm text-gray-900">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {{ bill.stratum || '-' }}
                  </span>
                </dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">NIU</dt>
                <dd class="mt-1 text-sm text-gray-900 font-mono">{{ bill.niu || '-' }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">NIC</dt>
                <dd class="mt-1 text-sm text-gray-900 font-mono">{{ bill.nic || '-' }}</dd>
              </div>
            </dl>
          </div>

          <!-- Direcciones -->
          <div class="bg-white rounded-lg shadow p-6">
            <h2 class="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <svg class="w-5 h-5 mr-2 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Direcciones
            </h2>
            <dl class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <dt class="text-sm font-medium text-gray-500">Dirección de Suministro</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ bill.serviceAddress || '-' }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">Dirección de Correspondencia</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ bill.mailingAddress || '-' }}</dd>
              </div>
            </dl>
          </div>

          <!-- Fechas e Identificación -->
          <div class="bg-white rounded-lg shadow p-6">
            <h2 class="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <svg class="w-5 h-5 mr-2 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Fechas e Identificación
            </h2>
            <dl class="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <dt class="text-sm font-medium text-gray-500">N° Factura</dt>
                <dd class="mt-1 text-sm text-gray-900 font-mono font-semibold">{{ bill.invoiceNumber || '-' }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">Periodo</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ bill.billingPeriod || '-' }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">Fecha de Emisión</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ formatDate(bill.issueDate) }}</dd>
              </div>
              <div>
                <dt class="text-sm font-medium text-gray-500">Fecha de Pago</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ formatDate(bill.dueDate) }}</dd>
              </div>
              <div class="col-span-2 sm:col-span-4">
                <dt class="text-sm font-medium text-gray-500">Suspensión a partir de</dt>
                <dd class="mt-1 text-sm">
                  <span v-if="bill.suspensionDate" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    {{ formatDate(bill.suspensionDate) }}
                  </span>
                  <span v-else class="text-gray-400">-</span>
                </dd>
              </div>
            </dl>
          </div>

          <!-- Consumo -->
          <div class="bg-white rounded-lg shadow p-6">
            <h2 class="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <svg class="w-5 h-5 mr-2 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Consumo de Energía
            </h2>
            <div class="flex items-center justify-center py-4">
              <div class="text-center">
                <p class="text-4xl font-bold text-yellow-600">{{ bill.kwhUsage ?? '-' }}</p>
                <p class="text-sm text-gray-500 mt-1">kWh consumidos</p>
              </div>
            </div>
          </div>

          <!-- Valores y Cargos -->
          <div class="bg-white rounded-lg shadow p-6">
            <h2 class="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <svg class="w-5 h-5 mr-2 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Detalle de Valores
            </h2>
            <div class="space-y-3">
              <!-- Energía Mes -->
              <div class="flex justify-between items-center py-2 border-b border-gray-100">
                <span class="text-sm text-gray-600">Energía Mes</span>
                <span class="text-sm font-medium text-gray-900">{{ formatCurrency(bill.energyCharge) }}</span>
              </div>
              <!-- Otros Servicios (Aseo) -->
              <div class="flex justify-between items-center py-2 border-b border-gray-100">
                <span class="text-sm text-gray-600">Otros Servicios (Aseo)</span>
                <span class="text-sm font-medium text-gray-900">{{ formatCurrency(bill.cleaningService) }}</span>
              </div>
              <!-- Alumbrado Público -->
              <div class="flex justify-between items-center py-2 border-b border-gray-100">
                <span class="text-sm text-gray-600">Alumbrado Público</span>
                <span class="text-sm font-medium text-gray-900">{{ formatCurrency(bill.publicLighting) }}</span>
              </div>
              <!-- Tasa de Seguridad -->
              <div class="flex justify-between items-center py-2 border-b border-gray-100">
                <span class="text-sm text-gray-600">Tasa de Seguridad</span>
                <span class="text-sm font-medium text-gray-900">{{ formatCurrency(bill.securityFee) }}</span>
              </div>
              <!-- Total -->
              <div class="flex justify-between items-center py-3 mt-2 bg-blue-50 rounded-lg px-4">
                <span class="text-base font-semibold text-gray-900">TOTAL A PAGAR</span>
                <span class="text-xl font-bold text-blue-600">{{ formatCurrency(bill.totalAmount) }}</span>
              </div>
            </div>
          </div>

          <!-- Información del registro -->
          <div class="bg-gray-50 rounded-lg p-6">
            <h2 class="text-sm font-medium text-gray-500 mb-3 flex items-center">
              <svg class="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Información del registro
            </h2>
            <dl class="grid grid-cols-3 gap-4 text-xs">
              <div>
                <dt class="text-gray-400">ID</dt>
                <dd class="text-gray-600 font-mono">{{ bill.id }}</dd>
              </div>
              <div>
                <dt class="text-gray-400">Creado</dt>
                <dd class="text-gray-600">{{ formatDateTime(bill.createdAt) }}</dd>
              </div>
              <div>
                <dt class="text-gray-400">Actualizado</dt>
                <dd class="text-gray-600">{{ formatDateTime(bill.updatedAt) }}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <!-- Acciones -->
      <div class="flex justify-end space-x-3 pt-4">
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

    <!-- Modal de imagen ampliada -->
    <div
      v-if="showImageModal && imageUrl"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75"
      @click="closeImageModal"
    >
      <div class="relative max-w-4xl max-h-[90vh] p-4">
        <button
          class="absolute top-2 right-2 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100 z-10"
          @click="closeImageModal"
        >
          <svg class="w-6 h-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <img
          :src="imageUrl"
          alt="Imagen de la factura ampliada"
          class="max-w-full max-h-[85vh] object-contain rounded-lg"
          @click.stop
        />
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
const { extractBillData } = useBillExtractor()

const billId = computed(() => route.params.id as string)
const bill = ref<Bill | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const showSuccess = ref(false)
const showImageModal = ref(false)
const imageUrl = ref<string | null>(null)
const imageLoading = ref(false)
const imageError = ref(false)

useHead({
  title: computed(() => bill.value?.invoiceNumber 
    ? `${bill.value.invoiceNumber} - Lumen Scan` 
    : 'Detalle de Factura - Lumen Scan')
})

// Cargar imagen de la factura usando el endpoint autenticado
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
    
    // Crear URL del blob para mostrar la imagen
    const blob = response.data as Blob
    imageUrl.value = URL.createObjectURL(blob)
  } catch (err) {
    console.error('Error al cargar imagen:', err)
    imageError.value = true
  } finally {
    imageLoading.value = false
  }
}

// Manejar error de imagen
const handleImageError = () => {
  imageError.value = true
}

// Modal de imagen
const openImageModal = () => {
  showImageModal.value = true
}

const closeImageModal = () => {
  showImageModal.value = false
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
    const rawBill = 'data' in response.data && response.data.data ? response.data.data : response.data as Bill
    
    // Si la factura tiene fullTextDetected pero no tiene campos extraídos,
    // extraer los datos del texto OCR
    if (rawBill.fullTextDetected && !rawBill.serviceProvider) {
      const extractedData = extractBillData(rawBill.fullTextDetected)
      bill.value = {
        ...rawBill,
        ...extractedData,
      }
    } else {
      bill.value = rawBill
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
