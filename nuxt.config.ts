import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  ssr: false,
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [
      tailwindcss()
    ]
  },
  nitro: {
    preset: process.env.NITRO_PRESET || 'cloudflare-pages',
    cloudflare: {
      nodeCompat: true
    }
  },
  runtimeConfig: {
    databaseUrl: process.env.DATABASE_URL || '',
    backupApiKey: process.env.BACKUP_API_KEY || '',
    gsheetWebhookUrl: process.env.GSHEET_WEBHOOK_URL || '',
    googleClientId: process.env.GOOGLE_CLIENT_ID || '',
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    authSecret: process.env.AUTH_SECRET || '',
    allowedGoogleEmail: process.env.ALLOWED_GOOGLE_EMAIL || 'spindounit7gresik@gmail.com',
    public: {
      appName: 'SIKUTA GEN 1'
    }
  },
  app: {
    pageTransition: { name: 'page-fade', mode: 'out-in' },
    head: {
      title: 'SIKUTA GEN 1 - Warehouse Management Spindo',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover' },
        { name: 'description', content: 'Sistem Informasi Pergudangan & Supply Chain PT Steel Pipe Industry of Indonesia Tbk' },
        { name: 'theme-color', content: '#ffffff' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
        { name: 'apple-mobile-web-app-title', content: 'SIKUTA' },
        { name: 'mobile-web-app-capable', content: 'yes' }
      ],
      link: [
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'icon', type: 'image/png', href: '/icon-192.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap' }
      ]
    }
  }
})
