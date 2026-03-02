<template>
  <div class="min-h-[60vh] flex items-center justify-center">
    <div class="text-center max-w-md mx-auto p-8">
      <!-- Verificando -->
      <div v-if="loading" class="mb-6">
        <div class="mx-auto w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
          <svg class="animate-spin w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24">
            <circle
              class="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              stroke-width="4"
            />
            <path
              class="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        </div>
        <p class="mt-4 text-gray-600">Verificando tu suscripción...</p>
        <p v-if="retryCount > 0" class="mt-1 text-xs text-gray-400">
          Intento {{ retryCount }}/{{ maxRetries }}...
        </p>
      </div>

      <!-- Premium activado -->
      <div v-else-if="subscriptionStore.isPremium">
        <div
          class="mx-auto w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-6"
        >
          <svg
            class="w-10 h-10 text-green-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-gray-900 mb-2">¡Bienvenido a Premium!</h1>
        <p class="text-gray-600 mb-6">
          Tu suscripción fue activada correctamente. Ya puedes generar documentos legales sin
          límite.
        </p>

        <!-- Detalles del pago desde query params de Mercado Pago -->
        <div
          v-if="paymentId"
          class="mb-4 p-3 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-500"
        >
          <p>
            ID de pago: <span class="font-mono font-medium text-gray-700">{{ paymentId }}</span>
          </p>
          <p v-if="paymentStatus" class="mt-0.5">
            Estado: <span class="font-medium text-green-700">{{ statusLabel }}</span>
          </p>
        </div>

        <!-- Estadísticas del plan desde el backend -->
        <div
          class="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800 space-y-1"
        >
          <p v-if="subscriptionStore.premiumExpiresAt">
            Acceso hasta: <strong>{{ formatDate(subscriptionStore.premiumExpiresAt) }}</strong>
          </p>
          <p>
            PDFs este mes:
            <strong
              >{{ subscriptionStore.monthlyPdfCount }} / {{ subscriptionStore.pdfLimit }}</strong
            >
          </p>
        </div>

        <NuxtLink
          to="/bills/upload"
          class="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          🚀 Comenzar a reclamar
        </NuxtLink>
      </div>

      <!-- Pago recibido pero webhook aún no procesado -->
      <div v-else>
        <div
          class="mx-auto w-20 h-20 rounded-full bg-yellow-100 flex items-center justify-center mb-6"
        >
          <svg
            class="w-10 h-10 text-yellow-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-gray-900 mb-2">Pago recibido</h1>
        <p class="text-gray-600 mb-4">
          Tu pago fue procesado. La activación del plan puede tardar unos segundos mientras
          confirmamos con Mercado Pago.
        </p>

        <div
          v-if="paymentId"
          class="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-left"
        >
          <p class="text-blue-700">
            ID de pago: <span class="font-mono font-medium">{{ paymentId }}</span>
          </p>
          <p v-if="paymentStatus" class="text-blue-600 mt-0.5">
            Estado MP: <span class="font-medium">{{ statusLabel }}</span>
          </p>
          <p v-if="externalReference" class="text-blue-600 mt-0.5">
            Referencia: <span class="font-mono">{{ externalReference }}</span>
          </p>
        </div>

        <p class="text-sm text-gray-500 mb-6">
          Si la activación no aparece en unos minutos, revisa tu correo o contáctanos.
        </p>

        <NuxtLink
          to="/bills/upload"
          class="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          Continuar
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

useHead({
  title: 'Pago exitoso - Lumen Scan'
})

const route = useRoute()
const subscriptionStore = useSubscriptionStore()
const loading = ref(true)
const retryCount = ref(0)
const maxRetries = 6

// Parsear parámetros de retorno de Mercado Pago
const paymentId = computed(
  () => (route.query.payment_id || route.query.collection_id || '') as string
)
const paymentStatus = computed(
  () => (route.query.status || route.query.collection_status || '') as string
)
const externalReference = computed(() => (route.query.external_reference || '') as string)

const statusLabel = computed(() => {
  const labels: Record<string, string> = {
    approved: 'Aprobado ✅',
    pending: 'Pendiente ⏳',
    in_process: 'En proceso ⏳',
    rejected: 'Rechazado ❌',
    refunded: 'Reembolsado',
    cancelled: 'Cancelado',
    charged_back: 'Contracargo'
  }
  return labels[paymentStatus.value] || paymentStatus.value
})

onMounted(async () => {
  // Consultar estado real al backend — NO activar premium manualmente
  await subscriptionStore.refreshSubscription()

  if (subscriptionStore.isPremium) {
    loading.value = false
    return
  }

  // Si el webhook aún no llegó, reintentar con backoff
  const interval = setInterval(async () => {
    retryCount.value++
    await subscriptionStore.refreshSubscription()

    if (subscriptionStore.isPremium || retryCount.value >= maxRetries) {
      loading.value = false
      clearInterval(interval)
    }
  }, 3000)
})

const formatDate = (dateStr: string): string => {
  try {
    return new Date(dateStr).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  } catch {
    return dateStr
  }
}
</script>
