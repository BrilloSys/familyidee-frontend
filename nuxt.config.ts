// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: [
    './app/assets/css/main.css', 
    '@vue-flow/core/dist/style.css',
    '@vue-flow/core/dist/theme-default.css'
  ],
  vite: {
    plugins: [
      tailwindcss(),
    ],
  },
  modules: ['@nuxt/ui'],
  ssr: false, // force SPA (CSR)

    routeRules: {
    '/api/**': {
      proxy: 'https://familyidee-bchae7bfbed4b8fa.southafricanorth-01.azurewebsites.net/api/**'
    }
  },
  colorMode: {
    preference: 'light',
    fallback: 'light',
  },
runtimeConfig: {
  public: {
    apiBase: 'https://localhost:44329', 
  },
},
  nitro: {
    preset: 'static'
  }
})
