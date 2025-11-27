// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  // Módulos
  modules: [
    '@pinia/nuxt',
    '@nuxtjs/tailwindcss',
    '@nuxt/content',
    '@nuxt/eslint',
    '@nuxt/hints',
    '@nuxt/image',
    '@nuxt/scripts',
    '@nuxt/test-utils',
    '@nuxt/ui'
  ],

  // Configuración de CSS
  css: ['~/assets/css/main.css'],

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
    typeCheck: true
  },

  // Configuración de Tailwind
  tailwindcss: {
    cssPath: '~/assets/css/main.css',
    configPath: 'tailwind.config',
    exposeConfig: false,
    injectPosition: 0,
    viewer: true
  }
})