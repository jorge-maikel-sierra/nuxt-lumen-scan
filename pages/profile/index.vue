<template>
  <div class="max-w-3xl mx-auto space-y-6">
    <!-- Header -->
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-gray-900">Mi Perfil</h1>
      <p class="mt-2 text-sm text-gray-600">Administra tu información personal</p>
    </div>

    <!-- Tarjeta de perfil -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <!-- Banner y avatar -->
      <div class="h-32 bg-gradient-to-r from-blue-600 to-blue-800 relative">
        <div class="absolute -bottom-12 left-6">
          <div class="h-24 w-24 rounded-full bg-white p-1 shadow-lg">
            <div
              class="h-full w-full rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-3xl font-bold"
            >
              {{ userInitials }}
            </div>
          </div>
        </div>
      </div>

      <!-- Info del usuario -->
      <div class="pt-16 pb-6 px-6">
        <div class="flex items-start justify-between">
          <div>
            <h2 class="text-2xl font-bold text-gray-900">{{ authStore.user?.fullName }}</h2>
            <p class="text-gray-500">{{ authStore.user?.email }}</p>
            <p v-if="authStore.user?.createdAt" class="text-sm text-gray-400 mt-1">
              Miembro desde {{ formatDate(authStore.user.createdAt) }}
            </p>
          </div>
          <button
            v-if="!isEditing"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            @click="startEditing"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
              />
            </svg>
            Editar
          </button>
        </div>
      </div>
    </div>

    <!-- Formulario de edición -->
    <div v-if="isEditing" class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">Editar Información</h3>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <!-- Nombre -->
        <div>
          <label for="name" class="block text-sm font-medium text-gray-700 mb-1">
            Nombre completo
          </label>
          <input
            id="name"
            v-model="form.fullName"
            type="text"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            placeholder="Tu nombre"
            required
          />
        </div>

        <!-- Cédula -->
        <div>
          <label for="cedula" class="block text-sm font-medium text-gray-700 mb-1">
            Número de cédula
          </label>
          <input
            id="cedula"
            v-model="form.cedula"
            type="text"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            placeholder="Ej: 1234567890"
            minlength="5"
            maxlength="20"
          />
          <p class="text-xs text-gray-400 mt-1">
            Requerido para generar documentos legales (PDF)
          </p>
        </div>

        <!-- Teléfono -->
        <div>
          <label for="phone" class="block text-sm font-medium text-gray-700 mb-1">
            Teléfono de contacto
          </label>
          <input
            id="phone"
            v-model="form.phone"
            type="tel"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            placeholder="Ej: 3001234567"
            minlength="7"
            maxlength="20"
          />
        </div>

        <!-- Email (solo lectura) -->
        <div>
          <label for="email" class="block text-sm font-medium text-gray-700 mb-1">
            Correo electrónico
          </label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            disabled
            class="w-full px-4 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
          />
          <p class="text-xs text-gray-400 mt-1">El correo electrónico no se puede cambiar</p>
        </div>

        <!-- Mensaje de error -->
        <div v-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4">
          <div class="flex items-center gap-2">
            <svg class="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p class="text-sm text-red-600">{{ error }}</p>
          </div>
        </div>

        <!-- Mensaje de éxito -->
        <div v-if="success" class="bg-green-50 border border-green-200 rounded-lg p-4">
          <div class="flex items-center gap-2">
            <svg
              class="w-5 h-5 text-green-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p class="text-sm text-green-600">{{ success }}</p>
          </div>
        </div>

        <!-- Botones -->
        <div class="flex items-center justify-end gap-3 pt-4">
          <button
            type="button"
            class="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            :disabled="saving"
            @click="cancelEditing"
          >
            Cancelar
          </button>
          <button
            type="submit"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
            :disabled="saving || !hasChanges"
          >
            <svg
              v-if="saving"
              class="animate-spin h-4 w-4"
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
            {{ saving ? 'Guardando...' : 'Guardar cambios' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Sección de información adicional -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">Información de la cuenta</h3>

      <dl class="space-y-4">
        <div class="flex justify-between items-center py-3 border-b border-gray-100">
          <dt class="text-sm text-gray-500">ID de usuario</dt>
          <dd class="text-sm font-mono text-gray-900">{{ authStore.user?.id }}</dd>
        </div>
        <div class="flex justify-between items-center py-3 border-b border-gray-100">
          <dt class="text-sm text-gray-500">Rol</dt>
          <dd>
            <span
              class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
            >
              {{ authStore.user?.role || 'Usuario' }}
            </span>
          </dd>
        </div>
        <div
          v-if="authStore.user?.createdAt"
          class="flex justify-between items-center py-3 border-b border-gray-100"
        >
          <dt class="text-sm text-gray-500">Fecha de registro</dt>
          <dd class="text-sm text-gray-900">{{ formatDateTime(authStore.user.createdAt) }}</dd>
        </div>
        <div v-if="authStore.user?.updatedAt" class="flex justify-between items-center py-3">
          <dt class="text-sm text-gray-500">Última actualización</dt>
          <dd class="text-sm text-gray-900">{{ formatDateTime(authStore.user.updatedAt) }}</dd>
        </div>
      </dl>
    </div>

    <!-- Zona de peligro -->
    <div class="bg-white rounded-xl shadow-sm border border-red-200 p-6">
      <h3 class="text-lg font-semibold text-red-600 mb-2">Zona de peligro</h3>
      <p class="text-sm text-gray-500 mb-4">
        Estas acciones son irreversibles. Por favor, procede con precaución.
      </p>

      <button
        class="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors flex items-center gap-2"
        @click="confirmDeleteAccount"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
          />
        </svg>
        Eliminar cuenta
      </button>
    </div>

    <!-- Modal de confirmación para eliminar cuenta -->
    <div
      v-if="showDeleteModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      @click.self="showDeleteModal = false"
    >
      <div class="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6">
        <div class="flex items-center gap-3 mb-4">
          <div class="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
            <svg class="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <div>
            <h3 class="text-lg font-semibold text-gray-900">¿Eliminar cuenta?</h3>
            <p class="text-sm text-gray-500">Esta acción no se puede deshacer</p>
          </div>
        </div>

        <p class="text-sm text-gray-600 mb-6">
          Al eliminar tu cuenta, se borrarán permanentemente todos tus datos, incluyendo facturas y
          configuraciones. Esta acción es <strong>irreversible</strong>.
        </p>

        <div class="flex justify-end gap-3">
          <button
            class="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            @click="showDeleteModal = false"
          >
            Cancelar
          </button>
          <button
            class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2"
            :disabled="deleting"
            @click="handleDeleteAccount"
          >
            <svg
              v-if="deleting"
              class="animate-spin h-4 w-4"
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
            {{ deleting ? 'Eliminando...' : 'Sí, eliminar cuenta' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

useHead({
  title: 'Mi Perfil - Lumen Scan'
})

const { $api } = useNuxtApp()
const authStore = useAuthStore()
const router = useRouter()

// Estados
const isEditing = ref(false)
const saving = ref(false)
const deleting = ref(false)
const error = ref<string | null>(null)
const success = ref<string | null>(null)
const showDeleteModal = ref(false)

// Formulario
const form = ref({
  fullName: authStore.user?.fullName || '',
  email: authStore.user?.email || '',
  cedula: authStore.user?.cedula || '',
  phone: authStore.user?.phone || ''
})

// Iniciales del usuario
const userInitials = computed(() => {
  if (!authStore.user?.fullName) return 'U'
  const names = authStore.user.fullName.split(' ').filter(n => n.length > 0)
  if (names.length >= 2 && names[0] && names[1]) {
    return `${names[0][0]}${names[1][0]}`.toUpperCase()
  }
  if (names.length > 0 && names[0] && names[0][0]) {
    return names[0][0].toUpperCase()
  }
  return 'U'
})

// Verificar si hay cambios
const hasChanges = computed(() => {
  return (
    form.value.fullName !== (authStore.user?.fullName || '') ||
    form.value.cedula !== (authStore.user?.cedula || '') ||
    form.value.phone !== (authStore.user?.phone || '')
  )
})

// Formatear fecha
const formatDate = (date?: string): string => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long'
  })
}

// Formatear fecha y hora
const formatDateTime = (date?: string): string => {
  if (!date) return '-'
  return new Date(date).toLocaleString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Iniciar edición
const startEditing = () => {
  form.value = {
    fullName: authStore.user?.fullName || '',
    email: authStore.user?.email || '',
    cedula: authStore.user?.cedula || '',
    phone: authStore.user?.phone || ''
  }
  error.value = null
  success.value = null
  isEditing.value = true
}

// Cancelar edición
const cancelEditing = () => {
  isEditing.value = false
  error.value = null
  success.value = null
}

// Guardar cambios
const handleSubmit = async () => {
  if (!authStore.user?.id || !hasChanges.value) return

  saving.value = true
  error.value = null
  success.value = null

  try {
    const response = await $api.put(`/users/${authStore.user.id}`, {
      fullName: form.value.fullName,
      cedula: form.value.cedula || undefined,
      phone: form.value.phone || undefined
    })

    // Actualizar el store con los datos actualizados
    // API PUT /users/:id devuelve el user serializado directamente
    const updatedUser = response.data
    if (authStore.user) {
      authStore.user.fullName = updatedUser.fullName || form.value.fullName
      authStore.user.cedula = updatedUser.cedula ?? form.value.cedula ?? null
      authStore.user.phone = updatedUser.phone ?? form.value.phone ?? null

      // Persistir en localStorage
      localStorage.setItem('auth_user', JSON.stringify(authStore.user))
    }

    success.value = '¡Perfil actualizado correctamente!'

    // Cerrar el formulario después de un momento
    setTimeout(() => {
      isEditing.value = false
      success.value = null
    }, 2000)
  } catch (err: unknown) {
    const apiError = err as { response?: { data?: { message?: string } } }
    error.value = apiError.response?.data?.message || 'Error al actualizar el perfil'
  } finally {
    saving.value = false
  }
}

// Confirmar eliminación de cuenta
const confirmDeleteAccount = () => {
  showDeleteModal.value = true
}

// Eliminar cuenta
const handleDeleteAccount = async () => {
  if (!authStore.user?.id) return

  deleting.value = true

  try {
    await $api.delete(`/users/${authStore.user.id}`)

    // Cerrar sesión y redirigir
    authStore.logout()
    router.push('/login')
  } catch (err: unknown) {
    const apiError = err as { response?: { data?: { message?: string } } }
    error.value = apiError.response?.data?.message || 'Error al eliminar la cuenta'
    showDeleteModal.value = false
  } finally {
    deleting.value = false
  }
}
</script>
