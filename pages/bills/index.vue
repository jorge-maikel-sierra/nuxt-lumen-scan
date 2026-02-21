<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Mis Facturas</h1>
        <p class="mt-2 text-sm text-gray-600">Historial de facturas procesadas</p>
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
    <div v-else class="space-y-3">
      <NuxtLink
        v-for="bill in bills"
        :key="bill.id"
        :to="`/bills/${bill.id}`"
        class="block bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-300 transition-all p-4"
      >
        <!-- Header: Icono + Número + Monto (Mobile friendly) -->
        <div class="flex items-start justify-between gap-3 mb-3">
          <div class="flex items-start gap-3 min-w-0 flex-1">
            <div
              class="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-sm flex-shrink-0 mt-1"
            >
              <svg
                class="h-5 w-5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 flex-wrap">
                <p class="text-sm font-semibold text-gray-900">
                  {{
                    bill.invoiceNumber
                      ? `Factura #${bill.invoiceNumber}`
                      : `Factura #${bill.id}`
                  }}
                </p>
                <span
                  v-if="bill.stratum"
                  class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 flex-shrink-0"
                >
                  {{ bill.stratum }}
                </span>
              </div>
              <p class="text-xs text-gray-600 mt-1 truncate">
                {{ bill.serviceProvider || 'Proveedor no especificado' }}
              </p>
            </div>
          </div>
          <div class="text-right flex-shrink-0">
            <p class="text-base sm:text-lg font-bold text-blue-600">
              {{ formatCurrency(bill.totalAmount) }}
            </p>
          </div>
        </div>

        <!-- Divider -->
        <div class="border-t border-gray-100 my-3"></div>

        <!-- Meta información en grid (Responsivo) -->
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
          <!-- Titular -->
          <div v-if="bill.accountHolder" class="min-w-0">
            <p class="text-gray-400 font-medium mb-0.5">Titular</p>
            <p class="text-gray-700 truncate">{{ bill.accountHolder }}</p>
          </div>

          <!-- Consumo -->
          <div v-if="bill.kwhUsage" class="min-w-0">
            <p class="text-gray-400 font-medium mb-0.5">Consumo</p>
            <p class="text-gray-700">{{ bill.kwhUsage }} kWh</p>
          </div>

          <!-- Período de facturación -->
          <div v-if="bill.billingPeriod" class="min-w-0">
            <p class="text-gray-400 font-medium mb-0.5">Período</p>
            <p class="text-gray-700 truncate">{{ bill.billingPeriod }}</p>
          </div>

          <!-- Fecha de pago -->
          <div v-if="bill.dueDate" class="min-w-0">
            <p class="text-gray-400 font-medium mb-0.5">Pago</p>
            <p class="text-gray-700">{{ formatDate(bill.dueDate) }}</p>
          </div>

          <!-- Fecha de emisión (si no hay fecha de pago) -->
          <div v-else-if="bill.issueDate" class="min-w-0">
            <p class="text-gray-400 font-medium mb-0.5">Emisión</p>
            <p class="text-gray-700">{{ formatDate(bill.issueDate) }}</p>
          </div>
        </div>
      </NuxtLink>

      <!-- Paginación -->
      <div
        v-if="lastPage > 1"
        class="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6 pt-4 border-t border-gray-200"
      >
        <button
          :disabled="currentPage <= 1"
          class="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          @click="fetchBills(currentPage - 1)"
        >
          ← Anterior
        </button>
        <span class="text-sm text-gray-700 font-medium">
          Página <span class="font-semibold">{{ currentPage }}</span> de
          <span class="font-semibold">{{ lastPage }}</span>
        </span>
        <button
          :disabled="currentPage >= lastPage"
          class="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          @click="fetchBills(currentPage + 1)"
        >
          Siguiente →
        </button>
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
  title: 'Mis Facturas - Lumen Scan'
})

const { $api } = useNuxtApp()
const { extractBillData } = useBillExtractor()

const bills = ref<Bill[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const currentPage = ref(1)
const lastPage = ref(1)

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

// Cargar facturas (paginadas)
const fetchBills = async (page = 1) => {
  loading.value = true
  error.value = null

  try {
    // API devuelve formato AdonisJS: { meta: { total, per_page, current_page, last_page, ... }, data: [...] }
    const response = await $api.get('/api/bills', { params: { page, limit: 20 } })
    const responseData = response.data

    // Extraer bills del formato paginado
    const rawBills: Bill[] = Array.isArray(responseData) ? responseData : responseData.data || []

    // Guardar metadata de paginación si existe
    if (responseData.meta) {
      currentPage.value = responseData.meta.currentPage || responseData.meta.current_page || page
      lastPage.value = responseData.meta.lastPage || responseData.meta.last_page || 1
    }

    // Extraer datos del OCR para cada factura que lo necesite
    bills.value = rawBills.map((rawBill: Bill) => {
      if (rawBill.fullTextDetected && !rawBill.serviceProvider) {
        const extractedData = extractBillData(rawBill.fullTextDetected)
        return { ...rawBill, ...extractedData }
      }
      return rawBill
    })
  } catch (err: unknown) {
    console.error('Error al cargar facturas:', err)
    const axiosErr = err as {
      response?: { status?: number; data?: { message?: string; error?: string } }
    }

    if (axiosErr.response?.status === 429) {
      error.value =
        axiosErr.response.data?.message ||
        'Demasiadas solicitudes. Intenta de nuevo en unos momentos.'
    } else {
      error.value = axiosErr.response?.data?.message || 'Error al cargar las facturas'
    }
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchBills()
})
</script>
