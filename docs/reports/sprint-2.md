# Sprint 2 — Guide layer, font picker, practice content

## What shipped
- `lib/guides.ts` (framework-free): `layoutText` word-wraps to width (explicit
  newlines respected) using real per-font canvas metrics
  (`actualBoundingBoxAscent/Descent` of "Hg", x-height off "x", safe ratio
  fallbacks), returns per-line baseline + ascender / dashed midline / faint
  descender rule Ys; `renderGuide` draws rules then gray trace text with
  `guideOpacity`, `showRules` / `showText` independent.
- `hooks/useGuide.ts`: awaits `document.fonts.load(...)` + `document.fonts.ready`
  before measuring/drawing (the FONT-LOAD GOTCHA — canvas silently falls back
  to a default face otherwise), repaints on font/size/text/opacity/toggle
  change and on canvas resize (`resizeTick`).
- `config/practice.ts`: pangrams, lowercase/uppercase/tricky-pairs letters,
  digits + tens, common words / days / months, short original lines (plus one
  public-domain Dickinson line). Custom-text sentinel set.
- `lib/store.ts` started early (full persistence is Sprint 3): `Settings` type
  + defaults, defensive `loadCustomText`/`saveCustomText` (type-checked,
  length-capped, try/caught — Invariant 5) with storage passed in
  (Node-testable).
- `ControlBar`: practice-set dropdown + Prev/Next with item label and n/N,
  custom textarea, font picker grouped Print/Cursive, font-size slider
  (28–96), guide fade slider, ruled-lines + trace-text toggles. App state
  consolidated into one `Settings` object + `update(patch)` — Sprint 3
  persistence drops in behind it.
- Sprint 0 `FontSwatches` verification aid removed (guide text supersedes it).

## What you need to do once
- Nothing.

## What's deferred
- Full settings persistence, PNG export, PWA, fullscreen, lefty mirror,
  README, deploy (Sprint 3).

## Verification
Headless (synthetic events + `getImageData`, since the session's browser pane
doesn't composite):
- Guide paints rules + Andika text (26,005 px); switching the picker to
  Dancing Script repaints differently (14,437 px) — the face really loads.
- Trace-text off leaves only rules (7,340 px); rules off too → 0 px; toggles
  independent.
- 24-word custom text wraps to multiple guide lines (painted extent maxY
  154 → 238); short text shrinks back; custom text found in
  `localStorage['copybook:customText']` after typing.
- `npm run build` clean.
**Needs eyes on the Surface:** ink-on-guide alignment (structurally guaranteed
— same rect, same DPR transform — but confirm visually), cursive
connectedness, opacity feel.

## Divergence
- `lib/store.ts` created one sprint early (type + custom-text persistence
  only) so custom text could persist now and App state lands in its final
  shape; full load/save + sanitizers still Sprint 3.
- Guide/rule colors read from the CSS tokens at paint time (in the hook, not
  lib) so theme stays single-source.
