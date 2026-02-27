<template>
  <div class="min-h-[60vh] flex items-center justify-center">
    <div class="text-center max-w-md mx-auto p-8">
      <div class="mx-auto w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mb-6">
        <svg class="w-10 h-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
        </svg>
      </div>

      <h1 class="text-2xl font-bold text-gray-900 mb-2">El pago no pudo completarse</h1>
      <p class="text-gray-600 mb-6">
        No se realizó ningún cargo a tu cuenta. Puedes intentarlo nuevamente con otro método de pago.
      </p>

      <div class="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 mb-8">
        Si el problema persiste, verifica que tu tarjeta tenga fondos suficientes o intenta con PSE.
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
</script>
