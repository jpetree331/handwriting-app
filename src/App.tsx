import { useCallback, useEffect, useRef, useState } from 'react'
import { ControlBar } from './components/ControlBar'
import { WriteStage } from './components/WriteStage'
import { useInk } from './hooks/useInk'
import { useGuide } from './hooks/useGuide'
import { getFont } from './config/fonts'
import { CUSTOM_SET_ID, getSet } from './config/practice'
import {
  DEFAULT_SETTINGS,
  loadCustomText,
  saveCustomText,
  type Settings,
} from './lib/store'

function practiceText(settings: Settings): string {
  if (settings.setId === CUSTOM_SET_ID) return settings.customText
  const set = getSet(settings.setId)
  const item = set.items[Math.min(settings.itemIndex, set.items.length - 1)] ?? set.items[0]
  return item.text
}

export default function App() {
  const [settings, setSettings] = useState<Settings>(() => ({
    ...DEFAULT_SETTINGS,
    customText: loadCustomText(globalThis.localStorage),
  }))
  const [resizeTick, setResizeTick] = useState(0)

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...patch }))
  }, [])

  useEffect(() => {
    saveCustomText(globalThis.localStorage, settings.customText)
  }, [settings.customText])

  const guideRef = useRef<HTMLCanvasElement>(null)
  const inkRef = useRef<HTMLCanvasElement>(null)
  const ink = useInk(inkRef, { color: settings.penColor, size: settings.penSize })

  useGuide(guideRef, {
    fontFamily: getFont(settings.fontId).family,
    fontSizePx: settings.fontSizePx,
    text: practiceText(settings),
    guideOpacity: settings.guideOpacity,
    showRules: settings.showRules,
    showText: settings.showText,
    resizeTick,
  })

  const onCanvasesResized = useCallback(() => {
    ink.rerender()
    setResizeTick((t) => t + 1)
  }, [ink])

  return (
    <div className={`app${settings.controlsRight ? ' controls-right' : ''}`}>
      <ControlBar settings={settings} update={update} onUndo={ink.undo} onClear={ink.clear} />
      <main className="stage-area">
        <WriteStage guideRef={guideRef} inkRef={inkRef} onCanvasesResized={onCanvasesResized} />
      </main>
    </div>
  )
}
