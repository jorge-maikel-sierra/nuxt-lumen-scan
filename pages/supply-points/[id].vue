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
    </div>

    <!-- Loading -->
    <div v-if="store.loading && !supplyPoint" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>

    <!-- Error -->
    <div v-else-if="store.error" class="rounded-md bg-red-50 p-4">
      <p class="text-sm font-medium text-red-800">{{ store.error }}</p>
    </div>

    <!-- Detalle -->
    <div v-else-if="supplyPoint">
      <div class="flex items-start justify-between mb-6">
        <div>
          <h1 class="text-3xl font-bold text-gray-900">NIC: {{ supplyPoint.nic }}</h1>
          <p class="mt-1 text-sm text-gray-600">
            {{ supplyPoint.serviceProvider }} • Estrato {{ supplyPoint.stratum }}
          </p>
        </div>
        <div class="flex items-center gap-2">
          <span
            v-if="supplyPoint.isPrimary"
            class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700"
          >
            Principal
          </span>
          <button
            v-if="!supplyPoint.isPrimary"
            class="px-3 py-1 text-xs font-medium text-blue-600 border border-blue-300 rounded-full hover:bg-blue-50"
            @click="handleSetPrimary"
          >
            Hacer principal
          </button>
          <button
            class="px-3 py-1 text-xs font-medium text-gray-600 border border-gray-300 rounded-full hover:bg-gray-50"
            @click="isEditing = !isEditing"
          >
            {{ isEditing ? 'Cancelar' : 'Editar' }}
          </button>
        </div>
      </div>

      <!-- Modo edición -->
      <SupplyPointForm
        v-if="isEditing"
        :initial-data="supplyPoint"
        :supply-point-id="supplyPoint.id"
        @saved="onEdited"
      />

      <!-- Modo vista -->
      <div v-else class="space-y-6">
        <!-- Info principal -->
        <div class="bg-white shadow rounded-lg p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Información del suministro</h2>
          <dl class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt class="text-sm font-medium text-gray-500">NIC</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ supplyPoint.nic }}</dd>
            </div>
            <div v-if="supplyPoint.meterSerial">
              <dt class="text-sm font-medium text-gray-500">Serie del medidor</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ supplyPoint.meterSerial }}</dd>
            </div>
            <div v-if="supplyPoint.niu">
              <dt class="text-sm font-medium text-gray-500">NIU</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ supplyPoint.niu }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Empresa prestadora</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ supplyPoint.serviceProvider }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Estrato</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ supplyPoint.stratum }}</dd>
            </div>
            <div>
              <dt class="text-sm font-medium text-gray-500">Titular</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ supplyPoint.accountHolder }}</dd>
            </div>
            <div class="sm:col-span-2">
              <dt class="text-sm font-medium text-gray-500">Dirección</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ supplyPoint.address }}</dd>
            </div>
            <div v-if="supplyPoint.city">
              <dt class="text-sm font-medium text-gray-500">Ciudad</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ supplyPoint.city }}</dd>
            </div>
            <div v-if="supplyPoint.department">
              <dt class="text-sm font-medium text-gray-500">Departamento</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ supplyPoint.department }}</dd>
            </div>
          </dl>
        </div>

        <!-- Acciones rápidas -->
        <div class="bg-white shadow rounded-lg p-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Acciones</h2>
          <div class="flex flex-wrap gap-3">
            <NuxtLink
              to="/bills/upload"
              class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
            >
              <svg class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                />
              </svg>
              Subir factura
            </NuxtLink>
            <NuxtLink
              :to="`/claims/new?supplyPointId=${supplyPoint.id}`"
              class="inline-flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 text-sm"
            >
              <svg class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              Nueva reclamación
            </NuxtLink>
          </div>
        </div>

        <!-- Zona de peligro -->
        <div class="bg-white shadow rounded-lg p-6 border border-red-200">
          <h2 class="text-lg font-semibold text-red-700 mb-2">Zona de peligro</h2>
          <p class="text-sm text-gray-600 mb-4">
            Esta acción no se puede deshacer. Se eliminarán todos los datos asociados.
          </p>
          <button
            class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
            :disabled="deleting"
            @click="handleDelete"
          >
            {{ deleting ? 'Eliminando...' : 'Eliminar suministro' }}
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

const route = useRoute()
const router = useRouter()
const store = useSupplyPointsStore()

const isEditing = ref(false)
const deleting = ref(false)

const supplyPoint = computed(() => store.currentSupplyPoint)

useHead({
  title: computed(() =>
    supplyPoint.value ? `NIC ${supplyPoint.value.nic} - Lumen Scan` : 'Suministro - Lumen Scan'
  )
})

onMounted(() => {
  const id = route.params.id as string
  store.fetchById(id)
})

const onEdited = () => {
  isEditing.value = false
  const id = route.params.id as string
  store.fetchById(id)
}

const handleSetPrimary = async () => {
  if (!supplyPoint.value) return
  await store.setPrimary(supplyPoint.value.id)
}

const handleDelete = async () => {
  if (!supplyPoint.value) return
  if (!confirm('¿Estás seguro de que deseas eliminar este punto de suministro?')) return

  deleting.value = true
  const success = await store.remove(supplyPoint.value.id)
  deleting.value = false

  if (success) {
    router.push('/supply-points')
  }
}
</script>
