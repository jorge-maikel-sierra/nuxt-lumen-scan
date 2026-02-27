<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8">
      <!-- Header -->
      <div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">Crear cuenta</h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          ¿Ya tienes una cuenta?
          <NuxtLink to="/login" class="font-medium text-blue-600 hover:text-blue-500">
            Inicia sesión
          </NuxtLink>
        </p>
      </div>

      <!-- Formulario -->
      <form class="mt-8 space-y-6" @submit.prevent="onSubmit">
        <div class="rounded-md shadow-sm space-y-4">
          <!-- Nombre -->
          <div>
            <label for="name" class="block text-sm font-medium text-gray-700">
              Nombre completo
            </label>
            <Field
              id="name"
              v-model="name"
              name="name"
              type="text"
              autocomplete="name"
              :class="[
                'mt-1 appearance-none relative block w-full px-3 py-2 border rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm',
                errors.name ? 'border-red-300' : 'border-gray-300'
              ]"
              placeholder="Juan Pérez"
            />
            <ErrorMessage name="name" class="mt-1 text-sm text-red-600" />
          </div>

          <!-- Email -->
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700"> Email </label>
            <Field
              id="email"
              v-model="email"
              name="email"
              type="email"
              autocomplete="email"
              :class="[
                'mt-1 appearance-none relative block w-full px-3 py-2 border rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm',
                errors.email ? 'border-red-300' : 'border-gray-300'
              ]"
              placeholder="tu@email.com"
            />
            <ErrorMessage name="email" class="mt-1 text-sm text-red-600" />
          </div>

          <!-- Contraseña -->
          <div>
            <label for="password" class="block text-sm font-medium text-gray-700">
              Contraseña
            </label>
            <Field
              id="password"
              v-model="password"
              name="password"
              type="password"
              autocomplete="new-password"
              :class="[
                'mt-1 appearance-none relative block w-full px-3 py-2 border rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm',
                errors.password ? 'border-red-300' : 'border-gray-300'
              ]"
              placeholder="••••••••"
            />
            <ErrorMessage name="password" class="mt-1 text-sm text-red-600" />
          </div>

          <!-- Confirmar contraseña -->
          <div>
            <label for="passwordConfirmation" class="block text-sm font-medium text-gray-700">
              Confirmar contraseña
            </label>
            <Field
              id="passwordConfirmation"
              v-model="passwordConfirmation"
              name="passwordConfirmation"
              type="password"
              autocomplete="new-password"
              :class="[
                'mt-1 appearance-none relative block w-full px-3 py-2 border rounded-md placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm',
                errors.passwordConfirmation ? 'border-red-300' : 'border-gray-300'
              ]"
              placeholder="••••••••"
            />
            <ErrorMessage name="passwordConfirmation" class="mt-1 text-sm text-red-600" />
          </div>
        </div>

        <!-- Términos y condiciones -->
        <div class="flex items-center">
          <Field
            id="terms"
            v-model="acceptTerms"
            name="terms"
            type="checkbox"
            class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label for="terms" class="ml-2 block text-sm text-gray-900">
            Acepto los
            <a href="#" class="text-blue-600 hover:text-blue-500"> términos y condiciones </a>
          </label>
        </div>
        <ErrorMessage name="terms" class="text-sm text-red-600" />

        <!-- Mensaje de error -->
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
              <p class="text-sm font-medium text-red-800">
                {{ errorMessage }}
              </p>
            </div>
          </div>
        </div>

        <!-- Botón de submit -->
        <div>
          <button
            type="submit"
            :disabled="isSubmitting"
            class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="!isSubmitting">Crear cuenta</span>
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
              Creando cuenta...
            </span>
          </button>
        </div>

        <!-- Divisor "O" -->
        <div class="relative my-6">
          <div class="absolute inset-0 flex items-center">
            <div class="w-full border-t border-gray-300"></div>
          </div>
          <div class="relative flex justify-center text-sm">
            <span class="px-2 bg-gray-50 text-gray-500">O regístrate con</span>
          </div>
        </div>

        <!-- Botón de Google -->
        <!-- ClientOnly evita problemas de hidratación SSR/Cliente -->
        <ClientOnly>
          <GoogleLoginButton />
        </ClientOnly>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useForm, Field, ErrorMessage } from 'vee-validate'
import * as yup from 'yup'
import { useAuth } from '~/composables/useAuth'
import GoogleLoginButton from '~/components/auth/GoogleLoginButton.vue'

// Meta tags
definePageMeta({
  middleware: 'guest',
  layout: false
})

useHead({
  title: 'Crear cuenta - Lumen Scan'
})

// Composable de autenticación
const { register } = useAuth()
const router = useRouter()

// Estado del formulario
const errorMessage = ref<string | null>(null)
const isSubmitting = ref(false)
const acceptTerms = ref(false)

// Esquema de validación
const schema = yup.object({
  name: yup
    .string()
    .required('El nombre es requerido')
    .min(2, 'El nombre debe tener al menos 2 caracteres'),
  email: yup.string().required('El email es requerido').email('Debe ser un email válido'),
  password: yup
    .string()
    .required('La contraseña es requerida')
    .min(6, 'La contraseña debe tener al menos 6 caracteres'),
  passwordConfirmation: yup
    .string()
    .required('Debes confirmar la contraseña')
    .oneOf([yup.ref('password')], 'Las contraseñas no coinciden'),
  terms: yup.boolean().oneOf([true], 'Debes aceptar los términos y condiciones')
})

// Configuración del formulario con Vee-Validate
const { handleSubmit, errors } = useForm({
  validationSchema: schema
})

// Valores del formulario
const name = ref('')
const email = ref('')
const password = ref('')
const passwordConfirmation = ref('')

// Manejar el envío del formulario
const onSubmit = handleSubmit(async values => {
  isSubmitting.value = true
  errorMessage.value = null

  try {
    const result = await register({
      fullName: values.name,
      email: values.email,
      password: values.password
    })

    if (result.success) {
      // Redirigir al flujo principal: subir factura
      await router.push('/bills/upload')
    } else {
      errorMessage.value = result.error || 'Error al crear la cuenta'
    }
  } catch {
    errorMessage.value = 'Ocurrió un error inesperado. Por favor, intenta de nuevo.'
  } finally {
    isSubmitting.value = false
  }
})
</script>
