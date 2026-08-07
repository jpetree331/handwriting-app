import { useCallback, useEffect, useRef, useState } from 'react'
import { ControlBar } from './components/ControlBar'
import { StageToolbar } from './components/StageToolbar'
import { WriteStage } from './components/WriteStage'
import { useInk } from './hooks/useInk'
import { useGuide } from './hooks/useGuide'
import { getFont } from './config/fonts'
import { CUSTOM_SET_ID, SAVED_SET_ID, getSet } from './config/practice'
import { loadSettings, saveSettings, type Settings } from './lib/store'
import { compositePage, exportFilename } from './lib/exportImage'

function practiceText(settings: Settings): string {
  if (settings.setId === CUSTOM_SET_ID) return settings.customText
  if (settings.setId === SAVED_SET_ID) {
    const i = Math.min(settings.itemIndex, settings.savedTexts.length - 1)
    return settings.savedTexts[i]?.text ?? ''
  }
  const set = getSet(settings.setId)
  const item = set.items[Math.min(settings.itemIndex, set.items.length - 1)] ?? set.items[0]
  return item.text
}

export default function App() {
  const [settings, setSettings] = useState<Settings>(() =>
    loadSettings(globalThis.localStorage),
  )
  const [resizeTick, setResizeTick] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...patch }))
  }, [])

  // Auto-save. Settings load synchronously in the state initializer, so by the
  // time this effect first runs the state is already the loaded state.
  useEffect(() => {
    saveSettings(globalThis.localStorage, settings)
  }, [settings])

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const guideRef = useRef<HTMLCanvasElement>(null)
  const inkRef = useRef<HTMLCanvasElement>(null)
  const ink = useInk(inkRef, { color: settings.penColor, size: settings.penSize })

  // A page of writing lives only on the canvas until saved — warn on close.
  useEffect(() => {
    const guard = (e: BeforeUnloadEvent) => {
      if (ink.getStrokes().length > 0) e.preventDefault()
    }
    window.addEventListener('beforeunload', guard)
    return () => window.removeEventListener('beforeunload', guard)
  }, [ink])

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

  const onSaveImage = useCallback(() => {
    const guide = guideRef.current
    const inkCanvas = inkRef.current
    if (!guide || !inkCanvas) return
    const out = document.createElement('canvas')
    out.width = inkCanvas.width
    out.height = inkCanvas.height
    const ctx = out.getContext('2d')
    if (!ctx) return
    const paper =
      getComputedStyle(document.documentElement).getPropertyValue('--bg-raised').trim() ||
      '#ffffff'
    compositePage(ctx, guide, inkCanvas, out.width, out.height, paper)
    out.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = exportFilename(new Date())
      a.click()
      URL.revokeObjectURL(url)
    }, 'image/png')
  }, [])

  const onToggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen()
    } else {
      void document.documentElement.requestFullscreen().catch(() => {
        // Not available (iframe without allowfullscreen, etc.) — no-op.
      })
    }
  }, [])

  return (
    <div className={`app${settings.controlsRight ? ' controls-right' : ''}`}>
      <ControlBar settings={settings} update={update} />
      <main className="stage-area">
        <WriteStage guideRef={guideRef} inkRef={inkRef} onCanvasesResized={onCanvasesResized} />
        <StageToolbar
          onUndo={ink.undo}
          onClear={ink.clear}
          onSaveImage={onSaveImage}
          onToggleFullscreen={onToggleFullscreen}
          isFullscreen={isFullscreen}
        />
      </main>
    </div>
  )
}
