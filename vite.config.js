import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
const apiProxy = { '/api': 'http://localhost:5000' }

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    // Forward API calls to the Express backend during development.
    proxy: apiProxy,
  },
  preview: {
    // Used by share-tixhub-windows.bat: serves the built site and forwards /api to the backend.
    port: 4173,
    proxy: apiProxy,
    // Allow the temporary public link from Cloudflare Tunnel.
    allowedHosts: ['.trycloudflare.com'],
  },
})
