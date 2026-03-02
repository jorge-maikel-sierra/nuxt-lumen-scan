<template>
  <div class="max-w-md w-full space-y-8">
    <div>
      <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">Restablecer contraseña</h2>
      <p class="mt-2 text-center text-sm text-gray-600">
        Introduce tu nueva contraseña. El token y correo se leen de la URL.
      </p>
    </div>

    <form class="mt-8 space-y-6" @submit.prevent="onSubmit">
      <div class="rounded-md shadow-sm space-y-4">
        <div>
          <label for="password" class="block text-sm font-medium text-gray-700"
            >Nueva contraseña</label
          >
          <input
            id="password"
            v-model="password"
            type="password"
            autocomplete="new-password"
            class="mt-1 appearance-none relative block w-full px-3 py-2 border rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm border-gray-300"
            placeholder="••••••••"
          />
        </div>

        <div>
          <label for="passwordConfirmation" class="block text-sm font-medium text-gray-700"
            >Confirmar contraseña</label
          >
          <input
            id="passwordConfirmation"
            v-model="passwordConfirmation"
            type="password"
            autocomplete="new-password"
            class="mt-1 appearance-none relative block w-full px-3 py-2 border rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm border-gray-300"
            placeholder="••••••••"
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
          <span v-if="!isSubmitting">Restablecer contraseña</span>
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
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from '#imports'

// Usar layout minimal
definePageMeta({ layout: 'plain', middleware: 'guest' })
useHead({ title: 'Restablecer contraseña - Lumen Scan' })

const router = useRouter()
const route = useRoute()

const password = ref('')
const passwordConfirmation = ref('')
const isSubmitting = ref(false)
const errorMessage = ref<string | null>(null)
const successMessage = ref<string | null>(null)

// Leer token y email desde query params
const token = ref<string | null>(null)
const email = ref<string | null>(null)

onMounted(() => {
  token.value = (route.query.token as string) || null
  email.value = (route.query.email as string) || null
})

const { $api } = useNuxtApp()

const onSubmit = async () => {
  errorMessage.value = null
  successMessage.value = null

  if (!password.value || password.value.length < 6) {
    errorMessage.value = 'La contraseña debe tener al menos 6 caracteres.'
    return
  }
  if (password.value !== passwordConfirmation.value) {
    errorMessage.value = 'Las contraseñas no coinciden.'
    return
  }
  if (!token.value || !email.value) {
    errorMessage.value = 'Falta token o email en la URL.'
    return
  }

  isSubmitting.value = true
  try {
    await $api.post('/auth/reset-password', {
      email: email.value,
      token: token.value,
      password: password.value,
      password_confirmation: passwordConfirmation.value
    })
    successMessage.value = 'Contraseña restablecida con éxito. Ya puedes iniciar sesión.'
    // redirigir al login tras 2s
    setTimeout(() => router.push('/login'), 2000)
  } catch (err: unknown) {
    let message = 'No se pudo restablecer la contraseña. Verifica el token y vuelve a intentar.'
    if (err && typeof err === 'object' && 'response' in err) {
      // @ts-ignore - acceder a la propiedad response de un objeto Axios-like en tiempo de ejecución
      message = err.response?.data?.message || message
    }
    errorMessage.value = message
  } finally {
    isSubmitting.value = false
  }
}
</script>
