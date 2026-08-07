import { useEffect, useRef, type RefObject } from 'react'

/**
 * Sizes every given canvas to its container at devicePixelRatio resolution
 * (Invariant 3): backing store = css px × dpr, ctx transform scaled so all
 * drawing code works in CSS pixels. Re-applies on container resize/rotate.
 *
 * Note: setting canvas.width clears the canvas, so `onResize` fires after
 * every re-size — renderers must repaint there.
 */
export function useCanvasDpr(
  containerRef: RefObject<HTMLElement | null>,
  canvasRefs: ReadonlyArray<RefObject<HTMLCanvasElement | null>>,
  onResize?: () => void,
) {
  const onResizeRef = useRef(onResize)
  onResizeRef.current = onResize

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const apply = () => {
      const dpr = window.devicePixelRatio || 1
      const { width, height } = container.getBoundingClientRect()
      for (const ref of canvasRefs) {
        const canvas = ref.current
        if (!canvas) continue
        canvas.width = Math.round(width * dpr)
        canvas.height = Math.round(height * dpr)
        const ctx = canvas.getContext('2d')
        ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      if (import.meta.env.DEV) {
        console.log(
          `[copybook] canvases sized ${Math.round(width)}×${Math.round(height)} css px @ dpr=${dpr}`,
        )
      }
      onResizeRef.current?.()
    }

    apply()
    const ro = new ResizeObserver(apply)
    ro.observe(container)
    return () => ro.disconnect()
    // canvasRefs must be a stable array (create with useRef/useMemo in the caller)
  }, [containerRef, canvasRefs])
}
