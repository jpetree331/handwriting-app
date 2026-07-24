// Framework-free. Unit-testable in plain Node (Invariant 1): storage is
// passed in, never touched globally. Shaped so a sync backend could drop in
// behind it later (see BUILD_BRIEF schema seam) — do not implement sync here.
import { DEFAULT_FONT_ID } from '../config/fonts'
import { DEFAULT_SET_ID } from '../config/practice'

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
  controlsRight: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  fontId: DEFAULT_FONT_ID,
  fontSizePx: 48,
  guideOpacity: 0.45,
  penColor: '#1f1a17',
  penSize: 8,
  showRules: true,
  showText: true,
  setId: DEFAULT_SET_ID,
  itemIndex: 0,
  customText: '',
  controlsRight: false,
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

const CUSTOM_TEXT_KEY = 'copybook:customText'

/** Invariant 5: whatever is in storage, come back with a safe string. */
export function loadCustomText(storage: StorageLike | null | undefined): string {
  try {
    const raw = storage?.getItem(CUSTOM_TEXT_KEY)
    return typeof raw === 'string' ? raw.slice(0, 5000) : ''
  } catch {
    return ''
  }
}

export function saveCustomText(storage: StorageLike | null | undefined, text: string) {
  try {
    storage?.setItem(CUSTOM_TEXT_KEY, text.slice(0, 5000))
  } catch {
    // Storage full/blocked — practice still works, the text just won't persist.
  }
}
