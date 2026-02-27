<template>
  <div class="min-h-[60vh] flex items-center justify-center">
    <div class="text-center max-w-md mx-auto p-8">
      <!-- Verificando -->
      <div v-if="loading" class="mb-6">
        <div class="mx-auto w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
          <svg class="animate-spin w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
        </div>
        <p class="mt-4 text-gray-600">Verificando tu suscripción...</p>
      </div>

      <!-- Premium activado -->
      <div v-else-if="isPremium">
        <div class="mx-auto w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-6">
          <svg class="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-gray-900 mb-2">¡Bienvenido a Premium!</h1>
        <p class="text-gray-600 mb-6">Tu suscripción fue activada correctamente. Ya puedes generar documentos legales ilimitados.</p>

        <div v-if="subscriptionStore.currentPeriodEnd" class="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
          Próxima renovación: <strong>{{ formatDate(subscriptionStore.currentPeriodEnd) }}</strong>
        </div>

        <NuxtLink
          to="/bills/upload"
          class="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          🚀 Comenzar a reclamar
        </NuxtLink>
      </div>

      <!-- Pago recibido pero aún no procesado por webhook -->
      <div v-else>
        <div class="mx-auto w-20 h-20 rounded-full bg-yellow-100 flex items-center justify-center mb-6">
          <svg class="w-10 h-10 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-gray-900 mb-2">Pago recibido</h1>
        <p class="text-gray-600 mb-6">
          Tu pago fue procesado. Si la activación no aparece en unos minutos, revisa tu correo o contáctanos.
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

const subscriptionStore = useSubscriptionStore()
const loading = ref(true)
const isPremium = ref(false)

onMounted(async () => {
  await subscriptionStore.fetchSubscription()
  isPremium.value = subscriptionStore.isPremium
  loading.value = false

  // Reintentar hasta 3 veces si el webhook de MP aún no llegó
  if (!isPremium.value) {
    let attempts = 0
    const interval = setInterval(async () => {
      attempts++
      await subscriptionStore.fetchSubscription()
      if (subscriptionStore.isPremium || attempts >= 3) {
        isPremium.value = subscriptionStore.isPremium
        clearInterval(interval)
      }
    }, 5000)
  }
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
