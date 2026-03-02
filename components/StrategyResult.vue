<template>
  <div class="result-card bg-white rounded-xl p-6 shadow-lg">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-bold">Recomendación</h2>
        <p class="text-sm text-gray-600 mt-1">Resumen de la mejor estrategia para tu caso</p>
      </div>
      <div class="text-center">
        <div class="text-3xl font-extrabold">{{ label }}</div>
        <div class="text-xs text-gray-500">
          Riesgo: <span :class="riskClass">{{ risk }}</span>
        </div>
      </div>
    </div>

    <transition name="result-anim">
      <div v-if="explanation" class="mt-6 text-sm text-gray-700">
        <p class="mb-3">{{ explanation }}</p>

        <div class="flex gap-3 mt-4">
          <NuxtLink
            v-if="canClaim && billId"
            :to="`/claims/new?billId=${billId}`"
            class="btn-claim bg-blue-600 text-white px-4 py-2 rounded-md font-semibold"
            >Crear derecho de petición</NuxtLink
          >
          <NuxtLink
            v-else
            to="/bills/upload"
            class="btn-claim bg-blue-600 text-white px-4 py-2 rounded-md font-semibold"
            >Subir factura</NuxtLink
          >
          <NuxtLink to="/bills" class="btn-back px-4 py-2 rounded-md border"
            >Volver al listado</NuxtLink
          >
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  label: string
  risk: string
  explanation: string
  canClaim?: boolean
  billId?: string | number | null
}>()

const riskClass = computed(() => {
  if (props.risk === 'bajo') return 'text-green-600'
  if (props.risk === 'medio') return 'text-yellow-600'
  return 'text-red-600'
})
</script>

<style scoped>
.result-card {
  border: 1px solid #eef2f7;
}
.result-anim-enter-active,
.result-anim-leave-active {
  transition: all 340ms cubic-bezier(0.2, 0.9, 0.2, 1);
}
.result-anim-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.result-anim-enter-to {
  opacity: 1;
  transform: translateY(0);
}
</style>
