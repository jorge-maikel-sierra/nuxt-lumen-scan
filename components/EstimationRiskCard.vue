<template>
  <div class="card">
    <div class="card-header">
      <div class="badge">{{ index + 1 }}/{{ total }}</div>
      <div class="icon" aria-hidden>📜</div>
    </div>

    <h3 class="question">{{ question.question }}</h3>
    <p class="help">{{ question.helpText }}</p>
    <p class="legal">📜 {{ question.legalBasis }}</p>

    <div class="actions">
      <button
        class="opt btn-yes"
        :class="{ selected: localAnswer === true }"
        type="button"
        @click="select(true)"
      >
        Sí
      </button>
      <button
        class="opt btn-no"
        :class="{ selected: localAnswer === false }"
        type="button"
        @click="select(false)"
      >
        No
      </button>
    </div>

    <button v-if="localAnswer !== null" class="clear" type="button" @click="clear">Limpiar</button>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

interface Question {
  id: string
  question: string
  helpText?: string
  legalBasis?: string
}

const props = defineProps<{
  question: Question
  index: number
  total: number
  answer: boolean | null
}>()

const emit = defineEmits<{
  (e: 'answered', value: boolean): void
  (e: 'cleared'): void
}>()

const localAnswer = ref<boolean | null>(props.answer ?? null)

watch(
  () => props.answer,
  v => {
    localAnswer.value = v ?? null
  }
)

const select = (val: boolean) => {
  localAnswer.value = val
  // small delay to allow scale animation to be perceived before emitting
  setTimeout(() => emit('answered', val), 120)
}

const clear = () => {
  localAnswer.value = null
  emit('cleared')
}
</script>

<style scoped>
.card {
  background: white;
  border-radius: 1rem;
  padding: 1.25rem;
  box-shadow: 0 6px 18px rgba(14, 30, 37, 0.06);
  max-width: 780px;
  margin: 0 auto;
}
.card-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}
.badge {
  background: #f1f5f9;
  padding: 0.35rem 0.6rem;
  border-radius: 999px;
  font-weight: 600;
  font-size: 0.9rem;
}
.icon {
  font-size: 1.25rem;
}
.question {
  font-size: 1.125rem;
  font-weight: 700;
  margin: 0.5rem 0;
}
.help {
  color: #6b7280;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}
.legal {
  color: #0ea5a1;
  font-size: 0.82rem;
  margin-bottom: 0.75rem;
}
.actions {
  display: flex;
  gap: 0.75rem;
}
.opt {
  flex: 1;
  padding: 0.75rem 1rem;
  border-radius: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transform-origin: center;
  transition:
    transform 120ms ease,
    background-color 200ms ease,
    box-shadow 200ms ease;
  border: 1px solid #e6e9ee;
  background: #fff;
}
.opt.selected {
  transform: scale(0.98);
  box-shadow: 0 6px 16px rgba(14, 30, 37, 0.08);
}
.btn-yes.selected {
  background: linear-gradient(90deg, #06b6d4, #0891b2);
  color: white;
  border-color: transparent;
}
.btn-no.selected {
  background: linear-gradient(90deg, #f97316, #fb923c);
  color: white;
  border-color: transparent;
}
.clear {
  margin-top: 0.75rem;
  background: transparent;
  color: #6b7280;
  border: none;
  cursor: pointer;
  font-size: 0.85rem;
}
</style>
