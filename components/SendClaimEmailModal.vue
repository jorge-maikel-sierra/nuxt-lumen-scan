<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
        @click.self="handleClose"
      >
        <!-- Overlay -->
        <div class="fixed inset-0 bg-black/50 transition-opacity" @click="handleClose"></div>

        <!-- Modal -->
        <div
          class="relative w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-xl transform transition-all max-h-[90vh] overflow-y-auto"
        >
          <!-- Header -->
          <div class="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 rounded-t-2xl z-10">
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-lg font-semibold text-gray-900">Enviar por correo electrónico</h2>
                <p class="text-xs text-gray-500 mt-0.5">
                  📄 {{ documentTypeLabel }}
                </p>
              </div>
              <button
                class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                @click="handleClose"
              >
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>

          <!-- Alerta de perfil incompleto -->
          <div
            v-if="actions.isProfileIncomplete.value"
            class="mx-6 mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg"
          >
            <div class="flex items-start gap-3">
              <svg
                class="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.27 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
              <div>
                <p class="text-sm font-medium text-amber-800">
                  Para usar esta función, completa tu perfil
                </p>
                <ul
                  v-if="actions.missingProfileFields.value.length > 0"
                  class="mt-2 text-xs text-amber-700 space-y-1"
                >
                  <li
                    v-for="field in actions.missingProfileFields.value"
                    :key="field.key"
                    class="flex items-center gap-1"
                  >
                    <span class="w-1.5 h-1.5 bg-amber-500 rounded-full"></span>
                    {{ field.label }}
                  </li>
                </ul>
                <NuxtLink
                  to="/profile"
                  class="inline-flex items-center gap-1 mt-2 text-xs font-medium text-amber-700 hover:text-amber-900 underline"
                >
                  Ir al perfil →
                </NuxtLink>
              </div>
            </div>
          </div>

          <!-- Formulario -->
          <form class="px-6 py-4 space-y-4" @submit.prevent="handleSubmit">
            <!-- Campo: Para (to) -->
            <div>
              <label for="email-to" class="block text-sm font-medium text-gray-700 mb-1">
                Para *
              </label>
              <input
                id="email-to"
                v-model="form.to"
                type="email"
                placeholder="pqrs@empresa.com"
                class="w-full px-3 py-2 border rounded-lg text-sm transition-colors focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                :class="
                  fieldErrors.to
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300'
                "
              />
              <p v-if="fieldErrors.to" class="mt-1 text-xs text-red-600">
                {{ fieldErrors.to }}
              </p>
            </div>

            <!-- Campo: Asunto (subject) -->
            <div>
              <label for="email-subject" class="block text-sm font-medium text-gray-700 mb-1">
                Asunto *
              </label>
              <input
                id="email-subject"
                v-model="form.subject"
                type="text"
                placeholder="Asunto del correo"
                class="w-full px-3 py-2 border rounded-lg text-sm transition-colors focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                :class="
                  fieldErrors.subject
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300'
                "
              />
              <div class="flex items-center justify-between mt-1">
                <p v-if="fieldErrors.subject" class="text-xs text-red-600">
                  {{ fieldErrors.subject }}
                </p>
                <span class="text-xs text-gray-400 ml-auto">
                  {{ form.subject.length }}/200
                </span>
              </div>
            </div>

            <!-- Campo: Mensaje (message) -->
            <div>
              <label for="email-message" class="block text-sm font-medium text-gray-700 mb-1">
                Mensaje *
              </label>
              <textarea
                id="email-message"
                v-model="form.message"
                rows="6"
                placeholder="Escribe el cuerpo del correo..."
                class="w-full px-3 py-2 border rounded-lg text-sm transition-colors resize-y focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                :class="
                  fieldErrors.message
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300'
                "
              ></textarea>
              <div class="flex items-center justify-between mt-1">
                <p v-if="fieldErrors.message" class="text-xs text-red-600">
                  {{ fieldErrors.message }}
                </p>
                <span class="text-xs text-gray-400 ml-auto">
                  {{ form.message.length }}/5000
                </span>
              </div>
            </div>

            <!-- Error general -->
            <div
              v-if="actions.emailError.value && !actions.isProfileIncomplete.value"
              class="p-3 bg-red-50 border border-red-200 rounded-lg"
            >
              <p class="text-sm text-red-700">{{ actions.emailError.value }}</p>
            </div>

            <!-- Éxito -->
            <div
              v-if="actions.emailSuccess.value"
              class="p-3 bg-green-50 border border-green-200 rounded-lg"
            >
              <div class="flex items-center gap-2">
                <svg class="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p class="text-sm text-green-700">{{ actions.emailSuccess.value }}</p>
              </div>
            </div>
          </form>

          <!-- Footer con acciones -->
          <div
            class="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex items-center justify-end gap-3"
          >
            <button
              type="button"
              class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              :disabled="actions.isSendingEmail.value"
              @click="handleClose"
            >
              {{ actions.emailSuccess.value ? 'Cerrar' : 'Cancelar' }}
            </button>
            <button
              v-if="!actions.emailSuccess.value"
              type="button"
              class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-2"
              :disabled="!isFormValid || actions.isSendingEmail.value"
              @click="handleSubmit"
            >
              <svg
                v-if="actions.isSendingEmail.value"
                class="animate-spin h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                />
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              <svg
                v-else
                class="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              {{ actions.isSendingEmail.value ? 'Enviando...' : 'Enviar correo' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import type { Claim, ClaimDocumentType } from '~/types/claim'
import {
  CLAIM_DOCUMENT_TYPE_LABELS,
  getDefaultEmailSubject,
  getDefaultEmailMessage
} from '~/types/claim'

interface Props {
  isOpen: boolean
  claim: Claim | null
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'close' | 'sent'): void
}>()

const actions = useClaimActions()

// --- Formulario ---
const form = reactive({
  to: '',
  subject: '',
  message: ''
})

// --- Validación client-side ---
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const fieldErrors = computed(() => {
  const errors: Record<string, string> = {}

  // Merge con errores del backend (422)
  const backendErrors = actions.emailValidationErrors.value

  // Campo: to
  if (backendErrors.to) {
    errors.to = backendErrors.to
  } else if (form.to && !emailRegex.test(form.to)) {
    errors.to = 'Ingresa un correo electrónico válido'
  }

  // Campo: subject
  if (backendErrors.subject) {
    errors.subject = backendErrors.subject
  } else if (form.subject && (form.subject.length < 3 || form.subject.length > 200)) {
    errors.subject = 'El asunto debe tener entre 3 y 200 caracteres'
  }

  // Campo: message
  if (backendErrors.message) {
    errors.message = backendErrors.message
  } else if (form.message && (form.message.length < 10 || form.message.length > 5000)) {
    errors.message = 'El mensaje debe tener entre 10 y 5000 caracteres'
  }

  return errors
})

const isFormValid = computed(() => {
  return (
    form.to.trim() !== '' &&
    emailRegex.test(form.to) &&
    form.subject.trim().length >= 3 &&
    form.subject.length <= 200 &&
    form.message.trim().length >= 10 &&
    form.message.length <= 5000 &&
    Object.keys(fieldErrors.value).length === 0
  )
})

// --- Computed ---
const documentTypeLabel = computed(() => {
  if (!props.claim) return ''
  return CLAIM_DOCUMENT_TYPE_LABELS[props.claim.claimType] || props.claim.claimType
})

// --- Pre-rellenar formulario cuando se abre el modal ---
watch(
  () => props.isOpen,
  (open) => {
    if (open && props.claim) {
      actions.clearErrors()
      prefillForm(props.claim)
    }
  }
)

const prefillForm = (claim: Claim) => {
  // Email del prestador de servicio
  form.to = ''

  // Asunto inteligente según tipo de reclamo
  const nic = claim.supplyPoint?.nic || claim.bill?.invoiceNumber || ''
  form.subject = getDefaultEmailSubject(claim.claimType as ClaimDocumentType, nic)

  // Mensaje profesional por defecto
  const companyName = claim.bill?.serviceProvider || claim.supplyPoint?.serviceProvider
  form.message = getDefaultEmailMessage(claim.claimType as ClaimDocumentType, companyName)
}

// --- Acciones ---
const handleSubmit = async () => {
  if (!isFormValid.value || !props.claim) return

  const success = await actions.sendEmail(props.claim.id, {
    to: form.to,
    subject: form.subject,
    message: form.message
  })

  if (success) {
    emit('sent')
  }
}

const handleClose = () => {
  if (actions.isSendingEmail.value) return
  emit('close')
}
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-active > div:last-child,
.modal-leave-active > div:last-child {
  transition:
    transform 0.3s ease,
    opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from > div:last-child {
  transform: translateY(20px) scale(0.95);
  opacity: 0;
}

.modal-leave-to > div:last-child {
  transform: translateY(20px) scale(0.95);
  opacity: 0;
}
</style>
