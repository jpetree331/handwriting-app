import { useCallback, useEffect, useRef, type RefObject } from 'react'
import { clientToCanvas, renderInk, type Point, type Stroke } from '../lib/ink'

export type InkApi = {
  undo: () => void
  clear: () => void
  rerender: () => void
  getStrokes: () => readonly Stroke[]
}

/**
 * Owns the stroke model and the pointer lifecycle on the ink canvas.
 * Strokes live in refs, not state — rendering is imperative (canvas), and we
 * don't want a React re-render per pointermove.
 */
export function useInk(
  inkRef: RefObject<HTMLCanvasElement | null>,
  pen: { color: string; size: number },
): InkApi {
  const strokesRef = useRef<Stroke[]>([])
  const currentRef = useRef<Stroke | null>(null)
  const lastClearedRef = useRef<Stroke[] | null>(null)
  const activePointerRef = useRef<number | null>(null)
  const activePointerTypeRef = useRef<string | null>(null)
  const penSeenRef = useRef(false)
  const penRef = useRef(pen)
  penRef.current = pen

  const rerender = useCallback(() => {
    const ctx = inkRef.current?.getContext('2d')
    if (ctx) renderInk(ctx, strokesRef.current, currentRef.current)
  }, [inkRef])

  useEffect(() => {
    const canvas = inkRef.current
    if (!canvas) return

    // Invariant 3, palm rejection: once a pen is seen, touch never draws.
    // Mouse stays allowed for desktop testing.
    const rejected = (e: PointerEvent) =>
      e.pointerType === 'touch' && penSeenRef.current

    // Some hover/first frames report pressure 0 while the tip is down.
    const guardedPressure = (e: PointerEvent) =>
      e.pressure === 0 && e.buttons !== 0 ? 0.5 : e.pressure || 0.5

    const toPoint = (rect: DOMRect, e: PointerEvent): Point => {
      const [x, y] = clientToCanvas(rect, e.clientX, e.clientY)
      return [x, y, guardedPressure(e)]
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'pen') penSeenRef.current = true
      if (rejected(e)) return
      if (activePointerRef.current !== null) {
        // A palm can land before the pen has ever been seen and claim the
        // canvas. The pen always wins: discard the touch "stroke" (it was a
        // palm, not writing) and let the pen take over.
        if (e.pointerType === 'pen' && activePointerTypeRef.current === 'touch') {
          currentRef.current = null
        } else {
          return
        }
      }
      activePointerRef.current = e.pointerId
      activePointerTypeRef.current = e.pointerType
      try {
        canvas.setPointerCapture(e.pointerId)
      } catch {
        // Capture is an optimization (keeps strokes alive off-canvas); a
        // pointer the browser won't capture still draws fine.
      }
      const rect = canvas.getBoundingClientRect()
      currentRef.current = {
        points: [toPoint(rect, e)],
        color: penRef.current.color,
        size: penRef.current.size,
      }
      rerender()
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerId !== activePointerRef.current || !currentRef.current) return
      const rect = canvas.getBoundingClientRect()
      // Coalesced events carry the pen's full sample rate — without them fast
      // strokes turn to chords. Can come back empty (untrusted events, odd
      // drivers), so fall back to the event itself.
      const coalesced = e.getCoalescedEvents?.()
      const events = coalesced && coalesced.length > 0 ? coalesced : [e]
      for (const ev of events) {
        currentRef.current.points.push(toPoint(rect, ev))
      }
      rerender()
    }

    const endStroke = (e: PointerEvent) => {
      if (e.pointerId !== activePointerRef.current) return
      if (currentRef.current) {
        strokesRef.current.push(currentRef.current)
        currentRef.current = null
      }
      activePointerRef.current = null
      activePointerTypeRef.current = null
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId)
      }
      rerender()
    }

    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', endStroke)
    canvas.addEventListener('pointercancel', endStroke)
    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', endStroke)
      canvas.removeEventListener('pointercancel', endStroke)
    }
  }, [inkRef, rerender])

  const undo = useCallback(() => {
    if (strokesRef.current.length === 0 && lastClearedRef.current) {
      // Undo brings back a cleared page — Clear is forgivable.
      strokesRef.current = lastClearedRef.current
      lastClearedRef.current = null
    } else {
      strokesRef.current.pop()
    }
    rerender()
  }, [rerender])

  const clear = useCallback(() => {
    if (strokesRef.current.length > 0) {
      lastClearedRef.current = strokesRef.current
    }
    strokesRef.current = []
    currentRef.current = null
    rerender()
  }, [rerender])

  const getStrokes = useCallback(() => strokesRef.current as readonly Stroke[], [])

  return { undo, clear, rerender, getStrokes }
}
