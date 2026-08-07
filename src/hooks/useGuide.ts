import { useEffect, type RefObject } from 'react'
import { clearCanvas } from '../lib/ink'
import { layoutText, renderGuide } from '../lib/guides'

type GuideOptions = {
  fontFamily: string
  fontSizePx: number
  text: string
  guideOpacity: number
  showRules: boolean
  showText: boolean
  /** Bumped by the resize callback — canvas resizing wipes the backing store. */
  resizeTick: number
}

/**
 * Paints the guide canvas: ruled lines + gray trace text.
 *
 * FONT-LOAD GOTCHA: canvas `fillText` silently uses a fallback face until the
 * font is actually loaded, so we `document.fonts.load(...)` (which also
 * triggers the fetch for as-yet-unused faces) and await readiness before
 * measuring or drawing, then re-render on every font/size/text change.
 */
export function useGuide(guideRef: RefObject<HTMLCanvasElement | null>, opts: GuideOptions) {
  const { fontFamily, fontSizePx, text, guideOpacity, showRules, showText, resizeTick } = opts

  useEffect(() => {
    let cancelled = false

    const paint = async () => {
      try {
        await document.fonts.load(`${fontSizePx}px "${fontFamily}"`)
        await document.fonts.ready
      } catch {
        // Metrics fall back to safe ratios in layoutText; draw anyway.
      }
      if (cancelled) return
      const canvas = guideRef.current
      const ctx = canvas?.getContext('2d')
      if (!canvas || !ctx) return

      const rect = canvas.getBoundingClientRect()
      const widthPx = rect.width
      const heightPx = rect.height
      const styles = getComputedStyle(document.documentElement)
      const guideColor = styles.getPropertyValue('--guide').trim() || '#9a938a'
      const ruleColor = styles.getPropertyValue('--rule').trim() || '#a8c3dc'

      clearCanvas(ctx)
      const layout = layoutText(text, { fontFamily, fontSizePx, widthPx, ctx })
      renderGuide(ctx, layout, {
        guideColor,
        ruleColor,
        guideOpacity,
        showRules,
        showText,
        widthPx,
      })

      // The page doesn't scroll — say so when text runs off the bottom
      // instead of silently hiding it.
      const hidden = layout.lines.filter((l) => l.ascenderY >= heightPx).length
      if (hidden > 0) {
        ctx.save()
        ctx.font = '12px "IBM Plex Mono", monospace'
        ctx.fillStyle = guideColor
        ctx.textAlign = 'right'
        ctx.textBaseline = 'bottom'
        ctx.fillText(
          `▼ ${hidden} more line${hidden === 1 ? '' : 's'} below — try a smaller size`,
          widthPx - 12,
          heightPx - 8,
        )
        ctx.restore()
      }
    }

    void paint()
    return () => {
      cancelled = true
    }
  }, [guideRef, fontFamily, fontSizePx, text, guideOpacity, showRules, showText, resizeTick])
}
