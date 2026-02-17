<template>
  <header class="bg-white border-b border-gray-200 sticky top-0 z-50">
    <div class="px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <!-- Logo y título -->
        <div class="flex items-center">
          <button
            class="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 lg:hidden"
            aria-label="Toggle sidebar"
            @click="$emit('toggle-sidebar')"
          >
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
          <h1 class="ml-2 text-xl font-semibold text-gray-900 lg:ml-0">Lumen Scan</h1>
        </div>

        <!-- Navegación y acciones del usuario -->
        <div class="flex items-center space-x-4">
          <!-- Notificaciones (placeholder) -->
          <button
            class="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-md"
            aria-label="Notificaciones"
          >
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
          </button>

          <!-- Menú de usuario -->
          <ClientOnly>
            <div v-if="authStore.isLoggedIn" class="relative">
              <button
                class="flex items-center space-x-2 p-2 rounded-md hover:bg-gray-100"
                @click="toggleUserMenu($event)"
              >
                <div
                  class="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-medium"
                >
                  {{ userInitials }}
                </div>
                <span class="hidden sm:block text-sm font-medium text-gray-700">
                  {{ authStore.userName }}
                </span>
                <svg
                  class="h-4 w-4 text-gray-400"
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
              </button>

              <!-- Dropdown del menú de usuario -->
              <div
                v-if="showUserMenu"
                v-click-outside="() => (showUserMenu = false)"
                class="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg py-2 z-50 border border-gray-200"
              >
                <!-- Info del usuario -->
                <div class="px-4 py-3 border-b border-gray-100">
                  <p class="text-sm font-semibold text-gray-900 truncate">
                    {{ authStore.user?.fullName }}
                  </p>
                  <p class="text-xs text-gray-500 truncate">{{ authStore.user?.email }}</p>
                </div>

                <!-- Opciones del menú -->
                <div class="py-1">
                  <NuxtLink
                    to="/profile"
                    class="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    @click="showUserMenu = false"
                  >
                    <svg
                      class="w-5 h-5 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                    Mi Perfil
                  </NuxtLink>
                </div>

                <!-- Cerrar sesión -->
                <div class="border-t border-gray-100 pt-1">
                  <button
                    type="button"
                    :disabled="isLoggingOut"
                    class="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                    @click="handleLogout"
                  >
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                      />
                    </svg>
                    <span v-if="isLoggingOut" class="flex items-center">
                      <svg
                        class="animate-spin h-4 w-4 mr-2"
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
                      Cerrando...
                    </span>
                    <span v-else>Cerrar Sesión</span>
                  </button>
                </div>
              </div>
            </div>
          </ClientOnly>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useAuth } from '~/composables/useAuth'

const authStore = useAuthStore()
const { logout } = useAuth()
const showUserMenu = ref(false)
const isLoggingOut = ref(false)

defineEmits<{
  'toggle-sidebar': []
}>()

onMounted(() => {
  // Componente inicializado
})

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

// Función para toggle del menú
const toggleUserMenu = (event: Event) => {
  // Detener la propagación para evitar que v-click-outside lo detecte
  event.stopPropagation()

  showUserMenu.value = !showUserMenu.value
}

const handleLogout = async () => {
  if (isLoggingOut.value) {
    return
  }

  isLoggingOut.value = true
  showUserMenu.value = false

  try {
    await logout()
  } catch (error) {
    console.error('Error en logout:', error)
  } finally {
    isLoggingOut.value = false
  }
}

// Directiva para cerrar el menú al hacer click fuera
interface ClickOutsideElement extends HTMLElement {
  clickOutsideEvent?: (event: Event) => void
}

const vClickOutside = {
  mounted(el: ClickOutsideElement, binding: { value: () => void }) {
    el.clickOutsideEvent = (event: Event) => {
      if (!(el === event.target || el.contains(event.target as Node))) {
        binding.value()
      }
    }
    document.addEventListener('click', el.clickOutsideEvent)
  },
  unmounted(el: ClickOutsideElement) {
    if (el.clickOutsideEvent) {
      document.removeEventListener('click', el.clickOutsideEvent)
    }
  }
}
</script>
