<template>
  <div>
    <div class="mb-6">
      <NuxtLink
        to="/supply-points"
        class="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
      >
        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M15 19l-7-7 7-7"
          />
        </svg>
        Volver a suministros
      </NuxtLink>
      <h1 class="mt-2 text-3xl font-bold text-gray-900">Nuevo Punto de Suministro</h1>
      <p class="mt-1 text-sm text-gray-600">
        Registra los datos de tu medidor para poder gestionar reclamaciones
      </p>
    </div>

    <SupplyPointForm @saved="onSaved" />
  </div>
</template>

<script setup lang="ts">
import SupplyPointForm from '~/components/SupplyPointForm.vue'

definePageMeta({
  middleware: 'auth'
})

useHead({
  title: 'Nuevo Suministro - Lumen Scan'
})

const router = useRouter()

const onSaved = (id: number | string) => {
  router.push(`/supply-points/${id}`)
}
</script>
