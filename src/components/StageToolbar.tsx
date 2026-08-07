import { useEffect, useRef, useState } from 'react'
import './StageToolbar.css'

type Props = {
  onUndo: () => void
  onClear: () => void
  onSaveImage: () => void
  onToggleFullscreen: () => void
  isFullscreen: boolean
}

const ICON = {
  undo: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 5 3 10l5 5" />
      <path d="M3 10h11a6 6 0 0 1 0 12h-3" />
    </svg>
  ),
  clear: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
    </svg>
  ),
  save: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3v11M7 10l5 5 5-5" />
      <path d="M4 19h16" />
    </svg>
  ),
  fullscreen: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />
    </svg>
  ),
  exitFullscreen: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5" />
    </svg>
  ),
} as const

/**
 * Slim always-visible action strip at the top of the paper. Clear is a
 * two-tap confirm (and Undo can restore a cleared page besides).
 */
export function StageToolbar({
  onUndo,
  onClear,
  onSaveImage,
  onToggleFullscreen,
  isFullscreen,
}: Props) {
  const [confirmingClear, setConfirmingClear] = useState(false)
  const confirmTimer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(confirmTimer.current), [])

  const handleClear = () => {
    if (!confirmingClear) {
      setConfirmingClear(true)
      confirmTimer.current = window.setTimeout(() => setConfirmingClear(false), 3000)
      return
    }
    window.clearTimeout(confirmTimer.current)
    setConfirmingClear(false)
    onClear()
  }

  return (
    <div className="stage-toolbar">
      <button className="st-button" onClick={onUndo} title="Undo" aria-label="Undo">
        {ICON.undo}
        <span className="st-label">Undo</span>
      </button>
      <button
        className={`st-button${confirmingClear ? ' st-danger' : ''}`}
        onClick={handleClear}
        title="Clear the page"
        aria-label="Clear the page"
      >
        {ICON.clear}
        <span className="st-label">{confirmingClear ? 'Sure?' : 'Clear'}</span>
      </button>
      <button className="st-button" onClick={onSaveImage} title="Save image" aria-label="Save image">
        {ICON.save}
        <span className="st-label">Save</span>
      </button>
      <button
        className="st-button"
        onClick={onToggleFullscreen}
        title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
      >
        {isFullscreen ? ICON.exitFullscreen : ICON.fullscreen}
        <span className="st-label">{isFullscreen ? 'Exit' : 'Full'}</span>
      </button>
    </div>
  )
}
