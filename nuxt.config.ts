// https://nuxt.com/docs/api/configuration/nuxt-config
import tsconfigPaths from 'vite-tsconfig-paths'
import { resolve } from 'node:path'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  // Desactivar SSR - Esta es una aplicación SPA que depende de localStorage para autenticación
  // Evita hydration mismatches causados por diferencias entre servidor y cliente
  ssr: false,

  // Habilitar páginas explícitamente
  pages: true,

  // Configuración de Nitro para generar SPA estático
  nitro: {
    preset: 'static'
  },

  // Módulos
  // Nota: @nuxt/hints fue removido porque genera falsos positivos de hidratación
  // en modo SPA (ssr: false). Sus advertencias son inevitables cuando los datos
  // provienen de localStorage y no están disponibles durante el primer render.
  modules: [
    '@pinia/nuxt',
    '@nuxt/content',
    '@nuxt/eslint',
    '@nuxt/image',
    '@nuxt/scripts',
    '@nuxt/test-utils',
    '@nuxt/ui'
  ],

  // Configuración de CSS
  // Pasar la ruta absoluta al archivo CSS para evitar ambigüedades de resolución en Vite
  css: [resolve(process.cwd(), 'assets/css/main.css')],

  // Configuración de runtime
  runtimeConfig: {
    // Variables privadas (solo servidor)
    apiSecret: '',

    // Variables públicas (cliente y servidor)
    public: {
      apiUrl: process.env.NUXT_PUBLIC_API_URL || 'http://localhost:3333'
    }
  },

  // Configuración de TypeScript
  typescript: {
    strict: true,
    typeCheck: false // Deshabilitado temporalmente por problemas con vite-plugin-checker
  },

  // Configuración de PostCSS
  postcss: {
    plugins: {
      '@tailwindcss/postcss': {}
    }
  },
  // Configuración explícita de Vite/HMR para evitar conflictos de puerto WebSocket
  vite: {
    plugins: [
      tsconfigPaths({
        // Evitar que fallos al parsear tsconfig (por referencias a .nuxt/*) detengan Vite
        ignoreConfigErrors: true
      })
    ],
    server: {
      hmr: {
        // Usar puerto dinámico para evitar conflictos (0 = asignado por el sistema)
        port: 0,
        host: 'localhost'
      }
    }
  }
})
