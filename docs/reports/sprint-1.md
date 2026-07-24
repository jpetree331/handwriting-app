# Sprint 1 — The pen engine

## What shipped
- `lib/ink.ts` (framework-free, Invariant 1): `Point = [x, y, pressure]`,
  `Stroke { points, color, size }`, `clientToCanvas`, `strokeToFill` via
  `getStroke(..., { size, thinning: 0.6, smoothing: 0.5, streamline: 0.5,
  simulatePressure: false })` (Invariant 2), `clearCanvas`, `renderInk`.
- `hooks/useInk.ts`: stroke model in refs (no React re-render per pointermove),
  native pointer listeners on the ink canvas:
  - `pointerdown` — palm rejection (pen seen ⇒ touch ignored, mouse allowed),
    single-active-pointer guard, `setPointerCapture` (wrapped in try/catch —
    capture is an optimization, not a requirement).
  - `pointermove` — `getCoalescedEvents()` for full pen sample rate, with a
    fallback when the list comes back empty (untrusted events / odd drivers).
  - `pointerup`/`pointercancel` — commit stroke, release capture.
  - Pressure guard: `pressure === 0` while `buttons` set → substitute 0.5.
  - Exposes `undo()`, `clear()`, `rerender()` (called on canvas resize, since
    resizing clears the backing store), `getStrokes()` (Sprint 3 export seam).
- `ControlBar` Undo/Clear now live; pen color swatches + width slider feed the
  next stroke (in-flight strokes keep their color/size).
- `WriteStage` refactored to take canvas refs as props; `App` owns refs and
  composes `useInk` + resize repaint.

## What you need to do once
- Nothing.

## What's deferred
- Guide layer + fonts on canvas (Sprint 2); persistence/export/PWA (Sprint 3).

## Verification
Headless (the session's browser pane never composited, so checks ran by
dispatching synthetic PointerEvents and counting inked pixels via
`getImageData`):
- Pen stroke with varying pressure → 1,921 inked pixels drawn.
- Touch stroke after a pen was seen → pixel count unchanged (palm rejection).
- Mouse stroke → draws (desktop testing path).
- Pen with `pressure: 0, buttons: 1` → draws (zero-pressure guard).
- Undo → exactly the last stroke's pixels removed; Clear → 0 pixels.
- `npm run build` clean.
**Still needs the real Surface pen:** smoothness/pressure feel at speed,
palm-on-glass while writing, touch-scroll suppression. First minutes of Jo's
(or Jess's) hands-on run is the true verify.

## Divergence
- Synthetic-event testing exposed two hardening gaps, fixed in this sprint:
  `getCoalescedEvents()` can return an empty array (fallback added — real pens
  always deliver ≥1, but cheap insurance), and `setPointerCapture` can throw
  for pointers the browser doesn't track (now try/caught).
- Strokes live in refs rather than React state (plan said "owns strokes" —
  interpreted as the hook owning the model; state-per-move would re-render
  React 120×/sec for no benefit).
