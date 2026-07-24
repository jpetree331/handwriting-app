import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Dev port 5179 — unclaimed in the house registry (5173/5174/5178 taken).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5179,
    strictPort: true,
  },
})
