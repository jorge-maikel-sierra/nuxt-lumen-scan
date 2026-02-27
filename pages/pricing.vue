<template>
  <div>
    <!-- Banner de límite alcanzado (cuando llega desde 403) -->
    <div v-if="limitReached" class="mb-6 p-4 bg-amber-50 border border-amber-300 rounded-lg flex items-start gap-3">
      <span class="text-xl">⚠️</span>
      <div>
        <p class="font-semibold text-amber-800">Has alcanzado el límite de tu plan gratuito</p>
        <p class="text-sm text-amber-700 mt-0.5">
          Con el plan FREE solo puedes generar {{ subscriptionStore.limit }} documento por mes. Actualiza a Premium para tener acceso ilimitado.
        </p>
      </div>
    </div>

    <!-- Encabezado -->
    <div class="text-center mb-10">
      <h1 class="text-3xl font-bold text-gray-900">Elige tu plan</h1>
      <p class="mt-3 text-gray-500 text-base">
        Protege tus derechos como consumidor de servicios públicos
      </p>
    </div>

    <!-- Tarjetas de planes -->
    <div class="grid gap-8 sm:grid-cols-2 max-w-3xl mx-auto">

      <!-- Plan FREE -->
      <div
        class="relative flex flex-col bg-white border-2 rounded-2xl p-8 shadow-sm"
        :class="subscriptionStore.isFree ? 'border-blue-500' : 'border-gray-200'"
      >
        <div v-if="subscriptionStore.isFree" class="absolute -top-3 left-1/2 -translate-x-1/2">
          <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-600 text-white">
            Plan actual
          </span>
        </div>

        <div class="mb-6">
          <h2 class="text-xl font-bold text-gray-900">Gratuito</h2>
          <div class="mt-3 flex items-end gap-1">
            <span class="text-4xl font-extrabold text-gray-900">$0</span>
            <span class="text-gray-500 mb-1">/mes</span>
          </div>
        </div>

        <ul class="flex-1 space-y-3 mb-8">
          <li
            v-for="feature in freeFeatures"
            :key="feature.text"
            class="flex items-start gap-2 text-sm"
            :class="feature.included ? 'text-gray-700' : 'text-gray-400'"
          >
            <svg v-if="feature.included" class="w-4 h-4 text-green-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
            </svg>
            <svg v-else class="w-4 h-4 text-gray-300 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/>
            </svg>
            {{ feature.text }}
          </li>
        </ul>

        <!-- Uso actual del plan free -->
        <div v-if="subscriptionStore.isFree" class="mb-4 p-3 bg-gray-50 rounded-lg">
          <div class="flex justify-between text-xs text-gray-600 mb-1">
            <span>Documentos usados</span>
            <span class="font-semibold">{{ subscriptionStore.documentsUsed }}/{{ subscriptionStore.limit }}</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-1.5">
            <div
              class="h-1.5 rounded-full transition-all"
              :class="subscriptionStore.isAtLimit ? 'bg-red-500' : 'bg-blue-500'"
              :style="{ width: `${Math.min((subscriptionStore.documentsUsed / subscriptionStore.limit) * 100, 100)}%` }"
            />
          </div>
        </div>

        <button
          class="w-full py-2.5 rounded-lg border border-gray-300 text-gray-600 text-sm font-medium cursor-default"
          disabled
        >
          Plan actual
        </button>
      </div>

      <!-- Plan PREMIUM -->
      <div class="relative flex flex-col bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-8 shadow-lg text-white">
        <div class="absolute -top-3 left-1/2 -translate-x-1/2">
          <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-400 text-amber-900">
            ✨ Recomendado
          </span>
        </div>

        <div class="mb-6">
          <h2 class="text-xl font-bold">Premium</h2>
          <div class="mt-3 flex items-end gap-1">
            <span class="text-4xl font-extrabold">$29.900</span>
            <span class="text-blue-200 mb-1">/mes COP</span>
          </div>
        </div>

        <ul class="flex-1 space-y-3 mb-8">
          <li v-for="feature in premiumFeatures" :key="feature" class="flex items-start gap-2 text-sm text-blue-50">
            <svg class="w-4 h-4 text-amber-300 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
            </svg>
            {{ feature }}
          </li>
        </ul>

        <!-- Estado si ya es premium -->
        <div v-if="subscriptionStore.isPremium" class="space-y-3">
          <div class="p-3 bg-white/10 rounded-lg text-sm">
            <p class="font-semibold text-white">✅ Suscripción activa</p>
            <p v-if="subscriptionStore.currentPeriodEnd" class="text-blue-200 mt-1 text-xs">
              Renovación: {{ formatDate(subscriptionStore.currentPeriodEnd) }}
            </p>
          </div>
          <button
            class="w-full py-2.5 rounded-lg bg-white/20 text-white text-sm font-medium cursor-default"
            disabled
          >
            ✅ Ya tienes Premium
          </button>
        </div>

        <!-- Botón de upgrade si es free -->
        <button
          v-else
          class="w-full py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-amber-900 text-sm font-bold transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          :disabled="loadingCheckout"
          @click="handleUpgrade"
        >
          <span v-if="loadingCheckout" class="flex items-center justify-center gap-2">
            <svg class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            Redirigiendo...
          </span>
          <span v-else>🚀 Actualizar a Premium</span>
        </button>

        <p v-if="checkoutError" class="mt-3 text-sm text-red-200 text-center">{{ checkoutError }}</p>

        <!-- Logos de pago -->
        <div class="mt-5 flex items-center justify-center gap-2 opacity-70">
          <svg class="h-5" viewBox="0 0 512 204" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="512" height="204" rx="16" fill="white"/>
            <text x="50%" y="60%" dominant-baseline="middle" text-anchor="middle" fill="#009ee3" font-size="60" font-family="Arial" font-weight="bold">Mercado Pago</text>
          </svg>
          <span class="text-xs text-blue-200">Pago seguro con Mercado Pago</span>
        </div>
      </div>
    </div>

    <!-- FAQ rápida -->
    <div class="mt-12 max-w-2xl mx-auto space-y-4">
      <h3 class="text-lg font-semibold text-gray-900 text-center">Preguntas frecuentes</h3>
      <div v-for="faq in faqs" :key="faq.q" class="bg-white rounded-lg border border-gray-200 p-5">
        <p class="font-medium text-gray-900 text-sm">{{ faq.q }}</p>
        <p class="mt-1 text-sm text-gray-500">{{ faq.a }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

useHead({
  title: 'Planes y Precios - Lumen Scan'
})

const route = useRoute()
const subscriptionStore = useSubscriptionStore()

const loadingCheckout = ref(false)
const checkoutError = ref('')
const limitReached = computed(() => route.query.reason === 'limit')

// Cargar estado de suscripción si aún no se ha cargado
onMounted(async () => {
  if (!subscriptionStore.loaded) {
    await subscriptionStore.fetchSubscription()
  }
})

const handleUpgrade = async () => {
  loadingCheckout.value = true
  checkoutError.value = ''
  try {
    await subscriptionStore.startCheckout()
    // startCheckout redirige con window.location.href, no llegará aquí
  } catch {
    checkoutError.value = 'No se pudo iniciar el pago. Inténtalo de nuevo.'
    loadingCheckout.value = false
  }
}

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

const freeFeatures = [
  { text: '1 documento legal por mes', included: true },
  { text: 'Derecho de Petición (Art. 152)', included: true },
  { text: 'Análisis OCR de factura', included: true },
  { text: 'Documentos ilimitados', included: false },
  { text: 'Recurso de Reposición y Apelación', included: false },
  { text: 'Queja ante Superservicios', included: false },
  { text: 'Historial completo de reclamaciones', included: false },
  { text: 'Descarga en PDF ilimitada', included: false }
]

const premiumFeatures = [
  'Documentos legales ilimitados',
  'Todos los tipos: Petición, Reposición, Apelación',
  'Queja ante Superservicios',
  'Historial completo de reclamaciones',
  'Descarga ilimitada en PDF',
  'Análisis OCR avanzado',
  'Soporte prioritario'
]

const faqs = [
  {
    q: '¿Cómo funciona el pago?',
    a: 'El pago es procesado 100% de forma segura por Mercado Pago. Aceptamos tarjetas de crédito, débito y PSE.'
  },
  {
    q: '¿Puedo cancelar cuando quiera?',
    a: 'Sí. Puedes cancelar tu suscripción en cualquier momento y seguirás teniendo acceso Premium hasta el final del período facturado.'
  },
  {
    q: '¿Qué pasa cuando se acaba el mes?',
    a: 'La suscripción se renueva automáticamente cada mes. Si cancelas, el plan vuelve a FREE al finalizar el período.'
  }
]
</script>
