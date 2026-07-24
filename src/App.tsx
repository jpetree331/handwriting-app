import { useCallback, useRef, useState } from 'react'
import { ControlBar } from './components/ControlBar'
import { WriteStage } from './components/WriteStage'
import { FontSwatches } from './components/FontSwatches'
import { useInk } from './hooks/useInk'

export default function App() {
  const [penColor, setPenColor] = useState('#1f1a17')
  const [penSize, setPenSize] = useState(8)

  const guideRef = useRef<HTMLCanvasElement>(null)
  const inkRef = useRef<HTMLCanvasElement>(null)
  const ink = useInk(inkRef, { color: penColor, size: penSize })

  const onCanvasesResized = useCallback(() => {
    ink.rerender()
  }, [ink])

  return (
    <div className="app">
      <ControlBar
        penColor={penColor}
        penSize={penSize}
        onPenColor={setPenColor}
        onPenSize={setPenSize}
        onUndo={ink.undo}
        onClear={ink.clear}
      />
      <main className="stage-area">
        <WriteStage guideRef={guideRef} inkRef={inkRef} onCanvasesResized={onCanvasesResized} />
        <FontSwatches />
      </main>
    </div>
  )
}
