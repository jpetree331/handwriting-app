// Framework-free. Unit-testable in plain Node (Invariant 1): storage is
// passed in, never touched globally. Shaped so a sync backend could drop in
// behind load/save later (see BUILD_BRIEF schema seam) — do not implement
// sync here.
import { DEFAULT_FONT_ID, FONTS } from '../config/fonts'
import {
  CUSTOM_SET_ID,
  DEFAULT_SET_ID,
  PRACTICE_SETS,
  SAVED_SET_ID,
  SAVED_TEXTS_MAX,
  getSet,
} from '../config/practice'
import { PEN_COLORS } from '../config/app'

export type SavedText = {
  id: string
  text: string
}

export type Settings = {
  fontId: string
  fontSizePx: number
  guideOpacity: number
  penColor: string
  penSize: number
  showRules: boolean
  showText: boolean
  setId: string
  itemIndex: number
  customText: string
  savedTexts: SavedText[]
  controlsRight: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  fontId: DEFAULT_FONT_ID,
  fontSizePx: 48,
  guideOpacity: 0.45,
  penColor: PEN_COLORS[0],
  penSize: 8,
  showRules: true,
  showText: true,
  setId: DEFAULT_SET_ID,
  itemIndex: 0,
  customText: '',
  savedTexts: [],
  controlsRight: false,
}

/** House id helper — crypto.randomUUID is missing on plain-HTTP LAN contexts. */
export function makeId(): string {
  try {
    return crypto.randomUUID()
  } catch {
    return `st-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`
  }
}

/** Display label for a saved paragraph: its first few words. */
export function savedTextLabel(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean)
  const head = words.slice(0, 4).join(' ')
  const clipped = head.length > 32 ? `${head.slice(0, 32)}…` : head
  return words.length > 4 ? `${clipped}…` : clipped || '(empty)'
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

const SETTINGS_KEY = 'copybook:settings'
const LEGACY_CUSTOM_TEXT_KEY = 'copybook:customText'

// ---- Invariant 5: defensive-load sanitizers ----
// Corrupt or hostile storage must coerce to safe defaults, never white-screen.

const clamp = (n: unknown, lo: number, hi: number, fallback: number): number =>
  typeof n === 'number' && Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback

const bool = (v: unknown, fallback: boolean): boolean =>
  typeof v === 'boolean' ? v : fallback

const oneOf = (v: unknown, allowed: readonly string[], fallback: string): string =>
  typeof v === 'string' && allowed.includes(v) ? v : fallback

const safeText = (v: unknown, max: number): string =>
  typeof v === 'string' ? v.slice(0, max) : ''

function sanitizeSavedTexts(raw: unknown): SavedText[] {
  if (!Array.isArray(raw)) return []
  const out: SavedText[] = []
  for (const entry of raw.slice(0, SAVED_TEXTS_MAX)) {
    if (!entry || typeof entry !== 'object') continue
    const e = entry as Record<string, unknown>
    const text = safeText(e.text, 5000)
    if (!text.trim()) continue
    const id = typeof e.id === 'string' && e.id.length <= 64 && e.id.length > 0 ? e.id : makeId()
    out.push({ id, text })
  }
  return out
}

export function sanitizeSettings(raw: unknown): Settings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const d = DEFAULT_SETTINGS
  const savedTexts = sanitizeSavedTexts(r.savedTexts)
  let setId = oneOf(
    r.setId,
    [...PRACTICE_SETS.map((s) => s.id), CUSTOM_SET_ID, SAVED_SET_ID],
    d.setId,
  )
  if (setId === SAVED_SET_ID && savedTexts.length === 0) setId = d.setId
  const maxItem =
    setId === CUSTOM_SET_ID
      ? 0
      : setId === SAVED_SET_ID
        ? savedTexts.length - 1
        : getSet(setId).items.length - 1
  return {
    fontId: oneOf(r.fontId, FONTS.map((f) => f.id), d.fontId),
    fontSizePx: Math.round(clamp(r.fontSizePx, 28, 96, d.fontSizePx)),
    guideOpacity: clamp(r.guideOpacity, 0.1, 1, d.guideOpacity),
    penColor: oneOf(r.penColor, PEN_COLORS, d.penColor),
    penSize: Math.round(clamp(r.penSize, 2, 24, d.penSize)),
    showRules: bool(r.showRules, d.showRules),
    showText: bool(r.showText, d.showText),
    setId,
    itemIndex: Math.round(clamp(r.itemIndex, 0, Math.max(0, maxItem), 0)),
    customText: safeText(r.customText, 5000),
    savedTexts,
    controlsRight: bool(r.controlsRight, d.controlsRight),
  }
}

export function loadSettings(storage: StorageLike | null | undefined): Settings {
  let parsed: unknown = null
  try {
    const raw = storage?.getItem(SETTINGS_KEY)
    if (raw) parsed = JSON.parse(raw)
  } catch {
    // fall through to defaults
  }
  const settings = sanitizeSettings(parsed)
  // Migrate the Sprint 2 standalone custom-text key if the blob has none.
  if (!settings.customText) {
    try {
      const legacy = storage?.getItem(LEGACY_CUSTOM_TEXT_KEY)
      if (typeof legacy === 'string') settings.customText = legacy.slice(0, 5000)
    } catch {
      // defaults are fine
    }
  }
  return settings
}

export function saveSettings(storage: StorageLike | null | undefined, settings: Settings) {
  try {
    storage?.setItem(SETTINGS_KEY, JSON.stringify(settings))
  } catch {
    // Storage full/blocked — the app still works, settings just won't persist.
  }
}
