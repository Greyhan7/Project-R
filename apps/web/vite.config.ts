import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Project R',
        short_name: 'R',
        theme_color: '#111111',
        background_color: '#111111',
        display: 'standalone',
        icons: [],
      },
    }),
  ],
  server: {
    proxy: {
      // apps/api (wrangler dev) 로 전달
      '/api': 'http://localhost:8787',
    },
  },
})
