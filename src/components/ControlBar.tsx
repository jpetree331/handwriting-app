import { APP_NAME } from '../config/app'
import './ControlBar.css'

const PEN_COLORS = ['#1f1a17', '#1d4ed8', '#b5542d', '#166534']

type Props = {
  penColor: string
  penSize: number
  onPenColor: (c: string) => void
  onPenSize: (n: number) => void
  onUndo?: () => void
  onClear?: () => void
}

/** Sprint 0: controls wired to state, behavior lands in later sprints. */
export function ControlBar({ penColor, penSize, onPenColor, onPenSize, onUndo, onClear }: Props) {
  return (
    <div className="control-bar">
      <div className="cb-title">{APP_NAME}</div>

      <div className="cb-group">
        <span className="cb-label">Pen</span>
        <div className="cb-swatches">
          {PEN_COLORS.map((c) => (
            <button
              key={c}
              className={`cb-swatch${penColor === c ? ' active' : ''}`}
              style={{ background: c }}
              aria-label={`pen color ${c}`}
              onClick={() => onPenColor(c)}
            />
          ))}
        </div>
        <label className="cb-label" htmlFor="pen-size">
          Width
        </label>
        <input
          id="pen-size"
          type="range"
          min={2}
          max={24}
          step={1}
          value={penSize}
          onChange={(e) => onPenSize(Number(e.target.value))}
        />
      </div>

      <div className="cb-group">
        <button className="cb-button" onClick={onUndo} disabled={!onUndo}>
          Undo
        </button>
        <button className="cb-button" onClick={onClear} disabled={!onClear}>
          Clear
        </button>
      </div>
    </div>
  )
}
