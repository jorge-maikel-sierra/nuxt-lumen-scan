<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Mis Suministros</h1>
        <p class="mt-2 text-sm text-gray-600">Administra tus puntos de suministro (medidores)</p>
      </div>
      <NuxtLink
        to="/supply-points/new"
        class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        + Nuevo suministro
      </NuxtLink>
    </div>

    <!-- Loading -->
    <div v-if="store.loading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>

    <!-- Error -->
    <div v-else-if="store.error" class="rounded-md bg-red-50 p-4">
      <p class="text-sm font-medium text-red-800">{{ store.error }}</p>
    </div>

    <!-- Lista vacía -->
    <div v-else-if="store.supplyPoints.length === 0" class="text-center py-12">
      <svg
        class="mx-auto h-12 w-12 text-gray-400"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
        />
      </svg>
      <h3 class="mt-2 text-sm font-medium text-gray-900">No hay suministros registrados</h3>
      <p class="mt-1 text-sm text-gray-500">
        Registra tu primer punto de suministro para comenzar.
      </p>
      <div class="mt-6">
        <NuxtLink
          to="/supply-points/new"
          class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          + Agregar suministro
        </NuxtLink>
      </div>
    </div>

    <!-- Lista de suministros -->
    <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="sp in store.supplyPoints"
        :key="sp.id"
        class="bg-white shadow rounded-lg overflow-hidden hover:shadow-md transition-shadow"
      >
        <NuxtLink :to="`/supply-points/${sp.id}`" class="block p-6">
          <div class="flex items-start justify-between">
            <div class="flex items-center gap-3">
              <div
                class="h-10 w-10 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-sm"
              >
                <svg
                  class="h-5 w-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <div>
                <p class="text-sm font-semibold text-gray-900">NIC: {{ sp.nic }}</p>
                <p class="text-xs text-gray-500">{{ sp.serviceProvider }}</p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span
                v-if="sp.isPrimary"
                class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-700"
              >
                Principal
              </span>
              <span
                :class="sp.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'"
                class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
              >
                {{ sp.isActive ? 'Activo' : 'Inactivo' }}
              </span>
            </div>
          </div>

          <div class="mt-4 space-y-2">
            <div class="flex items-center text-sm text-gray-600">
              <svg
                class="h-4 w-4 text-gray-400 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <span class="truncate">{{ sp.address }}</span>
            </div>
            <div class="flex items-center justify-between text-sm">
              <span class="text-gray-500">Estrato {{ sp.stratum }}</span>
              <span class="text-gray-500">{{ sp.accountHolder }}</span>
            </div>
            <div v-if="sp.meterSerial" class="text-xs text-gray-400">
              Medidor: {{ sp.meterSerial }}
            </div>
          </div>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

useHead({
  title: 'Mis Suministros - Lumen Scan'
})

const store = useSupplyPointsStore()

onMounted(() => {
  store.fetchAll()
})
</script>
