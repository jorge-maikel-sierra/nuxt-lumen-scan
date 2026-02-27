<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <div class="text-center">
        <!-- Spinner de carga -->
        <div class="flex justify-center mb-4">
          <svg
            class="animate-spin h-12 w-12 text-blue-600"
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
        </div>

        <!-- Mensaje de estado -->
        <h2 class="text-xl font-semibold text-gray-900">
          {{ statusMessage }}
        </h2>

        <!-- Mensaje de error si existe -->
        <div v-if="errorMessage" class="mt-4 rounded-md bg-red-50 p-4">
          <div class="flex">
            <div class="flex-shrink-0">
              <svg
                class="h-5 w-5 text-red-400"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fill-rule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clip-rule="evenodd"
                />
              </svg>
            </div>
            <div class="ml-3">
              <p class="text-sm font-medium text-red-800">
                {{ errorMessage }}
              </p>
              <p class="mt-2 text-sm text-red-700">
                Serás redirigido al login en {{ countdown }} segundos...
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuth } from '~/composables/useAuth'

// Nombre del componente para evitar warning de ESLint
defineOptions({
  name: 'AuthCallback'
})

// Meta tags
definePageMeta({
  layout: false
})

useHead({
  title: 'Autenticación con Google - Lumen Scan'
})

const { handleOAuthCallback } = useAuth()
const router = useRouter()
const route = useRoute()

const statusMessage = ref('Completando autenticación...')
const errorMessage = ref<string | null>(null)
const countdown = ref(3)

/**
 * Procesa el callback de OAuth cuando se monta el componente
 */
onMounted(async () => {
  try {
    // Obtener el token de los query parameters
    const token = route.query.token as string
    const error = route.query.error as string

    // Si hay un error en la URL
    if (error) {
      errorMessage.value = decodeURIComponent(error)
      statusMessage.value = 'Error en la autenticación'
      startCountdown()
      return
    }

    // Si no hay token, mostrar error
    if (!token) {
      errorMessage.value = 'No se recibió un token válido'
      statusMessage.value = 'Error en la autenticación'
      startCountdown()
      return
    }

    // Procesar el token recibido
    const result = await handleOAuthCallback(token)

    if (result.success) {
      statusMessage.value = 'Autenticación exitosa. Redirigiendo...'
      // Redirigir al flujo principal después de un pequeño delay
      setTimeout(() => {
        router.push('/bills/upload')
      }, 1000)
    } else {
      errorMessage.value = result.error || 'Error al procesar la autenticación'
      statusMessage.value = 'Error en la autenticación'
      startCountdown()
    }
  } catch {
    errorMessage.value = 'Ocurrió un error inesperado'
    statusMessage.value = 'Error en la autenticación'
    startCountdown()
  }
})

/**
 * Inicia una cuenta regresiva antes de redirigir al login
 */
const startCountdown = () => {
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
      router.push('/login')
    }
  }, 1000)
}
</script>
