# Copybook — Master Build Plan

A handwriting-practice / tracing app (a "gift app") for a friend on a Windows
Surface Pro + pen. She traces over grayed-out practice text in a font she picks
(print or cursive), on ruled handwriting guide lines, to make her writing neater.

Product/gift-app archetype. Local-first, no auth, no backend this phase.

## Locked decisions (do not relitigate)

- **Stack:** Vite 8.x + React 19 + TypeScript 5.x. No Tailwind — hand-written CSS
  with one `theme.css` token file. No component library. (House convention.)
- **Ink engine:** `perfect-freehand@1.2.3` (MIT, zero deps, real-pressure
  support). Pin exact.
- **Pointer Events**, not touch/mouse events — pen support (`pressure`, `tiltX/Y`)
  is native and first-class there.
- **All-canvas rendering.** Guide (ruled lines + gray trace text) and ink are two
  stacked `<canvas>` elements in one coordinate space. Not DOM text under a
  canvas — keeping the guide on a canvas makes coordinates line up exactly and
  makes PNG export a one-liner.
- **Fonts are OFL and self-hosted** (offline-capable on the tablet, redistributable).
  Print + cursive both required.
- **No backend this phase.** Settings + custom text in `localStorage`. A Supabase
  sync path is a *seam only, no implementation this phase*.
- **Dev port:** 5179 (unclaimed; house frontends sit on 5173/5174/5178).
- **Deploy:** Vercel SPA (archetype `vercel.json`). PWA/offline is a decision gate.

## Decision gates (resolve as noted; sound defaults chosen so nothing blocks)

- **⚠️ GATE A — product name.** Codename is *Copybook* (a copybook is literally the
  historical trace-over penmanship book). Fine to ship under that; swap the display
  string in `config/app.ts` if she'd rather name it herself. Does not block any sprint.
- **⚠️ GATE B — PWA / offline install (resolve before Sprint 3).** A Surface
  practice tool wants to work offline and launch like an app. Default: **yes**, add
  `vite-plugin-pwa` in Sprint 3 (installable + caches app shell and fonts). Cut it
  if you want to keep the first version dead simple.
- **⚠️ GATE C — handedness.** No code impact, but a lefty covers the guide as she
  writes. Default: add a "mirror controls to the right edge" toggle in Sprint 3 so
  the control bar isn't under her writing hand. Cheap; keep unless told otherwise.

## The font set (all OFL, all on Google Fonts → self-host)

Curated so they're *models worth copying*, not decorative. Self-host via
`@fontsource/*` where a package exists; otherwise drop `woff2` into
`public/fonts/` with `@font-face`. Commit the OFL license file.

**Print / regular**
- **Andika** — SIL literacy font, single-storey `a`, extremely legible. The
  clean-print exemplar.
- **Patrick Hand** — friendly print handwriting, single-storey `a`.
- **Kalam** — casual everyday print handwriting, a looser option.

**Cursive**
- **Playwrite** (pick one region, e.g. *Playwrite US Modern* or *Playwrite CA*) —
  a modern schoolbook cursive built specifically for handwriting curricula. A
  **"Guides"** variant exists that bakes guide lines into the glyphs; we draw our
  own ruled lines, so the plain variant is fine (offer Guides as a bonus option).
- **Dancing Script** — readable connected cursive.
- **Sacramento** — monoline, semi-connected; a gentle print→cursive bridge.

Wire these through `config/fonts.ts` (see invariants) — never branch per-font in
components. Adding/removing a font is a one-line config edit.

## How to run this plan

Paste each sprint block into Claude Code in order. Each is self-contained. Fable
works autonomously to completion per the standing brief, then writes a report to
`docs/reports/sprint-N.md`.

---

# STANDING BRIEF (save as `BUILD_BRIEF.md`)

## Stack & environment
Vite 8.x + React 19 + TypeScript 5.x. Node 20+ LTS. Windows 11, repo at
`E:\git\copybook`. Hand-written CSS + one `theme.css` token file — **no Tailwind,
no component library**. `perfect-freehand@1.2.3` (pinned). Dev server on **5179**.
Deploy to Vercel (SPA rewrite). No backend, no auth, no Supabase this phase.

## The autonomy clause (applies to every sprint)
Work autonomously to completion. Do not stop for confirmation on reversible
implementation choices — pick the sound default, note it in your report, keep
going. **Never** without flagging: change the locked stack, add Tailwind or a
component library, add a paid service or backend, or weaken a Sacred Invariant
below.

## The Recon → Build → Verify → Divergence contract
Every sprint: **RECON** (read before writing — existing files, the archetype
patterns, this brief), **BUILD**, **VERIFY** (run the listed checks; don't skip),
**DIVERGENCE** (report anywhere you departed from the plan and why).

## Sacred Invariants (do NOT break without flagging)
1. **`lib/` is framework-free.** `lib/ink.ts`, `lib/guides.ts`, `lib/store.ts` —
   pure TS, no React, no direct DOM. They take primitives / a `CanvasRenderingContext2D`
   passed in. State this in each file header. Effects live in hooks; composition
   in components.
2. **Real pressure, always.** Pass the pen's `e.pressure` into perfect-freehand
   with `simulatePressure: false`. Never fake pressure when a pen is present.
3. **These three make the pen usable on the Surface — treat as correctness bugs
   if wrong:**
   - `touch-action: none` on the ink canvas (stops scroll/zoom while writing).
   - **devicePixelRatio scaling** applied identically to both canvases (sharp ink,
     no pointer drift). Re-apply on resize.
   - **Palm rejection:** once a `pointerType === 'pen'` event is seen, ignore
     `pointerType === 'touch'`. Allow mouse (desktop testing).
4. **Config-driven, no branching.** Fonts live in `config/fonts.ts`, practice
   content in `config/practice.ts`. No per-font or per-item `if` chains in
   components.
5. **Defensive-load sanitizers** on everything read from `localStorage` — coerce
   bad/missing values to safe defaults so corrupt storage never white-screens the app.
6. **Fonts self-hosted + OFL.** No Google Fonts CDN hotlink (offline matters).
   Ship the OFL license.

## Sprint report convention
Write `docs/reports/sprint-N.md`: `## What shipped / ## What you need to do once /
## What's deferred / ## Verification`. Commit messages map 1:1 to sprints, e.g.
`Sprint 1: pen engine (pressure, DPR, palm rejection, undo)`.

## Schema (seam only — no implementation this phase)
If cloud sync is ever added: one `pages` table, `id uuid pk`,
`user_id uuid not null references auth.users(id)`, `strokes jsonb`, `settings jsonb`,
`created_at/updated_at timestamptz default now()`, RLS `for all using (auth.uid() =
user_id) with check (auth.uid() = user_id)`. Do not build it now. Just keep
`lib/store.ts` shaped so a sync backend could drop in behind it.

---

# PHASE 1 — MAKE IT WRITE

## Sprint 0 — Scaffold, tokens, canvas shell, fonts

### RECON
Read this brief. Confirm Node 20+, empty repo at `E:\git\copybook`.

### BUILD
- Scaffold Vite + React + TS. Pin versions in `package.json`; record the exact
  pinned versions in the sprint report.
- `src/theme.css` — design tokens only. Warm/bookish: paper `--bg` off-white,
  `--ink` near-black, `--guide` light gray (with a `--guide-opacity` token),
  `--rule` faint blue for ruled lines, one accent. Fonts for UI chrome:
  IBM Plex Mono / a clean sans (house palette). No Tailwind.
- Self-host the font set (see plan). `config/fonts.ts`:
  `{ id, label, family, category: 'print' | 'cursive' }[]`. Load `@fontsource/*`
  (or `@font-face` from `public/fonts/`). Commit `OFL.txt`.
- App shell: a full-bleed `<WriteStage>` (the paper) + a `<ControlBar>` (empty
  buttons/sliders wired to state, no behavior yet). Landscape-first, responsive to
  both orientations, large touch targets.
- `components/WriteStage.tsx`: two stacked `<canvas>` — `guideCanvas` (z0),
  `inkCanvas` (z1, receives pointer events). A `useCanvasDpr` hook sets
  `canvas.width = cssW*dpr; height = cssH*dpr; style set in CSS px; ctx.scale(dpr,dpr)`
  for **both**, and re-runs via `ResizeObserver`. `inkCanvas` CSS:
  `touch-action: none`.

### VERIFY (do this, don't skip)
- `npm run dev` serves on 5179; app loads, no console errors.
- Each configured font renders in a swatch (proves self-hosting works offline —
  test with network throttled to offline).
- Resize / rotate the window: both canvases stay sharp and same-sized (DPR + resize
  correct). Log `devicePixelRatio` to confirm scaling ran.

---

## Sprint 1 — The pen engine (the hard part)

### RECON
Read `WriteStage`, the DPR hook, and Invariants 1–3. Read the perfect-freehand
README rendering section.

### BUILD
- `lib/ink.ts` (framework-free): stroke type `Point = [x, y, pressure]`,
  `Stroke = { points: Point[]; color: string; size: number }`;
  `clientToCanvas(rect, clientX, clientY)` → CSS-px point; `strokeToFill(stroke)`
  using `getStroke(points, { size, thinning: 0.6, smoothing: 0.5, streamline: 0.5,
  simulatePressure: false })` → returns a fillable polygon (as `Path2D` or point
  list). Header comment: "Framework-free. Unit-testable in plain Node."
- `hooks/useInk(inkCanvasRef)`: owns `strokes: Stroke[]` + `current: Stroke | null`.
  Pointer handlers on the ink canvas:
  - `pointerdown`: palm rejection (Invariant 3); `setPointerCapture(e.pointerId)`;
    start `current` with `[x, y, e.pressure || 0.5]`.
  - `pointermove`: if not drawing, bail. Iterate
    `e.getCoalescedEvents?.() ?? [e]` and push each `[x, y, pressure]` (captures
    the pen's full sample rate for smooth fast strokes). Re-render.
  - `pointerup`/`pointercancel`: commit `current` → `strokes`; release capture.
  - `renderInk()`: clear ink canvas, fill every committed stroke + `current`. At
    handwriting scale this is fine at 60fps.
  - Expose `undo()` (pop last stroke), `clear()`, and current pen `color` / `size`.
- Pressure guard: if `e.pressure === 0` while `e.buttons` is set (some hover
  frames report 0), substitute a mid value.
- `ControlBar`: pen color swatches, pen-width slider, **Undo**, **Clear** — now live.

### VERIFY
- On the Surface pen: strokes are smooth and pressure-variable (press harder →
  thicker). Fast strokes stay smooth (coalesced events working).
- Resting a palm on the screen does **not** draw. Touch-scroll does not fire while
  the pen writes.
- Undo removes exactly the last stroke; Clear empties the canvas; both re-render
  cleanly. Mouse works for desktop testing.

---

# PHASE 2 — MAKE IT PRACTICE

## Sprint 2 — Guide layer, font picker, practice content

### RECON
Read `lib/ink.ts`, `config/fonts.ts`, the guide canvas. Note Invariant 4 (config,
no branching) and the **font-load gotcha** below.

### BUILD
- `lib/guides.ts` (framework-free): `layoutText(text, { fontFamily, fontSizePx,
  widthPx, ctx })` → word-wraps to width and returns lines with their `baselineY`,
  plus per-line ruled-line Ys (ascender, dashed midline/x-height, baseline, faint
  descender). `renderGuide(ctx, layout, { guideColor, guideOpacity, showRules,
  showText })`: draw ruled lines first, then (if `showText`) `ctx.fillStyle =
  guideColor` + `ctx.font = \`${size}px "${family}"\`` + `fillText` per line.
- **FONT-LOAD GOTCHA (call out in report):** canvas silently uses a fallback font
  until the face is loaded. Before drawing the guide, `await
  document.fonts.load(\`${size}px "${family}"\`)` then `await document.fonts.ready`.
  Re-render the guide on font/size/text change.
- `config/practice.ts`: preset sets — pangrams ("The quick brown fox…", "Sphinx of
  black quartz, judge my vow"), lowercase `a–z`, uppercase `A–Z`, digits `0–9`,
  common-words list, and a few **public-domain / original** short lines (avoid
  copyrighted quotes). Plus a **custom text** entry (textarea → localStorage).
- `ControlBar` gains: font picker **grouped by category** (Print / Cursive), font
  size slider, **guide opacity** slider, **ruled-lines** toggle, **guide-text**
  toggle (blank ruled paper = freehand mode), practice-item dropdown, custom-text
  field, and **Next / Prev**.

### VERIFY
- Pick each font → guide text redraws in that font (not a fallback); cursive
  fonts show connected letters.
- Trace over the gray text with the pen: ink lands exactly on the guide (no offset
  — DPR path correct). Opacity slider fades the guide; ruled-lines and guide-text
  toggles work independently.
- Long paragraph wraps to the writing width; ruled lines sit correctly under every
  wrapped line. Custom text persists across reload.

---

# PHASE 3 — MAKE IT NICE

## Sprint 3 — Persistence, export, offline, polish, README, deploy

### RECON
Read `lib/store.ts` stubs, Invariant 5 (sanitizers), Gates B and C.

### BUILD
- `lib/store.ts` (framework-free): load/save settings (font, size, guide opacity,
  pen color/width, ruled/guide toggles, last practice item, custom text) to
  `localStorage` with **defensive sanitizers** (clamp numbers, whitelist ids,
  coerce junk → defaults). Auto-save via a `useEffect` gated on an `isLoaded` flag.
- **Save as image:** composite offscreen canvas — white bg → (optional faint
  guide) → ink → `toBlob` → download PNG. Button in `ControlBar`.
- **Fullscreen** toggle (Fullscreen API) for distraction-free practice.
- **GATE B:** if PWA approved, add `vite-plugin-pwa` (installable manifest +
  offline caching of app shell and fonts). Icons in `public/`.
- **GATE C:** "controls on right edge" toggle for left-handers.
- `README.md` **written for the recipient** (house style): one-line thesis, "How to
  use it", "Tips for neater writing", "Honest answers to fair questions". Not dev docs.
- `vercel.json` (archetype SPA rewrite). Deploy.

### VERIFY
- Settings survive reload; feeding garbage into a localStorage key does not crash
  the app (sanitizers hold).
- Saved PNG matches what's on screen. Fullscreen works on the Surface. If PWA on:
  installs to the Start menu and launches offline (fonts included).
- Full run-through on the Surface pen from a cold load: pick cursive font → trace a
  paragraph → adjust guide opacity → undo a stroke → save image. Smooth throughout.

---

## Notes carried throughout
- Keep chrome minimal and touch targets large — it's a tablet-first app.
- Everything OFL/self-hosted; no external calls at runtime.
- The sync/Supabase seam stays a seam — do not implement it.
