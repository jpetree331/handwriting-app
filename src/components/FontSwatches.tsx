import { FONTS } from '../config/fonts'
import './FontSwatches.css'

/**
 * Sprint 0 verification aid: proves every configured font self-hosts and
 * renders. Replaced by the canvas guide text in Sprint 2.
 */
export function FontSwatches() {
  return (
    <div className="font-swatches">
      <div className="fs-card">
        {FONTS.map((f) => (
          <div key={f.id} className="fs-row">
            <span className="fs-meta">
              {f.label} · {f.category}
            </span>
            <span className="fs-sample" style={{ fontFamily: `"${f.family}"` }}>
              The quick brown fox jumps over the lazy dog
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
