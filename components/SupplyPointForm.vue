<template>
  <div class="bg-white shadow rounded-lg p-6">
    <form @submit.prevent="handleSubmit">
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <!-- NIC -->
        <div>
          <label for="nic" class="block text-sm font-medium text-gray-700">
            NIC <span class="text-red-500">*</span>
          </label>
          <input
            id="nic"
            v-model="form.nic"
            type="text"
            required
            placeholder="Ej: 1234567"
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          />
          <p class="mt-1 text-xs text-gray-500">Número de Identificación del Contador</p>
        </div>

        <!-- Serie del medidor -->
        <div>
          <label for="meterSerial" class="block text-sm font-medium text-gray-700">
            Serie del medidor
          </label>
          <input
            id="meterSerial"
            v-model="form.meterSerial"
            type="text"
            placeholder="Ej: ABC12345"
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          />
        </div>

        <!-- NIU -->
        <div>
          <label for="niu" class="block text-sm font-medium text-gray-700">NIU</label>
          <input
            id="niu"
            v-model="form.niu"
            type="text"
            placeholder="Número Interno Único"
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          />
        </div>

        <!-- Empresa prestadora -->
        <div>
          <label for="serviceProvider" class="block text-sm font-medium text-gray-700">
            Empresa prestadora <span class="text-red-500">*</span>
          </label>
          <select
            id="serviceProvider"
            v-model="form.serviceProvider"
            required
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          >
            <option value="">Seleccionar...</option>
            <option v-for="provider in providers" :key="provider" :value="provider">
              {{ provider }}
            </option>
          </select>
        </div>

        <!-- Estrato -->
        <div>
          <label for="stratum" class="block text-sm font-medium text-gray-700">
            Estrato <span class="text-red-500">*</span>
          </label>
          <select
            id="stratum"
            v-model.number="form.stratum"
            required
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          >
            <option v-for="n in 6" :key="n" :value="n">Estrato {{ n }}</option>
          </select>
        </div>

        <!-- Tipo de servicio -->
        <div>
          <label for="serviceType" class="block text-sm font-medium text-gray-700">
            Tipo de servicio <span class="text-red-500">*</span>
          </label>
          <select
            id="serviceType"
            v-model="form.serviceType"
            required
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          >
            <option value="electricity">Energía eléctrica</option>
            <option value="gas">Gas natural</option>
            <option value="water">Acueducto</option>
            <option value="sewage">Alcantarillado</option>
          </select>
        </div>

        <!-- Titular -->
        <div>
          <label for="accountHolder" class="block text-sm font-medium text-gray-700">
            Titular de la cuenta <span class="text-red-500">*</span>
          </label>
          <input
            id="accountHolder"
            v-model="form.accountHolder"
            type="text"
            required
            placeholder="Nombre del titular"
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          />
        </div>

        <!-- Número de cuenta -->
        <div>
          <label for="accountNumber" class="block text-sm font-medium text-gray-700">
            Número de cuenta
          </label>
          <input
            id="accountNumber"
            v-model="form.accountNumber"
            type="text"
            placeholder="Número de cuenta de servicio"
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          />
        </div>

        <!-- Dirección -->
        <div class="sm:col-span-2">
          <label for="address" class="block text-sm font-medium text-gray-700">
            Dirección del servicio <span class="text-red-500">*</span>
          </label>
          <input
            id="address"
            v-model="form.address"
            type="text"
            required
            placeholder="Ej: Calle 50 #30-20, Barranquilla"
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          />
        </div>

        <!-- Ciudad -->
        <div>
          <label for="city" class="block text-sm font-medium text-gray-700">Ciudad</label>
          <input
            id="city"
            v-model="form.city"
            type="text"
            placeholder="Ej: Barranquilla"
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          />
        </div>

        <!-- Departamento -->
        <div>
          <label for="department" class="block text-sm font-medium text-gray-700">
            Departamento
          </label>
          <select
            id="department"
            v-model="form.department"
            class="mt-2 block w-full rounded-xl border border-gray-300 bg-white/95 px-4 py-3 text-gray-800 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-sm"
          >
            <option value="">Seleccionar...</option>
            <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
          </select>
        </div>
      </div>

      <!-- Error -->
      <div v-if="store.error" class="mt-4 rounded-md bg-red-50 p-3">
        <p class="text-sm text-red-800">{{ store.error }}</p>
      </div>

      <!-- Botones -->
      <div class="mt-6 flex justify-end gap-3">
        <NuxtLink
          to="/supply-points"
          class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
        >
          Cancelar
        </NuxtLink>
        <button
          type="submit"
          :disabled="store.loading"
          class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {{ store.loading ? 'Guardando...' : supplyPointId ? 'Actualizar' : 'Crear' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import type { SupplyPoint, SupplyPointFormData } from '~/types/supply-point'
import { useSupplyPointsStore } from '~/stores/supply-points'

const props = defineProps<{
  initialData?: SupplyPoint
  supplyPointId?: number | string
}>()

const emit = defineEmits<{
  saved: [id: number | string]
}>()

const store = useSupplyPointsStore()

const form = reactive<SupplyPointFormData>({
  nic: props.initialData?.nic || '',
  meterSerial: props.initialData?.meterSerial || '',
  niu: props.initialData?.niu || '',
  serviceProvider: props.initialData?.serviceProvider || '',
  stratum: props.initialData?.stratum || 1,
  serviceType: props.initialData?.serviceType || 'electricity',
  address: props.initialData?.address || '',
  city: props.initialData?.city || '',
  department: props.initialData?.department || '',
  accountHolder: props.initialData?.accountHolder || '',
  accountNumber: props.initialData?.accountNumber || ''
})

const providers = [
  'Air-e',
  'Afinia (EPM)',
  'Electricaribe',
  'Codensa (Enel)',
  'EPSA',
  'Celsia',
  'EPM',
  'ESSA',
  'Electrohuila',
  'CENS',
  'EBSA',
  'ENERTOLIMA',
  'CEO',
  'Otro'
]

const departments = [
  'Amazonas',
  'Antioquia',
  'Arauca',
  'Atlántico',
  'Bolívar',
  'Boyacá',
  'Caldas',
  'Caquetá',
  'Casanare',
  'Cauca',
  'Cesar',
  'Chocó',
  'Córdoba',
  'Cundinamarca',
  'Guainía',
  'Guaviare',
  'Huila',
  'La Guajira',
  'Magdalena',
  'Meta',
  'Nariño',
  'Norte de Santander',
  'Putumayo',
  'Quindío',
  'Risaralda',
  'San Andrés y Providencia',
  'Santander',
  'Sucre',
  'Tolima',
  'Valle del Cauca',
  'Vaupés',
  'Vichada'
]

const handleSubmit = async () => {
  store.clearError()

  if (props.supplyPointId) {
    // Modo edición
    const updated = await store.update(props.supplyPointId, form)
    if (updated) {
      emit('saved', updated.id)
    }
  } else {
    // Modo creación
    const created = await store.create(form)
    if (created) {
      emit('saved', created.id)
    }
  }
}
</script>
