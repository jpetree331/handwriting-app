# Sprint 4 — Jo's requests + review fixes

## What shipped
**Jo's three requests:**
- **Saved paragraphs.** "My own text" gains **Save to my list** — the text
  becomes an item in a new **Saved** practice set (auto-labeled from its first
  words), browsable with the existing ‹ › nav, two-tap deletable, capped at 50,
  duplicate-guarded, persisted in the settings blob with full sanitizing
  (junk entries dropped, bad ids regenerated, index clamped). Saving jumps to
  the Saved set so she sees it land.
- **Top toolbar.** Undo / Clear / Save image / Fullscreen moved out of the
  sidebar into a slim floating icon strip (hand-rolled SVGs, 44px hit targets,
  centered over the paper so left-handed mirror doesn't matter).
- **More handwriting styles.** 11 new OFL faces (all @fontsource 5.3.0,
  pinned, self-hosted): Caveat, Gochi Hand (print); Playwrite IT Moderna
  ("Playwrite Italic (BFH-style)" — the open equivalent of Barchowsky Fluent
  Handwriting), Grand Hotel (cursive); Great Vibes, Allura, Alex Brush,
  Mr Dafoe, Yellowtail, Homemade Apple, La Belle Aurore (new **Signature &
  fancy** group). Jo's named marketplace fonts are personal-use-licensed and
  can't be redistributed from a public repo — these are the open twins of each
  requested style, per Jess's decision. Font picker is now category-driven
  (`FONT_CATEGORIES`), OFL.txt regenerated for all 18 packages.

**Review fixes from the verification pass:**
- Clear is a two-tap confirm ("Sure?", 3s timeout) **and** Undo restores a
  cleared page (snapshot kept until the next clear).
- Guide overflow is no longer silent: when text runs past the bottom, the
  guide layer draws "▼ N more lines below — try a smaller size".
- Palm-before-pen fixed: a touch that claims the canvas before any pen was
  seen gets discarded the moment a pen arrives; the pen takes over.
- `beforeunload` guard when unsaved strokes exist.
- Polish: `--muted` token for readable labels (was guide-gray at ~2.9:1),
  checkbox rows at the 44px touch target, resize log dev-gated, `APP_TAGLINE`
  removed. (`.cb-button:disabled` CSS flagged as dead last review is now live
  again — the Save button uses it.)
- README updated for Jo: saved list, toolbar, new font groups, the
  "finish your page before rotating" tip, and an honest answer about why her
  named fonts became lookalikes.

## What you need to do once
- Nothing — push auto-deploys via the Vercel link you made. Jo's installed
  app picks the update up on next launch with a connection.

## What's deferred
- Rotate-mid-page ink reflow (accepted design constraint, README-noted).
- Pen-eraser-end and barrel-button behaviors (both currently draw).
- Supabase sync stays a seam.

## Verification
Headless (dev server, synthetic events, pixel counts; npm run build clean,
PWA precache now 58 entries / ~1.4 MB incl. all fonts):
- All 11 new fonts load via `document.fonts.check` = true; **zero external
  requests**; picker shows 3 optgroups / 17 fonts.
- Save flow: save → savedTexts=1, jumps to Saved, label "The rain in Spain…";
  duplicate text → button disabled "Already saved"; delete asks
  "Delete this one?" then removes exactly one.
- Clear: first tap arms (pixels unchanged, label "Sure?"), second tap clears
  to 0, **Undo restores all 932 stroke pixels**.
- Palm-before-pen: touch claims canvas first, pen arrives and draws anyway.
- Overflow: 96px long text → indicator text measured in the bottom-right
  strip (1,961 px) once canvas metrics are real (frozen-pane artifact stubbed).
- Sanitizer: `savedTexts` fed `[{id:5,text:42},"junk",{text:"ok"},{id:<200
  chars>,text:"ok"},null]` → app alive, 2 valid entries with clean ids,
  itemIndex clamped.
- `npm audit fix` applied (3 build-time-only advisories → 0).

## Divergence
- Skipped the architect-agent phase of the feature-dev workflow: the four
  design decisions were made explicitly by Jess (lookalikes, saved-list
  design, toolbar placement, bundling review fixes) and the codebase is
  single-author-known; agents would have added cost, not insight.
- Kept `.cb-button:disabled` styles the earlier review called dead — they're
  load-bearing for the new Save button states.
