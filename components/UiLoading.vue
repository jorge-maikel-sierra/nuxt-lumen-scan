<template>
  <div
    v-if="show"
    class="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50"
  >
    <div class="bg-white rounded-lg shadow-xl p-6 max-w-sm w-full mx-4">
      <div class="flex flex-col items-center">
        <!-- Spinner -->
        <div class="relative">
          <div
            class="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"
          ></div>
        </div>

        <!-- Mensaje -->
        <p v-if="message" class="mt-4 text-sm font-medium text-gray-900 text-center">
          {{ message }}
        </p>
        <p v-else class="mt-4 text-sm font-medium text-gray-900 text-center">Procesando...</p>

        <!-- Subtítulo opcional -->
        <p v-if="subtitle" class="mt-2 text-xs text-gray-500 text-center">
          {{ subtitle }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  show?: boolean
  message?: string
  subtitle?: string
}

withDefaults(defineProps<Props>(), {
  show: false,
  message: undefined,
  subtitle: undefined
})
</script>
