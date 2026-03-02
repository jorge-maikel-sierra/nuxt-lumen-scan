<template>
  <div
    class="strategy-card bg-white rounded-xl p-4 border transition-all cursor-pointer overflow-hidden"
    :class="{ 'shadow-lg transform -translate-y-1 ring-2 ring-blue-500': expanded }"
  >
    <div class="flex items-center justify-between" @click="toggle">
      <div class="flex-1">
        <div class="flex items-center gap-3">
          <div :class="badgeClass" class="px-2 py-1 rounded-full text-xs font-semibold">
            {{ badge }}
          </div>
          <h3 class="font-semibold text-gray-900">{{ title }}</h3>
        </div>
        <p class="text-sm text-gray-600 mt-1">{{ short }}</p>
      </div>
      <div class="ml-4">
        <svg
          class="w-5 h-5 text-gray-400 transition-transform"
          :class="{ 'rotate-180': expanded }"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </div>
    </div>

    <transition name="accordion">
      <div v-if="expanded" class="mt-4 text-sm text-gray-700 space-y-3">
        <p>{{ detail }}</p>
        <div v-if="risk" class="flex items-center gap-3">
          <div :class="riskBarClass" class="h-2 rounded-full flex-1"></div>
          <div class="text-xs font-semibold">{{ risk }}</div>
        </div>
        <div v-if="steps && steps.length" class="space-y-2">
          <div v-for="s in steps" :key="s.order" class="p-3 bg-gray-50 rounded-lg">
            <div class="text-sm font-medium">{{ s.order }}. {{ s.title }}</div>
            <div class="text-xs text-gray-600">{{ s.description }}</div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

type Props = {
  title: string
  badge: string
  short: string
  detail: string
  risk?: 'bajo' | 'medio' | 'alto' | 'critico' | string
  steps?: Array<{ order: number; title: string; description: string }>
}

const props = defineProps<Props>()

const expanded = ref(false)

const toggle = () => {
  expanded.value = !expanded.value
}

const badgeClass = computed(() => 'bg-gray-100 text-gray-700')

const riskBarClass = computed(() => {
  const r = props.risk || ''
  if (r === 'bajo') return 'bg-green-400'
  if (r === 'medio') return 'bg-yellow-400'
  if (r === 'alto' || r === 'critico') return 'bg-red-400'
  return 'bg-gray-200'
})
</script>

<style scoped>
.strategy-card {
  border: 1px solid #eef2f7;
}
.strategy-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 28px rgba(14, 30, 37, 0.06);
}
.accordion-enter-active,
.accordion-leave-active {
  transition: all 320ms cubic-bezier(0.2, 0.9, 0.2, 1);
}
.accordion-enter-from {
  opacity: 0;
  transform: translateY(-6px);
}
.accordion-enter-to {
  opacity: 1;
  transform: translateY(0);
}
.accordion-leave-from {
  opacity: 1;
}
.accordion-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
