<template>
  <div>
    <!-- Banner: verificando pago (polling activo) -->
    <div
      v-if="verifyingPayment"
      class="mb-6 p-5 bg-blue-50 border border-blue-200 rounded-xl flex items-center gap-4 animate-pulse"
    >
      <svg class="animate-spin w-6 h-6 text-blue-600 shrink-0" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
        />
      </svg>
      <div>
        <p class="font-semibold text-blue-900">Verificando tu pago…</p>
        <p class="text-sm text-blue-700 mt-0.5">
          Estamos confirmando tu pago con Mercado Pago. Esto puede tardar unos segundos.
        </p>
      </div>
    </div>

    <!-- Banner: pago confirmado / suscripción activada -->
    <div
      v-if="paymentConfirmed"
      class="mb-6 p-5 bg-green-50 border border-green-300 rounded-xl flex items-start gap-4"
    >
      <span class="text-2xl shrink-0">🎉</span>
      <div class="flex-1">
        <p class="font-semibold text-green-900">¡Suscripción Premium activada!</p>
        <p class="text-sm text-green-700 mt-1">
          Tu pago fue confirmado. Ya tienes acceso ilimitado a todos los documentos legales.
        </p>
        <NuxtLink
          to="/bills/upload"
          class="mt-3 inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          🛡️ Generar mi reclamación
        </NuxtLink>
      </div>
    </div>

    <!-- Banner: pago pendiente (timeout de polling) -->
    <div
      v-if="paymentPending"
      class="mb-6 p-5 bg-yellow-50 border border-yellow-300 rounded-xl flex items-start gap-4"
    >
      <span class="text-2xl shrink-0">⏳</span>
      <div class="flex-1">
        <p class="font-semibold text-yellow-900">Pago recibido — activación en proceso</p>
        <p class="text-sm text-yellow-700 mt-1">
          Tu pago fue registrado pero la activación puede tardar unos minutos. Recarga esta página
          en un momento o revisa tu correo para la confirmación.
        </p>
        <button
          class="mt-3 inline-flex items-center px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-white text-sm font-semibold rounded-lg transition-colors"
          @click="retryVerification"
        >
          🔄 Verificar de nuevo
        </button>
      </div>
    </div>

    <!-- Banner: pago fallido -->
    <div
      v-if="paymentFailed"
      class="mb-6 p-5 bg-red-50 border border-red-300 rounded-xl flex items-start gap-4"
    >
      <span class="text-2xl shrink-0">❌</span>
      <div class="flex-1">
        <p class="font-semibold text-red-900">El pago no fue completado</p>
        <p class="text-sm text-red-700 mt-1">
          Hubo un problema con tu pago. Puedes intentar nuevamente.
        </p>
      </div>
    </div>

    <!-- Banner de límite alcanzado (cuando llega desde 403) -->
    <div
      v-if="limitReached && !paymentConfirmed"
      class="mb-6 p-4 bg-amber-50 border border-amber-300 rounded-lg flex items-start gap-3"
    >
      <span class="text-xl">⚠️</span>
      <div>
        <p class="font-semibold text-amber-800">Has alcanzado el límite de tu plan gratuito</p>
        <p class="text-sm text-amber-700 mt-0.5">
          Con el plan FREE la suscripción es mensual y se renovará automáticamente cada mes. En el
          plan FREE puedes generar como máximo 5 PDFs por mes. Actualiza a Premium para tener acceso
          ilimitado.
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
          <span
            class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-600 text-white"
          >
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
            <svg
              v-if="feature.included"
              class="w-4 h-4 text-green-500 shrink-0 mt-0.5"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fill-rule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clip-rule="evenodd"
              />
            </svg>
            <svg
              v-else
              class="w-4 h-4 text-gray-300 shrink-0 mt-0.5"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fill-rule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clip-rule="evenodd"
              />
            </svg>
            {{ feature.text }}
          </li>
        </ul>

        <!-- Uso actual del plan free -->
        <div v-if="subscriptionStore.isFree" class="mb-4 p-3 bg-gray-50 rounded-lg">
          <div class="flex justify-between text-xs text-gray-600 mb-1">
            <span>Documentos usados</span>
            <span class="font-semibold"
              >{{ subscriptionStore.documentsUsed }}/{{ subscriptionStore.limit }}</span
            >
          </div>
          <div class="w-full bg-gray-200 rounded-full h-1.5">
            <div
              class="h-1.5 rounded-full transition-all"
              :class="subscriptionStore.isAtLimit ? 'bg-red-500' : 'bg-blue-500'"
              :style="{
                width: `${Math.min((subscriptionStore.documentsUsed / subscriptionStore.limit) * 100, 100)}%`
              }"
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
      <div
        class="relative flex flex-col bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-8 shadow-lg text-white"
      >
        <div class="absolute -top-3 left-1/2 -translate-x-1/2">
          <span
            class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-400 text-amber-900"
          >
            ✨ Recomendado
          </span>
        </div>

        <div class="mb-6">
          <h2 class="text-xl font-bold">Premium</h2>
          <div class="mt-3 flex items-end gap-1">
            <span class="text-4xl font-extrabold">$9.990</span>
            <span class="text-blue-200 mb-1">/mes COP</span>
          </div>
        </div>

        <ul class="flex-1 space-y-3 mb-8">
          <li
            v-for="feature in premiumFeatures"
            :key="feature"
            class="flex items-start gap-2 text-sm text-blue-50"
          >
            <svg
              class="w-4 h-4 text-amber-300 shrink-0 mt-0.5"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fill-rule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clip-rule="evenodd"
              />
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
            Redirigiendo...
          </span>
          <span v-else>🚀 Actualizar a Premium</span>
        </button>

        <p v-if="checkoutError" class="mt-3 text-sm text-red-200 text-center">
          {{ checkoutError }}
        </p>

        <!-- Logos de pago — Logo oficial de Mercado Pago -->
        <div class="mt-5 flex items-center justify-center gap-2 opacity-80">
          <img
            src="https://http2.mlstatic.com/frontend-assets/mp-web-navigation/badge/blue@2x.png"
            alt="Mercado Pago - Medios de pago"
            class="h-8"
            loading="lazy"
          />
        </div>
        <p class="mt-2 text-center text-xs text-blue-200 opacity-70">
          Pago 100% seguro con Mercado Pago
        </p>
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
const router = useRouter()
const subscriptionStore = useSubscriptionStore()

const loadingCheckout = ref(false)
const checkoutError = ref('')
const limitReached = computed(() => route.query.reason === 'limit')

// --- Estados de verificación post-pago ---
const verifyingPayment = ref(false)
const paymentConfirmed = ref(false)
const paymentPending = ref(false)
const paymentFailed = ref(false)

/**
 * Detecta si el usuario viene de regreso del checkout de Mercado Pago.
 * MP redirige con query params como: ?status=approved&payment_id=123&collection_id=123
 */
const isReturningFromCheckout = computed(() => {
  return !!(
    route.query.status ||
    route.query.payment_id ||
    route.query.collection_id ||
    route.query.preference_id
  )
})

/**
 * Polling: refresca el estado de suscripción cada `intervalMs` hasta que
 * se detecte Premium o se agoten los intentos.
 * Retorna true si se activó Premium, false si expiró el polling.
 */
async function pollSubscription(maxAttempts = 8, intervalMs = 4000): Promise<boolean> {
  // Primer intento inmediato
  await subscriptionStore.fetchSubscription()
  if (subscriptionStore.isPremium) return true

  let attempts = 0
  while (attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, intervalMs))
    await subscriptionStore.fetchSubscription()
    if (subscriptionStore.isPremium) return true
    attempts++
  }
  return false
}

/**
 * Verifica el estado del pago al regresar del checkout.
 * Maneja 3 escenarios: approved (polling para confirmar), failure, pending/otros.
 */
async function verifyPaymentReturn() {
  const mpStatus = (route.query.status as string) || ''

  // Si MP ya indica failure, mostrar error directo
  if (mpStatus === 'rejected' || mpStatus === 'failure') {
    paymentFailed.value = true
    cleanQueryParams()
    return
  }

  // Para approved, pending, in_process, o cualquier otro: hacer polling
  verifyingPayment.value = true

  try {
    const activated = await pollSubscription()

    if (activated) {
      paymentConfirmed.value = true
    } else if (mpStatus === 'approved') {
      // MP dijo approved pero el backend aún no procesó el webhook
      paymentPending.value = true
    } else {
      // Status pending/in_process o desconocido
      paymentPending.value = true
    }
  } catch (err) {
    console.error('Error verificando pago:', err)
    paymentPending.value = true
  } finally {
    verifyingPayment.value = false
    cleanQueryParams()
  }
}

/**
 * Permite al usuario reintentar la verificación manualmente
 */
async function retryVerification() {
  paymentPending.value = false
  paymentFailed.value = false
  verifyingPayment.value = true

  try {
    const activated = await pollSubscription(4, 3000)
    if (activated) {
      paymentConfirmed.value = true
    } else {
      paymentPending.value = true
    }
  } catch {
    paymentPending.value = true
  } finally {
    verifyingPayment.value = false
  }
}

/**
 * Limpia los query params de Mercado Pago de la URL sin recargar la página
 */
function cleanQueryParams() {
  const {
    status,
    payment_id,
    collection_id,
    preference_id,
    collection_status,
    merchant_order_id,
    ...rest
  } = route.query
  // Si hay otros params (como reason=limit), conservarlos
  router.replace({ query: Object.keys(rest).length > 0 ? rest : undefined })
}

// Cargar estado de suscripción y verificar retorno de checkout
onMounted(async () => {
  if (!subscriptionStore.loaded) {
    await subscriptionStore.fetchSubscription()
  }

  // Si el usuario viene del checkout de MP, iniciar verificación
  if (isReturningFromCheckout.value) {
    await verifyPaymentReturn()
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
