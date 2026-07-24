// Framework-free. Unit-testable in plain Node (Invariant 1): no React, no DOM
// lookups — callers pass in primitives and a CanvasRenderingContext2D.
import { getStroke } from 'perfect-freehand'

export type Point = [x: number, y: number, pressure: number]

export type Stroke = {
  points: Point[]
  color: string
  size: number
}

/** Map a client-coordinate pointer position into CSS-pixel canvas space. */
export function clientToCanvas(
  rect: { left: number; top: number },
  clientX: number,
  clientY: number,
): [number, number] {
  return [clientX - rect.left, clientY - rect.top]
}

/**
 * Invariant 2: real pressure, always — the pen's own pressure drives thickness,
 * `simulatePressure: false`.
 */
export function strokeToFill(stroke: Stroke): number[][] {
  return getStroke(stroke.points, {
    size: stroke.size,
    thinning: 0.6,
    smoothing: 0.5,
    streamline: 0.5,
    simulatePressure: false,
  })
}

function fillOutline(ctx: CanvasRenderingContext2D, outline: number[][], color: string) {
  if (outline.length < 2) return
  const path = new Path2D()
  path.moveTo(outline[0][0], outline[0][1])
  for (let i = 1; i < outline.length; i++) {
    path.lineTo(outline[i][0], outline[i][1])
  }
  path.closePath()
  ctx.fillStyle = color
  ctx.fill(path)
}

/** Clear the whole canvas regardless of the current (DPR-scaled) transform. */
export function clearCanvas(ctx: CanvasRenderingContext2D) {
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  ctx.restore()
}

/** Repaint every committed stroke plus the in-flight one, if any. */
export function renderInk(
  ctx: CanvasRenderingContext2D,
  strokes: readonly Stroke[],
  current: Stroke | null,
) {
  clearCanvas(ctx)
  for (const stroke of strokes) {
    fillOutline(ctx, strokeToFill(stroke), stroke.color)
  }
  if (current) {
    fillOutline(ctx, strokeToFill(current), current.color)
  }
}
