<template>
  <div class="space-y-6">
    <!-- Header con saludo personalizado -->
    <div class="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-6 text-white shadow-lg">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl sm:text-3xl font-bold">
            <ClientOnly>
              ¡Hola, {{ authStore.user?.fullName || 'Usuario' }}! 👋
              <template #fallback>¡Hola, Usuario! 👋</template>
            </ClientOnly>
          </h1>
          <p class="mt-2 text-blue-100">
            Bienvenido a Factura Justa — Tu herramienta para reclamar servicios públicos
          </p>
        </div>
        <NuxtLink
          to="/bills/upload"
          class="hidden sm:flex items-center gap-2 px-4 py-2 bg-white text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-colors shadow-md"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 4v16m8-8H4"
            />
          </svg>
          Nueva Factura
        </NuxtLink>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>

    <template v-else>
      <!-- Alertas de reclamaciones urgentes -->
      <div v-if="urgentClaims.length > 0" class="bg-red-50 border border-red-200 rounded-xl p-4">
        <div class="flex items-start gap-3">
          <svg
            class="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0"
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
            <p class="text-sm font-semibold text-red-800">
              {{ urgentClaims.length }} reclamación{{ urgentClaims.length > 1 ? 'es' : '' }} con
              plazo próximo
            </p>
            <NuxtLink
              to="/claims"
              class="text-sm text-red-600 hover:text-red-800 underline mt-1 inline-block"
            >
              Ver reclamaciones
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Alertas del Radar de Términos Legales -->
      <div
        v-if="radarAlertSummary.critical > 0"
        class="bg-red-50 border border-red-200 rounded-xl p-4 animate-pulse"
      >
        <div class="flex items-start gap-3">
          <span class="text-xl mt-0.5 flex-shrink-0">⏰</span>
          <div>
            <p class="text-sm font-semibold text-red-800">
              ¡{{ radarAlertSummary.critical }} término{{
                radarAlertSummary.critical > 1 ? 's' : ''
              }}
              legal{{ radarAlertSummary.critical > 1 ? 'es' : '' }} vence{{
                radarAlertSummary.critical > 1 ? 'n' : ''
              }}
              hoy o mañana!
            </p>
            <p class="text-xs text-red-600 mt-1">
              No actuar a tiempo puede significar perder tu derecho a reclamar
            </p>
            <NuxtLink
              to="/legal-radar"
              class="text-sm text-red-600 hover:text-red-800 underline mt-1 inline-block"
            >
              Proteger mis derechos →
            </NuxtLink>
          </div>
        </div>
      </div>

      <div
        v-else-if="radarAlertSummary.urgent > 0"
        class="bg-yellow-50 border border-yellow-200 rounded-xl p-4"
      >
        <div class="flex items-start gap-3">
          <span class="text-xl mt-0.5 flex-shrink-0">📅</span>
          <div>
            <p class="text-sm font-semibold text-yellow-800">
              {{ radarAlertSummary.urgent }} término{{
                radarAlertSummary.urgent > 1 ? 's' : ''
              }}
              legal{{ radarAlertSummary.urgent > 1 ? 'es' : '' }} próximo{{
                radarAlertSummary.urgent > 1 ? 's' : ''
              }}
              a vencer
            </p>
            <NuxtLink
              to="/legal-radar"
              class="text-sm text-yellow-600 hover:text-yellow-800 underline mt-1 inline-block"
            >
              Ver Control de Plazos →
            </NuxtLink>
          </div>
        </div>
      </div>

      <!-- Facturas impugnables detectadas -->
      <div
        v-if="impugnableBills.length > 0"
        class="bg-orange-50 border border-orange-200 rounded-xl p-4"
      >
        <div class="flex items-start gap-3">
          <svg
            class="h-5 w-5 text-orange-600 mt-0.5 flex-shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
            />
          </svg>
          <div>
            <p class="text-sm font-semibold text-orange-800">
              {{ impugnableBills.length }} factura{{ impugnableBills.length > 1 ? 's' : '' }} con
              posibles anomalías detectadas
            </p>
            <p class="text-xs text-orange-600 mt-1">
              Se detectaron facturas que podrían ser reclamadas según la Ley 142/94
            </p>
          </div>
        </div>
      </div>

      <!-- Tarjetas de estadísticas principales -->
      <div class="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <!-- Total Facturas -->
        <div
          class="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500">Total Facturas</p>
              <p class="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
                {{ stats.totalBills }}
              </p>
            </div>
            <div class="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
              <svg
                class="h-6 w-6 text-blue-600"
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
            </div>
          </div>
        </div>

        <!-- Total Pagado -->
        <div
          class="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500">Total Facturado</p>
              <p class="text-xl sm:text-2xl font-bold text-green-600 mt-1">
                {{ formatCurrency(stats.totalAmount) }}
              </p>
            </div>
            <div class="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
              <svg
                class="h-6 w-6 text-green-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        <!-- Consumo Total -->
        <div
          class="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500">Consumo Total</p>
              <p class="text-2xl sm:text-3xl font-bold text-yellow-600 mt-1">
                {{ formatNumber(stats.totalKwh) }}
              </p>
              <p class="text-xs text-gray-400">kWh</p>
            </div>
            <div class="h-12 w-12 rounded-full bg-yellow-100 flex items-center justify-center">
              <svg
                class="h-6 w-6 text-yellow-600"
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
          </div>
        </div>

        <!-- Promedio por Factura -->
        <div
          class="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500">Promedio/Factura</p>
              <p class="text-xl sm:text-2xl font-bold text-purple-600 mt-1">
                {{ formatCurrency(stats.averageAmount) }}
              </p>
            </div>
            <div class="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center">
              <svg
                class="h-6 w-6 text-purple-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Sección de contenido principal -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Últimas facturas -->
        <div
          class="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
        >
          <div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 class="text-lg font-semibold text-gray-900">Últimas Facturas</h2>
            <NuxtLink to="/bills" class="text-sm text-blue-600 hover:text-blue-700 font-medium">
              Ver todas →
            </NuxtLink>
          </div>

          <div v-if="recentBills.length === 0" class="p-8 text-center">
            <div
              class="mx-auto w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4"
            >
              <svg
                class="w-8 h-8 text-gray-400"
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
            </div>
            <p class="text-gray-500 mb-4">No tienes facturas aún</p>
            <NuxtLink
              to="/bills/upload"
              class="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Subir primera factura
            </NuxtLink>
          </div>

          <ul v-else class="divide-y divide-gray-100">
            <li v-for="bill in recentBills" :key="bill.id">
              <NuxtLink
                :to="`/bills/${bill.id}`"
                class="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                <div class="flex items-center gap-4 min-w-0">
                  <div
                    class="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0"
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
                  <div class="min-w-0">
                    <p class="text-sm font-medium text-gray-900 truncate">
                      {{ bill.invoiceNumber ? `#${bill.invoiceNumber}` : `Factura #${bill.id}` }}
                    </p>
                    <p class="text-xs text-gray-500 truncate">
                      {{ bill.serviceProvider || 'Sin proveedor' }} •
                      {{ bill.kwhUsage ? `${bill.kwhUsage} kWh` : '' }}
                    </p>
                  </div>
                </div>
                <div class="text-right flex-shrink-0 ml-4">
                  <p class="text-sm font-semibold text-gray-900">
                    {{ formatCurrency(bill.totalAmount) }}
                  </p>
                  <p class="text-xs text-gray-500">
                    {{ formatDate(bill.dueDate || bill.issueDate) }}
                  </p>
                </div>
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Panel lateral -->
        <div class="space-y-6">
          <!-- Proveedores -->
          <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">Proveedores</h2>
            <div v-if="stats.providers.length === 0" class="text-center py-4">
              <p class="text-sm text-gray-500">Sin datos aún</p>
            </div>
            <ul v-else class="space-y-3">
              <li
                v-for="provider in stats.providers"
                :key="provider.name"
                class="flex items-center justify-between"
              >
                <div class="flex items-center gap-3">
                  <div class="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <span class="text-xs font-bold text-blue-600">{{
                      provider.name.charAt(0)
                    }}</span>
                  </div>
                  <span class="text-sm text-gray-700 truncate max-w-[120px]">{{
                    provider.name
                  }}</span>
                </div>
                <span class="text-sm font-medium text-gray-900">{{ provider.count }}</span>
              </li>
            </ul>
          </div>

          <!-- Acciones rápidas -->
          <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">Acciones Rápidas</h2>
            <div class="space-y-3">
              <NuxtLink
                to="/bills/upload"
                class="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors group"
              >
                <div
                  class="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors"
                >
                  <svg
                    class="h-5 w-5 text-blue-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    />
                  </svg>
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900">Escanear Factura</p>
                  <p class="text-xs text-gray-500">Sube una imagen de tu factura</p>
                </div>
              </NuxtLink>

              <NuxtLink
                to="/claims/new"
                class="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-orange-300 hover:bg-orange-50 transition-colors group"
              >
                <div
                  class="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center group-hover:bg-orange-200 transition-colors"
                >
                  <svg
                    class="h-5 w-5 text-orange-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900">Proteger mi derecho</p>
                  <p class="text-xs text-gray-500">Genera un recurso legal</p>
                </div>
              </NuxtLink>

              <NuxtLink
                to="/supply-points"
                class="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-green-300 hover:bg-green-50 transition-colors group"
              >
                <div
                  class="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center group-hover:bg-green-200 transition-colors"
                >
                  <svg
                    class="h-5 w-5 text-green-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900">Mis Suministros</p>
                  <p class="text-xs text-gray-500">Administra tus medidores</p>
                </div>
              </NuxtLink>

              <NuxtLink
                to="/estimation-risk"
                class="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-colors group"
              >
                <div
                  class="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center group-hover:bg-purple-200 transition-colors"
                >
                  <svg
                    class="h-5 w-5 text-purple-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900">Detector de Riesgo</p>
                  <p class="text-xs text-gray-500">¿Pueden estimar tu consumo?</p>
                </div>
              </NuxtLink>

              <NuxtLink
                to="/response-analysis"
                class="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors group"
              >
                <div
                  class="h-10 w-10 rounded-lg bg-indigo-100 flex items-center justify-center group-hover:bg-indigo-200 transition-colors"
                >
                  <svg
                    class="h-5 w-5 text-indigo-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900">Analizar Respuesta</p>
                  <p class="text-xs text-gray-500">Detectar debilidades en la respuesta</p>
                </div>
              </NuxtLink>
            </div>
          </div>

          <!-- Resumen de consumo -->
          <div
            v-if="stats.totalKwh > 0"
            class="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl shadow-sm p-6 text-white"
          >
            <h2 class="text-lg font-semibold mb-2">💡 Tip de Ahorro</h2>
            <p class="text-sm text-yellow-100">
              Tu consumo promedio es de
              <span class="font-bold">{{ formatNumber(stats.averageKwh) }} kWh</span> por factura.
              Revisa tus electrodomésticos de alto consumo para reducir costos.
            </p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { Bill } from '~/types/bill'

// Proteger la ruta con middleware de autenticación
// La ruta raíz redirige al flujo principal de subir factura
definePageMeta({
  middleware: ['auth', function () {
    return navigateTo('/bills/upload', { redirectCode: 302 })
  }]
})

// Meta tags para SEO
useHead({
  title: 'Dashboard - Lumen Scan',
  meta: [
    {
      name: 'description',
      content: 'Panel de control de Lumen Scan'
    }
  ]
})

const { $api } = useNuxtApp()
const authStore = useAuthStore()
const claimsStore = useClaimsStore()
const legalRadarStore = useLegalRadarStore()
const { extractBillData } = useBillExtractor()
const { analyzeBill } = useBillAnalyzer()

const loading = ref(true)
const bills = ref<Bill[]>([])

// Reclamaciones urgentes
const urgentClaims = computed(() => claimsStore.urgentClaims)

// Alertas del radar de términos legales
const radarAlertSummary = computed(() => legalRadarStore.alertSummary)

// Facturas impugnables
const impugnableBills = computed(() => {
  return bills.value.filter(bill => {
    const analysis = analyzeBill(bill)
    return analysis.isImpugnable
  })
})

// Estadísticas calculadas
const stats = computed(() => {
  const totalBills = bills.value.length
  const totalAmount = bills.value.reduce((sum, bill) => sum + (bill.totalAmount || 0), 0)
  const totalKwh = bills.value.reduce((sum, bill) => sum + (bill.kwhUsage || 0), 0)
  const averageAmount = totalBills > 0 ? totalAmount / totalBills : 0
  const averageKwh = totalBills > 0 ? totalKwh / totalBills : 0

  // Agrupar por proveedor
  const providerMap = new Map<string, number>()
  bills.value.forEach(bill => {
    const provider = bill.serviceProvider || 'Sin proveedor'
    providerMap.set(provider, (providerMap.get(provider) || 0) + 1)
  })
  const providers = Array.from(providerMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  return {
    totalBills,
    totalAmount,
    totalKwh,
    averageAmount,
    averageKwh,
    providers
  }
})

// Últimas 5 facturas
const recentBills = computed(() => {
  return [...bills.value]
    .sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime()
      const dateB = new Date(b.createdAt || 0).getTime()
      return dateB - dateA
    })
    .slice(0, 5)
})

// Formatear moneda
const formatCurrency = (amount?: number): string => {
  if (amount === undefined || amount === null) return '$0'
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

// Formatear número
const formatNumber = (num?: number): string => {
  if (num === undefined || num === null) return '0'
  return new Intl.NumberFormat('es-CO').format(Math.round(num))
}

// Formatear fecha
const formatDate = (date?: string): string => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short'
  })
}

// Cargar facturas
const fetchBills = async () => {
  loading.value = true

  try {
    const response = await $api.get<Bill[] | { data: Bill[] }>('/api/bills')
    const rawBills = Array.isArray(response.data) ? response.data : response.data.data || []

    // Extraer datos del OCR para cada factura que lo necesite
    bills.value = rawBills.map((rawBill: Bill) => {
      if (rawBill.fullTextDetected && !rawBill.serviceProvider) {
        const extractedData = extractBillData(rawBill.fullTextDetected)
        return { ...rawBill, ...extractedData }
      }
      return rawBill
    })
  } catch (err) {
    console.error('Error al cargar facturas:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchBills()
  claimsStore.fetchAll()
  legalRadarStore.fetchAll()
})
</script>
