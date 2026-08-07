import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Self-hosted OFL fonts (Invariant 6 — no CDN, offline-capable).
import '@fontsource/andika'
import '@fontsource/patrick-hand'
import '@fontsource/kalam'
import '@fontsource/caveat'
import '@fontsource/gochi-hand'
import '@fontsource/playwrite-us-modern'
import '@fontsource/playwrite-it-moderna'
import '@fontsource/dancing-script'
import '@fontsource/sacramento'
import '@fontsource/grand-hotel'
import '@fontsource/great-vibes'
import '@fontsource/allura'
import '@fontsource/alex-brush'
import '@fontsource/mr-dafoe'
import '@fontsource/yellowtail'
import '@fontsource/homemade-apple'
import '@fontsource/la-belle-aurore'
import '@fontsource/ibm-plex-mono'

import './theme.css'
import './app.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
