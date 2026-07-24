import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Self-hosted OFL fonts (Invariant 6 — no CDN, offline-capable).
import '@fontsource/andika'
import '@fontsource/patrick-hand'
import '@fontsource/kalam'
import '@fontsource/playwrite-us-modern'
import '@fontsource/dancing-script'
import '@fontsource/sacramento'
import '@fontsource/ibm-plex-mono'

import './theme.css'
import './app.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
