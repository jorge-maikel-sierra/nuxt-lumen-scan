<template>
  <div>
    <aside
      :class="[
        'fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      ]"
    >
      <div class="flex flex-col h-full">
        <!-- Logo (visible solo en mobile cuando está abierto) -->
        <div class="flex items-center justify-between h-16 px-6 border-b border-gray-200 lg:hidden">
          <h2 class="text-lg font-semibold text-gray-900">Menú</h2>
          <button
            class="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
            aria-label="Cerrar menú"
            @click="$emit('close')"
          >
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <!-- Navegación -->
        <nav class="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          <ClientOnly>
            <!-- Ítems del plan free -->
            <NuxtLink
              v-for="item in navigationItems.filter(i => i.free)"
              :key="item.name"
              :to="item.to"
              class="flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors"
              :class="
                isActive(item.to)
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
              "
              @click="$emit('navigate')"
            >
              <component
                :is="item.icon"
                class="mr-3 h-5 w-5 shrink-0"
                :class="isActive(item.to) ? 'text-blue-600' : 'text-gray-400'"
              />
              {{ item.name }}
            </NuxtLink>

            <!-- Divisor Pro -->
            <div v-if="!subscriptionStore.isPremium" class="pt-3 pb-1 px-4">
              <p class="text-xs font-semibold text-gray-400 uppercase tracking-wider">Plan Pro</p>
            </div>

            <!-- Ítems Pro: desbloqueados si Premium, bloqueados si Free -->
            <template v-if="subscriptionStore.isPremium">
              <!-- Premium: los ítems Pro se muestran como links normales navegables -->
              <NuxtLink
                v-for="item in navigationItems.filter(i => !i.free)"
                :key="item.name"
                :to="item.to"
                class="flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors"
                :class="
                  isActive(item.to)
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                "
                @click="$emit('navigate')"
              >
                <component
                  :is="item.icon"
                  class="mr-3 h-5 w-5 shrink-0"
                  :class="isActive(item.to) ? 'text-blue-600' : 'text-gray-400'"
                />
                {{ item.name }}
              </NuxtLink>
            </template>
            <template v-else>
              <!-- Free: ítems bloqueados con candado -->
              <div
                v-for="item in navigationItems.filter(i => !i.free)"
                :key="item.name"
                class="flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium text-gray-300 cursor-not-allowed select-none"
                :title="`${item.name} — disponible en Plan Pro`"
              >
                <div class="flex items-center">
                  <component :is="item.icon" class="mr-3 h-5 w-5 shrink-0 text-gray-300" />
                  {{ item.name }}
                </div>
                <svg
                  class="w-3.5 h-3.5 shrink-0 text-gray-300"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fill-rule="evenodd"
                    d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                    clip-rule="evenodd"
                  />
                </svg>
              </div>
            </template>
          </ClientOnly>
        </nav>

        <!-- Footer del sidebar -->
        <div class="p-4 border-t border-gray-200 space-y-2">
          <ClientOnly>
            <!-- Banner de upgrade: solo visible para usuarios Free -->
            <NuxtLink
              v-if="!subscriptionStore.isPremium"
              to="/pricing"
              class="flex items-center gap-3 px-3 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium hover:from-blue-700 hover:to-indigo-700 transition-all"
              @click="$emit('navigate')"
            >
              <svg class="w-5 h-5 shrink-0 text-amber-300" fill="currentColor" viewBox="0 0 20 20">
                <path
                  d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                />
              </svg>
              <span>Actualizar a Premium</span>
            </NuxtLink>
            <!-- Badge Premium: visible cuando ya es Premium -->
            <div
              v-else
              class="flex items-center gap-3 px-3 py-3 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-medium"
            >
              <svg
                class="w-5 h-5 shrink-0 text-emerald-200"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fill-rule="evenodd"
                  d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clip-rule="evenodd"
                />
              </svg>
              <span>Plan Premium ✨</span>
            </div>
          </ClientOnly>
          <div class="text-xs text-gray-500 text-center pt-1">
            <p>Lumen Scan v1.0.0</p>
          </div>
        </div>
      </div>
    </aside>

    <!-- Overlay para mobile -->
    <div
      v-if="isOpen"
      class="fixed inset-0 bg-gray-600 bg-opacity-75 z-30 lg:hidden"
      @click="$emit('close')"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { h } from 'vue'
import { useRoute } from 'vue-router'
import type { Component } from 'vue'

// @ts-ignore - auto-import de Nuxt
const subscriptionStore = useSubscriptionStore()

interface NavigationItem {
  name: string
  to: string
  icon: Component
  free: boolean
}

defineProps<{
  isOpen: boolean
}>()

defineEmits<{
  close: []
  navigate: []
}>()

const route = useRoute()

// Componentes de iconos como funciones render
const HomeIcon = (props: { class?: string }) =>
  h(
    'svg',
    {
      class: props.class,
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor'
    },
    [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-width': '2',
        d: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6'
      })
    ]
  )

const ScanIcon = (props: { class?: string }) =>
  h(
    'svg',
    {
      class: props.class,
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor'
    },
    [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-width': '2',
        d: 'M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z'
      })
    ]
  )

// Iconos comentados temporalmente (para rutas futuras)
const DocumentListIcon = (props: { class?: string }) =>
  h(
    'svg',
    {
      class: props.class,
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor'
    },
    [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-width': '2',
        d: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
      })
    ]
  )

const _HistoryIcon = (props: { class?: string }) =>
  h(
    'svg',
    {
      class: props.class,
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor'
    },
    [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-width': '2',
        d: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
      })
    ]
  )

const _SettingsIcon = (props: { class?: string }) =>
  h(
    'svg',
    {
      class: props.class,
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor'
    },
    [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-width': '2',
        d: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z'
      }),
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-width': '2',
        d: 'M15 12a3 3 0 11-6 0 3 3 0 016 0z'
      })
    ]
  )

const SupplyPointIcon = (props: { class?: string }) =>
  h(
    'svg',
    {
      class: props.class,
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor'
    },
    [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-width': '2',
        d: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4'
      })
    ]
  )

const ClaimsIcon = (props: { class?: string }) =>
  h(
    'svg',
    {
      class: props.class,
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor'
    },
    [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-width': '2',
        d: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z'
      })
    ]
  )

const RadarIcon = (props: { class?: string }) =>
  h(
    'svg',
    {
      class: props.class,
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor'
    },
    [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-width': '2',
        d: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
      })
    ]
  )

const StrategyIcon = (props: { class?: string }) =>
  h(
    'svg',
    {
      class: props.class,
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor'
    },
    [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-width': '2',
        d: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z'
      })
    ]
  )

const RiskDetectorIcon = (props: { class?: string }) =>
  h(
    'svg',
    {
      class: props.class,
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor'
    },
    [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-width': '2',
        d: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z'
      })
    ]
  )

const ResponseAnalysisIcon = (props: { class?: string }) =>
  h(
    'svg',
    {
      class: props.class,
      fill: 'none',
      viewBox: '0 0 24 24',
      stroke: 'currentColor'
    },
    [
      h('path', {
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-width': '2',
        d: 'M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z'
      })
    ]
  )

// Ítems de navegación
const navigationItems: NavigationItem[] = [
  {
    name: 'Dashboard',
    to: '/',
    icon: HomeIcon,
    free: false
  },
  {
    name: 'Mis Facturas',
    to: '/bills',
    icon: DocumentListIcon,
    free: false
  },
  {
    name: 'Subir Factura',
    to: '/bills/upload',
    icon: ScanIcon,
    free: true
  },
  {
    name: 'Suministros',
    to: '/supply-points',
    icon: SupplyPointIcon,
    free: false
  },
  {
    name: 'Reclamaciones',
    to: '/claims',
    icon: ClaimsIcon,
    free: true
  },
  {
    name: 'Control de Plazos',
    to: '/legal-radar',
    icon: RadarIcon,
    free: false
  },
  {
    name: 'Estrategia',
    to: '/strategy',
    icon: StrategyIcon,
    free: false
  },
  {
    name: 'Detector de Riesgo',
    to: '/estimation-risk',
    icon: RiskDetectorIcon,
    free: false
  },
  {
    name: 'Analizar Respuesta',
    to: '/response-analysis',
    icon: ResponseAnalysisIcon,
    free: false
  }
]

// Obtener todas las rutas registradas en el sidebar para evitar conflictos
const allPaths = navigationItems.map(item => item.to)

const isActive = (path: string): boolean => {
  if (path === '/') {
    return route.path === '/'
  }

  // Match exacto
  if (route.path === path) {
    return true
  }

  // Match de sub-ruta, pero solo si no hay otra entrada
  // más específica en el sidebar que también matchee
  if (route.path.startsWith(path + '/')) {
    // Verificar que no exista otra ruta del sidebar que sea más específica
    const hasMoreSpecificMatch = allPaths.some(
      otherPath =>
        otherPath !== path && otherPath.startsWith(path + '/') && route.path.startsWith(otherPath)
    )
    return !hasMoreSpecificMatch
  }

  return false
}
</script>
