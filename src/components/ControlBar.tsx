import { APP_NAME, PEN_COLORS } from '../config/app'
import { FONTS } from '../config/fonts'
import { CUSTOM_SET_ID, PRACTICE_SETS, getSet } from '../config/practice'
import type { Settings } from '../lib/store'
import './ControlBar.css'

const printFonts = FONTS.filter((f) => f.category === 'print')
const cursiveFonts = FONTS.filter((f) => f.category === 'cursive')

type Props = {
  settings: Settings
  update: (patch: Partial<Settings>) => void
  onUndo: () => void
  onClear: () => void
  onSaveImage: () => void
  onToggleFullscreen: () => void
  isFullscreen: boolean
}

export function ControlBar({
  settings,
  update,
  onUndo,
  onClear,
  onSaveImage,
  onToggleFullscreen,
  isFullscreen,
}: Props) {
  const isCustom = settings.setId === CUSTOM_SET_ID
  const set = isCustom ? null : getSet(settings.setId)
  const itemCount = set?.items.length ?? 0
  const itemIndex = set ? Math.min(settings.itemIndex, itemCount - 1) : 0
  const item = set?.items[itemIndex]

  const step = (delta: number) => {
    if (!set) return
    update({ itemIndex: (itemIndex + delta + itemCount) % itemCount })
  }

  return (
    <div className="control-bar">
      <div className="cb-title">{APP_NAME}</div>

      <div className="cb-group">
        <span className="cb-label">Practice</span>
        <select
          className="cb-select"
          value={settings.setId}
          onChange={(e) => update({ setId: e.target.value, itemIndex: 0 })}
        >
          {PRACTICE_SETS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
          <option value={CUSTOM_SET_ID}>My own text</option>
        </select>
        {set && (
          <div className="cb-nav">
            <button className="cb-button cb-nav-btn" onClick={() => step(-1)} aria-label="previous">
              ‹
            </button>
            <span className="cb-nav-label">
              {item?.label}
              <small>
                {itemIndex + 1} / {itemCount}
              </small>
            </span>
            <button className="cb-button cb-nav-btn" onClick={() => step(1)} aria-label="next">
              ›
            </button>
          </div>
        )}
        {isCustom && (
          <textarea
            className="cb-textarea"
            rows={4}
            placeholder="Type what you want to practice…"
            value={settings.customText}
            onChange={(e) => update({ customText: e.target.value })}
          />
        )}
      </div>

      <div className="cb-group">
        <span className="cb-label">Font</span>
        <select
          className="cb-select"
          value={settings.fontId}
          onChange={(e) => update({ fontId: e.target.value })}
        >
          <optgroup label="Print">
            {printFonts.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </optgroup>
          <optgroup label="Cursive">
            {cursiveFonts.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </optgroup>
        </select>
        <label className="cb-label" htmlFor="font-size">
          Size
        </label>
        <input
          id="font-size"
          type="range"
          min={28}
          max={96}
          step={2}
          value={settings.fontSizePx}
          onChange={(e) => update({ fontSizePx: Number(e.target.value) })}
        />
      </div>

      <div className="cb-group">
        <span className="cb-label">Guide</span>
        <label className="cb-label" htmlFor="guide-opacity">
          Fade
        </label>
        <input
          id="guide-opacity"
          type="range"
          min={0.1}
          max={1}
          step={0.05}
          value={settings.guideOpacity}
          onChange={(e) => update({ guideOpacity: Number(e.target.value) })}
        />
        <label className="cb-toggle">
          <input
            type="checkbox"
            checked={settings.showRules}
            onChange={(e) => update({ showRules: e.target.checked })}
          />
          Ruled lines
        </label>
        <label className="cb-toggle">
          <input
            type="checkbox"
            checked={settings.showText}
            onChange={(e) => update({ showText: e.target.checked })}
          />
          Trace text
        </label>
      </div>

      <div className="cb-group">
        <span className="cb-label">Pen</span>
        <div className="cb-swatches">
          {PEN_COLORS.map((c) => (
            <button
              key={c}
              className={`cb-swatch${settings.penColor === c ? ' active' : ''}`}
              style={{ background: c }}
              aria-label={`pen color ${c}`}
              onClick={() => update({ penColor: c })}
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
          value={settings.penSize}
          onChange={(e) => update({ penSize: Number(e.target.value) })}
        />
      </div>

      <div className="cb-group">
        <button className="cb-button" onClick={onUndo}>
          Undo
        </button>
        <button className="cb-button" onClick={onClear}>
          Clear
        </button>
        <button className="cb-button" onClick={onSaveImage}>
          Save image
        </button>
        <button className="cb-button" onClick={onToggleFullscreen}>
          {isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        </button>
      </div>

      <div className="cb-group">
        <label className="cb-toggle">
          <input
            type="checkbox"
            checked={settings.controlsRight}
            onChange={(e) => update({ controlsRight: e.target.checked })}
          />
          Left-handed (controls on right)
        </label>
      </div>
    </div>
  )
}
