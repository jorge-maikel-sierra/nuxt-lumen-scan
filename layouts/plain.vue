<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <NuxtPage />
  </div>
</template>

<script setup lang="ts">
// Layout mínimo para pantallas de autenticación
// Nombre del componente para cumplir la regla de eslint de nombres multi-word
defineOptions({ name: 'PlainLayout' })
</script>
