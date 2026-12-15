// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

const developmentBackend = {
  target: 'https://localhost:44329',
  changeOrigin: true,
  secure: false,
}

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  app: {
    head: {
      link: [{ rel: 'icon', type: 'image/x-icon', sizes: '16x16 32x32 48x48', href: '/favicon.ico?v=3' }],
    },
  },
  devtools: { enabled: true },
  css: [
    './app/assets/css/main.css',
    '@vue-flow/core/dist/style.css',
    '@vue-flow/core/dist/theme-default.css'
  ],
  vite: {
    plugins: [tailwindcss()],
    server: {
      proxy: {
        '^/api(?:/|$)(?!_nuxt_icon(?:/|$))': developmentBackend,
        '/uploads': developmentBackend,
      },
    },
  },
  modules: ['@nuxt/ui'],
  ssr: false,
  colorMode: {
    preference: 'light',
    fallback: 'light',
  },
  runtimeConfig: {
    public: {
      apiBase: '',
      googleMapsApiKey: '',
    },
  },
})
