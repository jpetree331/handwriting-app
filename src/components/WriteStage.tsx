import { useMemo, useRef, type RefObject } from 'react'
import { useCanvasDpr } from '../hooks/useCanvasDpr'
import './WriteStage.css'

type Props = {
  guideRef: RefObject<HTMLCanvasElement | null>
  inkRef: RefObject<HTMLCanvasElement | null>
  onCanvasesResized?: () => void
}

/**
 * The paper. Two stacked canvases in one coordinate space:
 *   guideCanvas (z0) — ruled lines + gray trace text (Sprint 2)
 *   inkCanvas   (z1) — the pen layer, receives pointer events
 */
export function WriteStage({ guideRef, inkRef, onCanvasesResized }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRefs = useMemo(() => [guideRef, inkRef], [guideRef, inkRef])

  useCanvasDpr(containerRef, canvasRefs, onCanvasesResized)

  return (
    <div className="write-stage" ref={containerRef}>
      <canvas className="guide-canvas" ref={guideRef} />
      <canvas className="ink-canvas" ref={inkRef} />
    </div>
  )
}
