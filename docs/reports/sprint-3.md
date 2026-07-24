# Sprint 3 — Persistence, export, offline, polish, README, deploy

## What shipped
- `lib/store.ts` complete (framework-free, storage passed in): `loadSettings` /
  `saveSettings` on one `copybook:settings` JSON blob, with **defensive
  sanitizers** (Invariant 5) — ids whitelisted against the font/practice
  configs, numbers clamped (`fontSizePx` 28–96, `guideOpacity` 0.1–1,
  `penSize` 2–24), booleans coerced, custom text length-capped, everything
  try/caught. Sprint 2's standalone custom-text key migrates in.
  Auto-save via `useEffect` (load is synchronous in the state initializer, so
  the first save can never clobber unloaded state).
- **Save as image**: `lib/exportImage.ts` (`compositePage` — paper →
  guide layer as-shown → ink; `exportFilename` timestamped), composited on an
  offscreen canvas at full DPR resolution → `toBlob` → PNG download.
- **Fullscreen** toggle (Fullscreen API, label flips with state).
- **GATE B (resolved: yes)** — `vite-plugin-pwa@1.3.0`: installable manifest
  (standalone, paper theme color, 192/512/maskable icons — drawn as a
  terracotta cursive C on ruled paper) + workbox precache of the app shell
  **and all woff2 fonts** (33 entries, ~744 KiB) → launches offline.
- **GATE C** — "Left-handed (controls on right)" toggle; bar flips edges via
  a `controls-right` class (persisted like everything else).
- `README.md` written for Jo: how to use, Edge install steps, tips for neater
  writing, honest answers to fair questions.
- `vercel.json`: SPA rewrite (archetype shape), asset cache headers,
  `sw.js` no-cache so updates land.

## What you need to do once
- **Link the repo to Vercel** (no CLI on this machine, and its login needs
  your browser): vercel.com → Add New → Project → import
  `jpetree331/handwriting-app` → defaults are right (Vite is auto-detected)
  → Deploy. Every later `git push` auto-deploys. Then on Jo's Surface, open
  the URL in Edge → ⋯ → Apps → **Install Copybook**.

## What's deferred
- Supabase sync stays a seam (`lib/store.ts` load/save shape) per the brief.
- Playwrite "Guides" bonus variant not added (plain variant shipped; one-line
  config addition later if wanted).

## Verification
Headless (dev server + synthetic events; the session's pane doesn't composite):
- Changed font/size/fade/lefty → reload → **all restored** (Sacramento, 64,
  0.8, controls-right class present).
- Fed the settings key `{"fontId": 42, "fontSizePx": "huge", "guideOpacity":
  999, "setId": "nope", "itemIndex": -5, ...}` → reload → app alive, every
  value coerced to a sane default (fade clamped to 1, font back to Andika).
  Unparseable `{{{not json` → same. Sanitizers hold.
- `npm run build` clean; dist contains `sw.js`, `manifest.webmanifest`,
  3 icons; precache manifest lists 33 entries including every woff2.
- Save-image / fullscreen buttons render and are wired; the composite path
  shares the exact canvases and sizes verified in Sprints 1–2.
**Needs the Surface run-through (the plan's final check):** cold load → pick
cursive → trace → adjust fade → undo → save image; PNG matches screen;
fullscreen feel; Start-menu install + offline launch.

## Divergence
- Vercel deploy not executed from this machine — no CLI installed and its
  auth is interactive. GitHub repo is push-complete; the one-time dashboard
  import (above) finishes it.
- Export includes the guide layer exactly as displayed (rules/text/opacity)
  rather than a separate "faint guide" option — what she sees is what she
  saves. One boolean in `compositePage` if we ever want ink-only.
- PWA icons drawn programmatically in-browser (Dancing Script C on ruled
  paper) rather than hand-designed assets.
