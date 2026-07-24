# Copybook — Standing Brief

(Extracted from `Copybook_master_plan.md` — the full plan with sprint blocks
lives there. This file is the always-read contract.)

## Stack & environment
Vite 8.x + React 19 + TypeScript 5.x. Node 20+ LTS. Windows 11, repo at
`E:\git\Jo-Handwriting` (remote: github.com/jpetree331/handwriting-app).
Hand-written CSS + one `theme.css` token file — **no Tailwind, no component
library**. `perfect-freehand@1.2.3` (pinned). Dev server on **5179**.
Deploy to Vercel (SPA rewrite). No backend, no auth, no Supabase this phase.

## The autonomy clause (applies to every sprint)
Work autonomously to completion. Do not stop for confirmation on reversible
implementation choices — pick the sound default, note it in your report, keep
going. **Never** without flagging: change the locked stack, add Tailwind or a
component library, add a paid service or backend, or weaken a Sacred Invariant
below.

## The Recon → Build → Verify → Divergence contract
Every sprint: **RECON** (read before writing — existing files, the archetype
patterns, this brief), **BUILD**, **VERIFY** (run the listed checks; don't
skip), **DIVERGENCE** (report anywhere you departed from the plan and why).

## Sacred Invariants (do NOT break without flagging)
1. **`lib/` is framework-free.** `lib/ink.ts`, `lib/guides.ts`, `lib/store.ts` —
   pure TS, no React, no direct DOM. They take primitives / a
   `CanvasRenderingContext2D` passed in. State this in each file header.
   Effects live in hooks; composition in components.
2. **Real pressure, always.** Pass the pen's `e.pressure` into perfect-freehand
   with `simulatePressure: false`. Never fake pressure when a pen is present.
3. **These three make the pen usable on the Surface — treat as correctness bugs
   if wrong:**
   - `touch-action: none` on the ink canvas (stops scroll/zoom while writing).
   - **devicePixelRatio scaling** applied identically to both canvases (sharp
     ink, no pointer drift). Re-apply on resize.
   - **Palm rejection:** once a `pointerType === 'pen'` event is seen, ignore
     `pointerType === 'touch'`. Allow mouse (desktop testing).
4. **Config-driven, no branching.** Fonts live in `config/fonts.ts`, practice
   content in `config/practice.ts`. No per-font or per-item `if` chains in
   components.
5. **Defensive-load sanitizers** on everything read from `localStorage` —
   coerce bad/missing values to safe defaults so corrupt storage never
   white-screens the app.
6. **Fonts self-hosted + OFL.** No Google Fonts CDN hotlink (offline matters).
   Ship the OFL license.

## Sprint report convention
Write `docs/reports/sprint-N.md`: `## What shipped / ## What you need to do
once / ## What's deferred / ## Verification`. Commit messages map 1:1 to
sprints, e.g. `Sprint 1: pen engine (pressure, DPR, palm rejection, undo)`.

## Schema (seam only — no implementation this phase)
If cloud sync is ever added: one `pages` table, `id uuid pk`,
`user_id uuid not null references auth.users(id)`, `strokes jsonb`,
`settings jsonb`, `created_at/updated_at timestamptz default now()`, RLS
`for all using (auth.uid() = user_id) with check (auth.uid() = user_id)`.
Do not build it now. Just keep `lib/store.ts` shaped so a sync backend could
drop in behind it.
