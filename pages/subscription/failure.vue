<template>
  <div class="min-h-[60vh] flex items-center justify-center">
    <div class="text-center max-w-md mx-auto p-8">
      <div class="mx-auto w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mb-6">
        <svg class="w-10 h-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </div>

      <h1 class="text-2xl font-bold text-gray-900 mb-2">El pago no pudo completarse</h1>
      <p class="text-gray-600 mb-4">
        No se realizó ningún cargo a tu cuenta. Puedes intentarlo nuevamente con otro método de
        pago.
      </p>

      <!-- Detalle del error con información de MP -->
      <div class="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 mb-4">
        <p class="font-medium mb-1">{{ rejectionMessage }}</p>
        <p class="text-xs text-red-500 mt-1">{{ rejectionAdvice }}</p>
      </div>

      <!-- Información técnica del pago -->
      <div
        v-if="paymentId"
        class="p-3 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-500 mb-6 text-left"
      >
        <p>
          ID de pago: <span class="font-mono font-medium text-gray-700">{{ paymentId }}</span>
        </p>
        <p v-if="paymentStatus" class="mt-0.5">
          Estado: <span class="font-medium">{{ paymentStatus }}</span>
        </p>
      </div>

      <div class="flex flex-col sm:flex-row gap-3 justify-center">
        <NuxtLink
          to="/pricing"
          class="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          🔄 Intentar de nuevo
        </NuxtLink>
        <NuxtLink
          to="/bills/upload"
          class="inline-flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
        >
          Volver al inicio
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
  title: 'Pago fallido - Lumen Scan'
})

const route = useRoute()

// Parsear parámetros de retorno de Mercado Pago
const paymentId = computed(
  () => (route.query.payment_id || route.query.collection_id || '') as string
)
const paymentStatus = computed(
  () => (route.query.status || route.query.collection_status || '') as string
)

// Mapeo de mensajes amigables basado en las recomendaciones de Mercado Pago
// https://www.mercadopago.com.co/developers/es/docs/checkout-pro/additional-content/response-handling
const rejectionMessage = computed(() => {
  const status = paymentStatus.value
  const messages: Record<string, string> = {
    cc_rejected_bad_filled_card_number: 'El número de tarjeta es incorrecto.',
    cc_rejected_bad_filled_date: 'La fecha de vencimiento de la tarjeta es incorrecta.',
    cc_rejected_bad_filled_other: 'Revisa los datos ingresados de la tarjeta.',
    cc_rejected_bad_filled_security_code: 'El código de seguridad (CVV) es incorrecto.',
    cc_rejected_blacklist: 'No pudimos procesar tu pago. Usa otro medio de pago.',
    cc_rejected_call_for_authorize: 'Debes autorizar el pago con tu banco antes de reintentar.',
    cc_rejected_card_disabled: 'Tu tarjeta no está habilitada. Contacta a tu banco para activarla.',
    cc_rejected_card_error: 'No pudimos procesar el pago con esa tarjeta. Intenta con otra.',
    cc_rejected_duplicated_payment:
      'Ya realizaste un pago por ese monto. Si necesitas pagar de nuevo, usa otra tarjeta.',
    cc_rejected_high_risk: 'Tu pago fue rechazado por seguridad. Intenta con otro medio de pago.',
    cc_rejected_insufficient_amount: 'Tu tarjeta no tiene fondos suficientes.',
    cc_rejected_invalid_installments: 'Tu tarjeta no permite esa cantidad de cuotas.',
    cc_rejected_max_attempts: 'Llegaste al límite de intentos. Intenta con otra tarjeta.',
    rejected: 'Tu pago fue rechazado. Intenta con otro medio de pago.'
  }
  return (
    messages[status] ||
    'Si el problema persiste, verifica que tu tarjeta tenga fondos suficientes o intenta con PSE.'
  )
})

const rejectionAdvice = computed(() => {
  const status = paymentStatus.value
  if (status.includes('bad_filled'))
    return '💡 Revisa cuidadosamente los datos de tu tarjeta e intenta de nuevo.'
  if (status.includes('insufficient_amount'))
    return '💡 Verifica el saldo disponible o usa otro medio de pago.'
  if (status.includes('call_for_authorize'))
    return '💡 Llama a tu banco para autorizar el pago y luego vuelve a intentar.'
  if (status.includes('high_risk') || status.includes('blacklist'))
    return '💡 Te recomendamos intentar con PSE o una tarjeta diferente.'
  if (status.includes('duplicated')) return '💡 Si ya pagaste, tu suscripción se activará en breve.'
  return '💡 Puedes intentar con tarjeta de crédito, débito o PSE.'
})
</script>
