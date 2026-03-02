<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">Recuperar contraseña</h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Introduce tu correo y te enviaremos un enlace para restablecer tu contraseña.
        </p>
      </div>

      <form class="mt-8 space-y-6" @submit.prevent="onSubmit">
        <div class="rounded-md shadow-sm space-y-4">
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700"> Email </label>
            <input
              id="email"
              v-model="email"
              type="email"
              autocomplete="email"
              class="mt-1 appearance-none relative block w-full px-3 py-2 border rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm border-gray-300"
              placeholder="tu@email.com"
            />
          </div>
        </div>

        <div v-if="errorMessage" class="rounded-md bg-red-50 p-4">
          <div class="flex">
            <div class="flex-shrink-0">
              <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fill-rule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clip-rule="evenodd"
                />
              </svg>
            </div>
            <div class="ml-3">
              <p class="text-sm font-medium text-red-800">{{ errorMessage }}</p>
            </div>
          </div>
        </div>

        <div v-if="successMessage" class="rounded-md bg-green-50 p-4">
          <div class="flex">
            <div class="flex-shrink-0">
              <svg class="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fill-rule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM7.707 10.707a1 1 0 01-1.414-1.414L9 6.586l4.707 4.707a1 1 0 01-1.414 1.414L9 9.414 7.707 10.707z"
                  clip-rule="evenodd"
                />
              </svg>
            </div>
            <div class="ml-3">
              <p class="text-sm font-medium text-green-800">{{ successMessage }}</p>
            </div>
          </div>
        </div>

        <div>
          <button
            type="submit"
            :disabled="isSubmitting"
            class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="!isSubmitting">Enviar enlace de recuperación</span>
            <span v-else class="flex items-center">
              <svg
                class="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                ></circle>
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Enviando...
            </span>
          </button>
        </div>

        <div class="text-sm text-center">
          <NuxtLink to="/login" class="font-medium text-blue-600 hover:text-blue-500"
            >Volver al inicio de sesión</NuxtLink
          >
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// Ocultar layout (header + sidebar) y marcar como página de guest
definePageMeta({
  middleware: 'guest',
  layout: false
})

useHead({
  title: 'Recuperar contraseña - Lumen Scan'
})

const email = ref('')
const isSubmitting = ref(false)
const errorMessage = ref<string | null>(null)
const successMessage = ref<string | null>(null)

const { $api } = useNuxtApp()

const onSubmit = async () => {
  errorMessage.value = null
  successMessage.value = null
  if (!email.value) {
    errorMessage.value = 'Por favor, introduce un correo válido.'
    return
  }

  isSubmitting.value = true
  try {
    // Intentamos llamar al endpoint de recuperación
    await $api.post('/auth/forgot-password', { email: email.value })
    successMessage.value =
      'Si existe una cuenta con ese correo, recibirás un enlace para restablecer la contraseña.'
  } catch (err: unknown) {
    // Mostrar mensaje genérico para no revelar si el email existe
    let message = 'No se pudo enviar el enlace. Por favor, intenta de nuevo.'
    if (err && typeof err === 'object' && 'response' in err) {
      // @ts-ignore - acceso seguro a la estructura esperada de axios
      message = err.response?.data?.message || message
    }
    errorMessage.value = message
  } finally {
    isSubmitting.value = false
  }
}
</script>
