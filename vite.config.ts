import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Dev port 5179 — unclaimed in the house registry (5173/5174/5178 taken).
export default defineConfig({
  plugins: [
    react(),
    // GATE B resolved: yes — installable from Edge, works offline on the
    // Surface (app shell + self-hosted fonts precached).
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,png,svg,ico}'],
      },
      manifest: {
        name: 'Copybook',
        short_name: 'Copybook',
        description: 'Handwriting practice — trace over guide text with your pen.',
        display: 'standalone',
        orientation: 'any',
        background_color: '#f7f3ea',
        theme_color: '#f7f3ea',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  server: {
    port: 5179,
    strictPort: true,
  },
})
