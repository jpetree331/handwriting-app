# Sprint 0 — Scaffold, tokens, canvas shell, fonts

## What shipped
- Vite + React + TS scaffold, hand-written (no template), versions pinned exact:
  **vite 8.1.5, react/react-dom 19.2.8, typescript 5.9.3,
  @vitejs/plugin-react 6.0.4, perfect-freehand 1.2.3, @fontsource/* 5.3.0**.
  Dev server locked to port **5179** (`strictPort`).
- `src/theme.css` — tokens only. Warm paper `--bg #f7f3ea`, near-black warm
  `--ink`, `--guide` gray + `--guide-opacity`, faint blue `--rule`, terracotta
  accent, IBM Plex Mono for chrome, `--touch-target: 44px`.
- All six practice fonts self-hosted via `@fontsource/*` (Andika, Patrick
  Hand, Kalam, Playwrite US Modern, Dancing Script, Sacramento) + IBM Plex
  Mono for UI. `OFL.txt` committed with per-font copyright lines + full OFL 1.1
  text. `config/fonts.ts` registry: `{ id, label, family, category }`.
- App shell: `<ControlBar>` (pen swatches + width slider wired to state;
  Undo/Clear present, disabled) + full-bleed `<WriteStage>` with stacked
  `guideCanvas` (z0) / `inkCanvas` (z1, `touch-action: none`).
- `useCanvasDpr` hook: backing store = css × dpr, `ctx.setTransform(dpr,…)`,
  re-applies via ResizeObserver, logs dpr, fires `onResize` callback (canvas
  clears on resize, so renderers repaint there).
- Landscape-first layout: control bar on left edge (Gate C mirror comes in
  Sprint 3); portrait media query moves it to a horizontal top strip.
- `<FontSwatches>` overlay — Sprint 0 verification aid, replaced in Sprint 2.
- `BUILD_BRIEF.md` extracted from the master plan; `.claude/launch.json` for
  the dev server.

## What you need to do once
- Nothing yet. (Vercel link comes in Sprint 3.)

## What's deferred
- All pen behavior (Sprint 1), guide layer + practice content (Sprint 2),
  persistence/PWA/export/deploy (Sprint 3).

## Verification
- `npm run build` clean (tsc + vite). `npm run dev` serves on 5179; console
  free of errors/warnings apart from the React DevTools info line.
- All 7 fonts confirmed loaded via `document.fonts.check(...)` → true for each;
  6 swatch rows render; `performance.getEntriesByType('resource')` shows
  **zero non-localhost requests** — self-hosting holds offline.
- `touch-action: none` confirmed via computed style on the ink canvas.
- **Caveat:** this session's embedded browser pane never composited frames, so
  the resize/rotate + sharpness check couldn't be eyeballed. Confirmed instead:
  DPR hook runs (logs), ResizeObserver wired; a probe showed even a fresh RO
  does not fire in the frozen pane, i.e. the 0×0 initial sizing seen headless is
  a pane artifact — the queued RO callback sizes canvases as soon as real
  rendering starts. Re-check visually in Sprint 1 pen testing.

## Divergence
- Repo lives at `E:\git\Jo-Handwriting` (remote `handwriting-app`), not the
  plan's `E:\git\copybook` — built where the plan file (and Jess's remote)
  actually is.
- TypeScript pinned **5.9.3**: npm `latest` is now the 7.0 (native) line; the
  brief locks 5.x, so 5.x it is.
- Playwrite available as static `@fontsource/playwrite-us-modern` — no manual
  woff2 drop needed.
