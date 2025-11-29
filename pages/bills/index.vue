<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Mis Facturas</h1>
        <p class="mt-2 text-sm text-gray-600">
          Historial de facturas procesadas
        </p>
      </div>
      <NuxtLink
        to="/bills/upload"
        class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        + Nueva factura
      </NuxtLink>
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
        </div>
      </div>
    </div>

    <!-- Lista vacía -->
    <div v-else-if="bills.length === 0" class="text-center py-12">
      <svg
        class="mx-auto h-12 w-12 text-gray-400"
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
      <h3 class="mt-2 text-sm font-medium text-gray-900">No hay facturas</h3>
      <p class="mt-1 text-sm text-gray-500">Comienza subiendo tu primera factura.</p>
      <div class="mt-6">
        <NuxtLink
          to="/bills/upload"
          class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          + Subir factura
        </NuxtLink>
      </div>
    </div>

    <!-- Lista de facturas -->
    <div v-else class="bg-white shadow overflow-hidden sm:rounded-md">
      <ul role="list" class="divide-y divide-gray-200">
        <li v-for="bill in bills" :key="bill.id">
          <NuxtLink :to="`/bills/${bill.id}`" class="block hover:bg-gray-50">
            <div class="px-4 py-4 sm:px-6">
              <div class="flex items-center justify-between">
                <div class="flex items-center">
                  <div class="flex-shrink-0">
                    <div class="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <svg class="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                  </div>
                  <div class="ml-4">
                    <p class="text-sm font-medium text-blue-600 truncate">
                      {{ bill.invoiceNumber || `Factura #${bill.id}` }}
                    </p>
                    <p class="text-sm text-gray-500">
                      {{ bill.vendor || 'Proveedor no especificado' }}
                    </p>
                  </div>
                </div>
                <div class="flex flex-col items-end">
                  <p class="text-sm font-semibold text-gray-900">
                    {{ formatCurrency(bill.total || bill.totalAmount) }}
                  </p>
                  <p class="text-xs text-gray-500">
                    {{ formatDate(bill.date || bill.issueDate) }}
                  </p>
                </div>
              </div>
            </div>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Bill } from '~/types/bill'

definePageMeta({
  middleware: 'auth'
})

useHead({
  title: 'Mis Facturas - Lumen Scan'
})

const { $api } = useNuxtApp()

const bills = ref<Bill[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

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
    month: 'short',
    day: 'numeric'
  })
}

// Cargar facturas
const fetchBills = async () => {
  loading.value = true
  error.value = null
  
  try {
    const response = await $api.get<Bill[] | { data: Bill[] }>('/api/bills')
    // El backend puede devolver un array directamente o { data: [...] }
    bills.value = Array.isArray(response.data) ? response.data : (response.data.data || [])
  } catch (err: unknown) {
    console.error('Error al cargar facturas:', err)
    const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
    error.value = message || 'Error al cargar las facturas'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchBills()
})
</script>
