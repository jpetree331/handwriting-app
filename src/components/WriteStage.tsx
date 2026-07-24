import { useMemo, useRef, type RefObject } from 'react'
import { useCanvasDpr } from '../hooks/useCanvasDpr'
import './WriteStage.css'

export type WriteStageHandles = {
  guideRef: RefObject<HTMLCanvasElement | null>
  inkRef: RefObject<HTMLCanvasElement | null>
}

type Props = {
  onCanvasesResized?: () => void
  handles?: (h: WriteStageHandles) => void
}

/**
 * The paper. Two stacked canvases in one coordinate space:
 *   guideCanvas (z0) — ruled lines + gray trace text (Sprint 2)
 *   inkCanvas   (z1) — the pen layer, receives pointer events (Sprint 1)
 */
export function WriteStage({ onCanvasesResized, handles }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const guideRef = useRef<HTMLCanvasElement>(null)
  const inkRef = useRef<HTMLCanvasElement>(null)
  const canvasRefs = useMemo(() => [guideRef, inkRef], [])

  useCanvasDpr(containerRef, canvasRefs, onCanvasesResized)
  handles?.({ guideRef, inkRef })

  return (
    <div className="write-stage" ref={containerRef}>
      <canvas className="guide-canvas" ref={guideRef} />
      <canvas className="ink-canvas" ref={inkRef} />
    </div>
  )
}
