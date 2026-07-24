import { useState } from 'react'
import { ControlBar } from './components/ControlBar'
import { WriteStage } from './components/WriteStage'
import { FontSwatches } from './components/FontSwatches'

export default function App() {
  const [penColor, setPenColor] = useState('#1f1a17')
  const [penSize, setPenSize] = useState(8)

  return (
    <div className="app">
      <ControlBar
        penColor={penColor}
        penSize={penSize}
        onPenColor={setPenColor}
        onPenSize={setPenSize}
      />
      <main className="stage-area">
        <WriteStage />
        <FontSwatches />
      </main>
    </div>
  )
}
