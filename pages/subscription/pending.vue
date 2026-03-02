<template>
  <div class="min-h-[60vh] flex items-center justify-center">
    <div class="text-center max-w-md mx-auto p-8">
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

      <h1 class="text-2xl font-bold text-gray-900 mb-2">Pago en revisión</h1>
      <p class="text-gray-600 mb-6">
        Tu pago está siendo procesado por Mercado Pago. Esto puede tardar entre 1 y 48 horas
        hábiles.
      </p>

      <div
        class="p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800 mb-8"
      >
        <p class="font-medium mb-1">¿Qué pasa ahora?</p>
        <ul class="text-left space-y-1 list-disc list-inside">
          <li>Mercado Pago revisará y confirmará el pago</li>
          <li>Recibirás un correo de confirmación</li>
          <li>Tu suscripción Premium se activará automáticamente</li>
        </ul>
      </div>

      <NuxtLink
        to="/bills/upload"
        class="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
      >
        Volver a la app
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

useHead({
  title: 'Pago pendiente - Lumen Scan'
})
</script>
