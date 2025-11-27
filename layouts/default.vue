<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Sidebar -->
    <AppSidebar
      :is-open="sidebarOpen"
      @close="sidebarOpen = false"
      @navigate="sidebarOpen = false"
    />

    <!-- Contenido principal -->
    <div class="lg:pl-64">
      <!-- Header -->
      <AppHeader @toggle-sidebar="sidebarOpen = !sidebarOpen" />

      <!-- Main content -->
      <main class="py-6">
        <div class="px-4 sm:px-6 lg:px-8">
          <slot />
        </div>
      </main>

      <!-- Footer (opcional) -->
      <footer class="bg-white border-t border-gray-200 mt-auto">
        <div class="px-4 sm:px-6 lg:px-8 py-4">
          <p class="text-center text-sm text-gray-500">
            © {{ currentYear }} Lumen Scan. Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()
const sidebarOpen = ref(false)

const currentYear = new Date().getFullYear()

// Inicializar el store de autenticación inmediatamente si estamos en el cliente
if (import.meta.client) {
  authStore.init()
}

// Cerrar sidebar en mobile cuando se redimensiona a desktop
onMounted(() => {
  const handleResize = () => {
    if (window.innerWidth >= 1024) {
      sidebarOpen.value = false
    }
  }

  window.addEventListener('resize', handleResize)

  // Cleanup en onBeforeUnmount
  return () => {
    window.removeEventListener('resize', handleResize)
  }
})
</script>
