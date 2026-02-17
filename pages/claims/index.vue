<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Mis Reclamaciones</h1>
        <p class="mt-2 text-sm text-gray-600">Gestiona tus reclamaciones y documentos legales</p>
      </div>
      <NuxtLink
        to="/claims/new"
        class="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
      >
        + Nueva reclamación
      </NuxtLink>
    </div>

    <!-- Alertas urgentes -->
    <div v-if="store.urgentClaims.length > 0" class="mb-6">
      <div class="bg-red-50 border border-red-200 rounded-lg p-4">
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
              {{ store.urgentClaims.length }} reclamación{{
                store.urgentClaims.length > 1 ? 'es' : ''
              }}
              con plazo próximo a vencer
            </p>
            <ul class="mt-1 space-y-1">
              <li v-for="claim in store.urgentClaims" :key="claim.id" class="text-sm text-red-700">
                • {{ getDocTypeLabel(claim.claimType) }} — Vence:
                {{ formatDate(claim.deadlineDate) }}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="store.loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
    </div>

    <!-- Error -->
    <div v-else-if="store.error" class="rounded-md bg-red-50 p-4">
      <p class="text-sm font-medium text-red-800">{{ store.error }}</p>
    </div>

    <!-- Lista vacía -->
    <div v-else-if="store.claims.length === 0" class="text-center py-12">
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
      <h3 class="mt-2 text-sm font-medium text-gray-900">No hay reclamaciones</h3>
      <p class="mt-1 text-sm text-gray-500">
        Crea una reclamación desde una factura impugnable para comenzar.
      </p>
      <div class="mt-6">
        <NuxtLink
          to="/bills"
          class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          Ver mis facturas
        </NuxtLink>
      </div>
    </div>

    <!-- Lista de reclamaciones -->
    <div v-else class="space-y-4">
      <div
        v-for="claim in store.claims"
        :key="claim.id"
        class="bg-white shadow rounded-lg overflow-hidden hover:shadow-md transition-shadow"
      >
        <NuxtLink :to="`/claims/${claim.id}`" class="block p-6">
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <div class="flex items-center gap-2 mb-1">
                <p class="text-sm font-semibold text-gray-900">
                  {{ getDocTypeLabel(claim.claimType) }}
                </p>
                <span
                  class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                  :class="getStatusColor(claim.status)"
                >
                  {{ getStatusLabel(claim.status) }}
                </span>
              </div>
              <p v-if="claim.argumentText" class="text-sm text-gray-600">
                {{ claim.argumentText }}
              </p>
              <div class="flex items-center gap-4 mt-2 text-xs text-gray-500">
                <span v-if="claim.filedDate"> Radicado: {{ formatDate(claim.filedDate) }} </span>
                <span v-if="claim.createdAt"> Creado: {{ formatDate(claim.createdAt) }} </span>
              </div>
            </div>
            <div class="text-right ml-4">
              <p v-if="claim.bill?.disputableAmount" class="text-lg font-bold text-orange-600">
                {{ formatCurrency(claim.bill.disputableAmount) }}
              </p>
              <p
                v-if="claim.deadlineDate"
                class="text-xs mt-1"
                :class="getDeadlineColor(claim.deadlineDate)"
              >
                Vence: {{ formatDate(claim.deadlineDate) }}
              </p>
            </div>
          </div>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ClaimDocumentType, ClaimStatus } from '~/types/claim'
import { CLAIM_DOCUMENT_TYPE_LABELS, CLAIM_STATUS_LABELS, CLAIM_STATUS_COLORS } from '~/types/claim'

definePageMeta({
  middleware: 'auth'
})

useHead({
  title: 'Mis Reclamaciones - Lumen Scan'
})

const store = useClaimsStore()
const { formatCurrency } = useCurrencyFormat()

const getDocTypeLabel = (type: ClaimDocumentType): string =>
  CLAIM_DOCUMENT_TYPE_LABELS[type] || type
const getStatusLabel = (status: ClaimStatus): string => CLAIM_STATUS_LABELS[status] || status

const getStatusColor = (status: ClaimStatus): string => {
  const colors = CLAIM_STATUS_COLORS[status]
  return colors ? `${colors.bg} ${colors.text}` : 'bg-gray-100 text-gray-700'
}

const getDeadlineColor = (deadlineStr?: string): string => {
  if (!deadlineStr) return 'text-gray-500'
  const deadline = new Date(deadlineStr)
  const now = new Date()
  const diffDays = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  if (diffDays < 0) return 'text-red-600 font-semibold'
  if (diffDays <= 3) return 'text-orange-600 font-semibold'
  return 'text-gray-500'
}

const formatDate = (date?: string): string => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

onMounted(() => {
  store.fetchAll()
})
</script>
