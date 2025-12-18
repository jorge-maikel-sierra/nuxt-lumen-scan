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

        <!-- Subtítulo -->
        <p class="mt-2 text-sm text-gray-600">
          {{ subStatusMessage }}
        </p>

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

        <!-- Mensaje de éxito si existe -->
        <div v-if="successMessage && !errorMessage" class="mt-4 rounded-md bg-green-50 p-4">
          <div class="flex">
            <div class="flex-shrink-0">
              <svg
                class="h-5 w-5 text-green-400"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fill-rule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clip-rule="evenodd"
                />
              </svg>
            </div>
            <div class="ml-3">
              <p class="text-sm font-medium text-green-800">
                {{ successMessage }}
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
import type { AuthResponse } from '~/types/auth'

// Nombre del componente para evitar warning de ESLint
defineOptions({
  name: 'GoogleAuthCallback'
})

// Meta tags
definePageMeta({
  middleware: 'guest',
  layout: false
})

useHead({
  title: 'Autenticación con Google - Lumen Scan'
})

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()
const { $api } = useNuxtApp()

const statusMessage = ref('Completando autenticación con Google...')
const subStatusMessage = ref('Por favor espera mientras procesamos tu solicitud')
const errorMessage = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const countdown = ref(3)

/**
 * Detecta si la cuenta fue recientemente vinculada comparando fecha de creación
 * @param createdAt - Fecha de creación del usuario
 * @returns true si la cuenta fue creada hace menos de 2 minutos
 */
const isNewlyLinkedAccount = (createdAt: string | undefined): boolean => {
  if (!createdAt) return false
  
  const createdTime = new Date(createdAt).getTime()
  const currentTime = new Date().getTime()
  const diffMinutes = (currentTime - createdTime) / (1000 * 60)
  
  // Si fue creada hace menos de 2 minutos, considerarla como recién vinculada
  return diffMinutes < 2
}

/**
 * Procesa el callback de Google OAuth
 * Captura el parámetro 'code' de la URL y lo envía al backend
 */
onMounted(async () => {
  try {
    // Obtener el código de autorización de Google desde los query parameters
    const code = route.query.code as string
    const error = route.query.error as string
    const errorDescription = route.query.error_description as string

    // Si hay un error en la URL
    if (error) {
      errorMessage.value = errorDescription
        ? decodeURIComponent(errorDescription)
        : `Error de autenticación: ${error}`
      statusMessage.value = 'Error en la autenticación con Google'
      subStatusMessage.value = 'No se pudo completar la solicitud'
      startCountdown()
      return
    }

    // Si no hay código, mostrar error
    if (!code) {
      errorMessage.value = 'No se recibió un código de autorización válido'
      statusMessage.value = 'Error en la autenticación con Google'
      subStatusMessage.value = 'El servidor no proporcionó un código válido'
      startCountdown()
      return
    }

    // Actualizar mensaje indicando que se envía el código al backend
    subStatusMessage.value = 'Validando con el servidor...'

    // Enviar el código al endpoint de callback del backend
    const response = await $api.get<AuthResponse>('/auth/google/callback', {
      params: { code }
    })

    // Verificar si la respuesta es exitosa
    if (response.status === 200 && response.data) {
      const authData = response.data

      // Verificar si es una cuenta recién vinculada
      const isLinked = isNewlyLinkedAccount(authData.user.createdAt)

      // Guardar la sesión en el auth store
      authStore.setAuth(authData)

      // Mostrar mensaje de éxito apropiado
      if (isLinked) {
        successMessage.value = '¡Acceso correcto! Tu cuenta de Google se ha vinculado a tu perfil existente.'
      } else {
        successMessage.value = '¡Autenticación exitosa! Bienvenido a Lumen Scan.'
      }

      statusMessage.value = 'Autenticación completada'
      subStatusMessage.value = 'Redirigiendo al dashboard...'

      // Redirigir al dashboard después de un pequeño delay
      setTimeout(() => {
        router.push('/')
      }, 1500)
    } else {
      errorMessage.value = 'Respuesta inesperada del servidor'
      statusMessage.value = 'Error en la autenticación'
      subStatusMessage.value = 'No se pudo procesar la respuesta'
      startCountdown()
    }
  } catch (error: unknown) {
    // Extraer mensaje de error del backend
    const axiosError = error as {
      response?: {
        data?: {
          message?: string
          error?: string
        }
        status?: number
      }
    }

    let errorMsg = 'Ocurrió un error inesperado durante la autenticación'

    if (axiosError.response?.data) {
      errorMsg =
        axiosError.response.data.message ||
        axiosError.response.data.error ||
        errorMsg
    }

    // Mensajes específicos según el código de error
    if (axiosError.response?.status === 400) {
      errorMsg = 'El código de autorización es inválido o ha expirado'
    } else if (axiosError.response?.status === 401) {
      errorMsg = 'No se pudo autenticar con Google'
    } else if (axiosError.response?.status === 422) {
      errorMsg = 'Los datos proporcionados no son válidos'
    } else if (axiosError.response?.status === 500) {
      errorMsg = 'Error en el servidor durante la autenticación'
    }

    errorMessage.value = errorMsg
    statusMessage.value = 'No se pudo completar la autenticación'
    subStatusMessage.value = 'Serás redirigido al login'
    startCountdown()

    console.error('Error en callback de Google:', error)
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
