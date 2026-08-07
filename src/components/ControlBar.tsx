import { useState } from 'react'
import { APP_NAME, PEN_COLORS } from '../config/app'
import { FONTS, FONT_CATEGORIES } from '../config/fonts'
import {
  CUSTOM_SET_ID,
  PRACTICE_SETS,
  SAVED_SET_ID,
  SAVED_TEXTS_MAX,
  getSet,
} from '../config/practice'
import { makeId, savedTextLabel, type Settings } from '../lib/store'
import './ControlBar.css'

type Props = {
  settings: Settings
  update: (patch: Partial<Settings>) => void
}

export function ControlBar({ settings, update }: Props) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const isCustom = settings.setId === CUSTOM_SET_ID
  const isSaved = settings.setId === SAVED_SET_ID
  const set = isCustom || isSaved ? null : getSet(settings.setId)

  const itemCount = isSaved ? settings.savedTexts.length : set?.items.length ?? 0
  const itemIndex = itemCount > 0 ? Math.min(settings.itemIndex, itemCount - 1) : 0
  const itemLabel = isSaved
    ? savedTextLabel(settings.savedTexts[itemIndex]?.text ?? '')
    : set?.items[itemIndex]?.label

  const step = (delta: number) => {
    if (itemCount === 0) return
    setConfirmingDelete(false)
    update({ itemIndex: (itemIndex + delta + itemCount) % itemCount })
  }

  const savedFull = settings.savedTexts.length >= SAVED_TEXTS_MAX
  const alreadySaved = settings.savedTexts.some((s) => s.text === settings.customText)
  const canSaveCustom = isCustom && settings.customText.trim().length > 0 && !savedFull && !alreadySaved

  const saveCustom = () => {
    if (!canSaveCustom) return
    const savedTexts = [...settings.savedTexts, { id: makeId(), text: settings.customText }]
    // Jump to the Saved set showing the new item — visible proof it saved.
    update({ savedTexts, setId: SAVED_SET_ID, itemIndex: savedTexts.length - 1 })
  }

  const deleteSaved = () => {
    if (!confirmingDelete) {
      setConfirmingDelete(true)
      return
    }
    setConfirmingDelete(false)
    const savedTexts = settings.savedTexts.filter((_, i) => i !== itemIndex)
    if (savedTexts.length === 0) {
      update({ savedTexts, setId: CUSTOM_SET_ID, itemIndex: 0 })
    } else {
      update({ savedTexts, itemIndex: Math.min(itemIndex, savedTexts.length - 1) })
    }
  }

  return (
    <div className="control-bar">
      <div className="cb-title">{APP_NAME}</div>

      <div className="cb-group">
        <span className="cb-label">Practice</span>
        <select
          className="cb-select"
          value={settings.setId}
          onChange={(e) => {
            setConfirmingDelete(false)
            update({ setId: e.target.value, itemIndex: 0 })
          }}
        >
          {PRACTICE_SETS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
          <option value={CUSTOM_SET_ID}>My own text</option>
          {settings.savedTexts.length > 0 && (
            <option value={SAVED_SET_ID}>Saved ({settings.savedTexts.length})</option>
          )}
        </select>
        {itemCount > 0 && !isCustom && (
          <div className="cb-nav">
            <button className="cb-button cb-nav-btn" onClick={() => step(-1)} aria-label="previous">
              ‹
            </button>
            <span className="cb-nav-label">
              {itemLabel}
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
          <>
            <textarea
              className="cb-textarea"
              rows={4}
              placeholder="Type or paste what you want to practice…"
              value={settings.customText}
              onChange={(e) => update({ customText: e.target.value })}
            />
            <button className="cb-button" onClick={saveCustom} disabled={!canSaveCustom}>
              {savedFull
                ? `Saved is full (${SAVED_TEXTS_MAX})`
                : alreadySaved
                  ? 'Already saved'
                  : 'Save to my list'}
            </button>
          </>
        )}
        {isSaved && (
          <button
            className={`cb-button${confirmingDelete ? ' cb-danger' : ''}`}
            onClick={deleteSaved}
          >
            {confirmingDelete ? 'Delete this one?' : 'Delete'}
          </button>
        )}
      </div>

      <div className="cb-group">
        <span className="cb-label">Font</span>
        <select
          className="cb-select"
          value={settings.fontId}
          onChange={(e) => update({ fontId: e.target.value })}
        >
          {FONT_CATEGORIES.map((cat) => (
            <optgroup key={cat.id} label={cat.label}>
              {FONTS.filter((f) => f.category === cat.id).map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </optgroup>
          ))}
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
