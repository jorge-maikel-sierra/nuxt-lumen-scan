<template>
  <div class="result-card">
    <div class="result-header">
      <div class="status" :class="statusClass">{{ label }}</div>
      <div class="score">{{ score }}%</div>
    </div>

    <p class="summary">{{ summary }}</p>

    <div class="answers mt-4">
      <h4 class="text-sm font-semibold mb-2">Resumen de respuestas</h4>
      <ul class="space-y-1 text-sm text-gray-700">
        <li v-for="(val, key) in answers" :key="key">
          • {{ key }}: {{ val === true ? 'Sí' : val === false ? 'No' : '—' }}
        </li>
      </ul>
    </div>

    <div class="mt-6 flex gap-3">
      <template v-if="canClaim">
        <NuxtLink
          v-if="billId !== undefined && billId !== null && billId !== ''"
          :to="`/claims/new?billId=${billId}`"
          class="btn-claim"
        >
          Crear derecho de petición
        </NuxtLink>
        <NuxtLink v-else to="/bills/upload" class="btn-claim">Subir factura</NuxtLink>
      </template>
      <NuxtLink to="/bills" class="btn-back">Volver al listado</NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  score: number
  label: string
  summary: string
  answers: Record<string, boolean | null>
  billId?: number | string | null
  canClaim?: boolean
}>()

const statusClass = computed(() => {
  if (props.score >= 75) return 'status-strong'
  if (props.score >= 50) return 'status-medium'
  return 'status-weak'
})
</script>

<style scoped>
.result-card {
  background: white;
  border-radius: 1rem;
  padding: 1.25rem;
  box-shadow: 0 6px 18px rgba(14, 30, 37, 0.06);
}
.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.status {
  font-weight: 700;
  padding: 0.4rem 0.75rem;
  border-radius: 999px;
}
.status-strong {
  background: #ecfdf5;
  color: #059669;
}
.status-medium {
  background: #fffbeb;
  color: #b45309;
}
.status-weak {
  background: #fff1f2;
  color: #be123c;
}
.score {
  font-size: 1.5rem;
  font-weight: 800;
}
.summary {
  color: #374151;
}
.btn-claim {
  background: linear-gradient(90deg, #06b6d4, #0891b2);
  color: white;
  padding: 0.6rem 1rem;
  border-radius: 0.6rem;
  font-weight: 700;
}
.btn-back {
  background: #f3f4f6;
  color: #111827;
  padding: 0.6rem 1rem;
  border-radius: 0.6rem;
}
</style>
