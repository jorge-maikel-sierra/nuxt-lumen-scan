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
          <div v-if="authStore.isLoggedIn" class="relative">
            <button
              class="flex items-center space-x-2 p-2 rounded-md hover:bg-gray-100"
              @click="showUserMenu = !showUserMenu"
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
              class="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200"
            >
              <NuxtLink
                to="/profile"
                class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                @click="showUserMenu = false"
              >
                Mi Perfil
              </NuxtLink>
              <NuxtLink
                to="/settings"
                class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                @click="showUserMenu = false"
              >
                Configuración
              </NuxtLink>
              <hr class="my-1 border-gray-200" />
              <a
                href="#"
                class="block px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                @click.prevent="handleLogout"
              >
                Cerrar Sesión
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
// @ts-ignore - useAuthStore es proporcionado por Pinia/Nuxt
import { useAuthStore } from '~/stores/auth'

// @ts-ignore - useAuthStore es proporcionado por Pinia/Nuxt
const authStore = useAuthStore()
const showUserMenu = ref(false)

defineEmits<{
  'toggle-sidebar': []
}>()

const userInitials = computed(() => {
  if (!authStore.user?.name) return 'U'
  const names = authStore.user.name.split(' ')
  if (names.length >= 2) {
    return `${names[0][0]}${names[1][0]}`.toUpperCase()
  }
  return names[0][0].toUpperCase()
})

const handleLogout = () => {
  authStore.logout()
  // @ts-ignore - navigateTo es proporcionado por Nuxt
  navigateTo('/login')
  showUserMenu.value = false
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
