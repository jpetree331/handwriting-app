// Framework-free. Unit-testable given any CanvasRenderingContext2D-shaped
// object (Invariant 1): no React, no DOM lookups — the measuring/drawing
// context is passed in.

export type GuideLine = {
  text: string
  x: number
  baselineY: number
  ascenderY: number // top rule
  midY: number // dashed x-height rule
  descenderY: number // faint bottom rule
}

export type GuideLayout = {
  lines: GuideLine[]
  fontFamily: string
  fontSizePx: number
  /** Total content height in CSS px — lets callers size/scroll if needed. */
  heightPx: number
}

export type LayoutOptions = {
  fontFamily: string
  fontSizePx: number
  widthPx: number
  ctx: CanvasRenderingContext2D
  marginX?: number
  marginY?: number
}

const cssFont = (sizePx: number, family: string) => `${sizePx}px "${family}"`

/**
 * Measure per-font vertical metrics off real glyphs, with safe fallbacks when
 * a context reports nothing useful (font not loaded yet, mock ctx in tests).
 */
function measureMetrics(ctx: CanvasRenderingContext2D, fontSizePx: number) {
  const capM = ctx.measureText('Hg')
  const xM = ctx.measureText('x')
  const ascent =
    capM.actualBoundingBoxAscent && capM.actualBoundingBoxAscent > 0
      ? capM.actualBoundingBoxAscent
      : fontSizePx * 0.75
  const descent =
    capM.actualBoundingBoxDescent && capM.actualBoundingBoxDescent > 0
      ? capM.actualBoundingBoxDescent
      : fontSizePx * 0.25
  const xHeight =
    xM.actualBoundingBoxAscent && xM.actualBoundingBoxAscent > 0
      ? xM.actualBoundingBoxAscent
      : ascent * 0.55
  return { ascent, descent, xHeight }
}

/**
 * Word-wrap `text` to `widthPx` in the given font and lay each line onto
 * handwriting guides (ascender / x-height / baseline / descender rules).
 * Explicit newlines in the text are respected.
 */
export function layoutText(text: string, opts: LayoutOptions): GuideLayout {
  const { fontFamily, fontSizePx, widthPx, ctx } = opts
  const marginX = opts.marginX ?? 40
  const marginY = opts.marginY ?? 32
  const maxWidth = Math.max(50, widthPx - marginX * 2)

  ctx.font = cssFont(fontSizePx, fontFamily)
  const { ascent, descent, xHeight } = measureMetrics(ctx, fontSizePx)
  // Room for the glyphs plus air between rows — cursive descenders need it.
  const lineHeight = (ascent + descent) * 1.6

  const wrapped: string[] = []
  for (const paragraph of text.split('\n')) {
    const words = paragraph.split(/\s+/).filter(Boolean)
    if (words.length === 0) {
      wrapped.push('')
      continue
    }
    let line = ''
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word
      if (line && ctx.measureText(candidate).width > maxWidth) {
        wrapped.push(line)
        line = word
      } else {
        line = candidate
      }
    }
    wrapped.push(line)
  }

  const lines: GuideLine[] = wrapped.map((lineText, i) => {
    const baselineY = marginY + ascent + i * lineHeight
    return {
      text: lineText,
      x: marginX,
      baselineY,
      ascenderY: baselineY - ascent,
      midY: baselineY - xHeight,
      descenderY: baselineY + descent,
    }
  })

  const last = lines[lines.length - 1]
  return {
    lines,
    fontFamily,
    fontSizePx,
    heightPx: last ? last.descenderY + marginY : marginY * 2,
  }
}

export type RenderGuideOptions = {
  guideColor: string
  ruleColor: string
  guideOpacity: number // 0..1, applied to the trace text
  showRules: boolean
  showText: boolean
  widthPx: number
}

/** Draw ruled lines first, then the gray trace text over them. */
export function renderGuide(
  ctx: CanvasRenderingContext2D,
  layout: GuideLayout,
  opts: RenderGuideOptions,
) {
  const { guideColor, ruleColor, guideOpacity, showRules, showText, widthPx } = opts

  if (showRules) {
    const left = 8
    const right = Math.max(left, widthPx - 8)
    for (const line of layout.lines) {
      // Solid ascender + baseline
      ctx.save()
      ctx.strokeStyle = ruleColor
      ctx.lineWidth = 1
      for (const y of [line.ascenderY, line.baselineY]) {
        ctx.beginPath()
        ctx.moveTo(left, y)
        ctx.lineTo(right, y)
        ctx.stroke()
      }
      // Dashed midline (x-height)
      ctx.setLineDash([6, 6])
      ctx.beginPath()
      ctx.moveTo(left, line.midY)
      ctx.lineTo(right, line.midY)
      ctx.stroke()
      // Faint descender
      ctx.setLineDash([])
      ctx.globalAlpha = 0.35
      ctx.beginPath()
      ctx.moveTo(left, line.descenderY)
      ctx.lineTo(right, line.descenderY)
      ctx.stroke()
      ctx.restore()
    }
  }

  if (showText) {
    ctx.save()
    ctx.font = cssFont(layout.fontSizePx, layout.fontFamily)
    ctx.fillStyle = guideColor
    ctx.globalAlpha = Math.min(1, Math.max(0, guideOpacity))
    ctx.textBaseline = 'alphabetic'
    for (const line of layout.lines) {
      if (line.text) ctx.fillText(line.text, line.x, line.baselineY)
    }
    ctx.restore()
  }
}
