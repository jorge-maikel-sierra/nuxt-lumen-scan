<template>
  <div class="diagnosis space-y-6">
    <h2 class="text-lg font-semibold text-gray-900">Paso 1 — Diagnóstico</h2>

    <p class="text-sm text-gray-600">
      Selecciona las afirmaciones que describen tu situación actual.
    </p>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <label
        v-for="(opt, key) in options"
        :key="key"
        class="select-card p-4 rounded-xl border bg-white cursor-pointer transition-all"
        :class="{ 'shadow-lg transform -translate-y-1 ring-2 ring-blue-500': selected[key] }"
        @click.prevent="toggle(key)"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="font-semibold text-sm">{{ opt.label }}</p>
            <p v-if="opt.hint" class="text-xs text-gray-500 mt-1">{{ opt.hint }}</p>
          </div>
          <div
            class="w-8 h-8 flex items-center justify-center rounded-full"
            :class="selected[key] ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'"
          >
            <span v-if="selected[key]">✓</span>
            <span v-else>+</span>
          </div>
        </div>
      </label>
    </div>

    <div class="flex justify-end">
      <button
        class="px-4 py-2 rounded-md font-semibold bg-blue-600 text-white disabled:opacity-60"
        :disabled="!hasAny"
        @click="emitContinue"
      >
        Continuar
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'

const props = defineProps<{
  initial?: Record<string, boolean>
}>()

const emit = defineEmits<{
  (e: 'continue', payload: Record<string, boolean>): void
}>()

const options: Record<string, { label: string; hint?: string }> = {
  isWithinDeadline: { label: 'Estoy dentro del plazo para recurrir' },
  hasResponse: { label: 'La empresa ya respondió mi reclamación' },
  hasPaidArt155: { label: 'Ya pagué lo no reclamado (Art. 155)' },
  hasPaid: { label: 'Ya pagué la factura completa' },
  hasEvidence: { label: 'Tengo evidencia documental' }
}

const selected = reactive<Record<string, boolean>>(
  Object.fromEntries(Object.keys(options).map(k => [k, !!props.initial?.[k]])) as Record<
    string,
    boolean
  >
)

const hasAny = computed(() => Object.values(selected).some(v => v))

const toggle = (k: string) => {
  selected[k] = !selected[k]
}

// Expose for template
const emitContinue = () => emit('continue', { ...selected })
</script>

<style scoped>
.select-card {
  border: 1px solid #eef2f7;
}
.select-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(14, 30, 37, 0.06);
}
</style>
