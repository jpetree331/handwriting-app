// Framework-free. Unit-testable given canvas-shaped objects (Invariant 1):
// sources and target context are passed in — no DOM lookups here.

/**
 * Composite the page for export: paper background, then the guide layer
 * (what she sees is what she saves), then the ink on top. Sources are the
 * live canvases; the target is expected to match their pixel size.
 */
export function compositePage(
  target: CanvasRenderingContext2D,
  guide: CanvasImageSource | null,
  ink: CanvasImageSource,
  widthPx: number,
  heightPx: number,
  background: string,
) {
  target.fillStyle = background
  target.fillRect(0, 0, widthPx, heightPx)
  if (guide) target.drawImage(guide, 0, 0, widthPx, heightPx)
  target.drawImage(ink, 0, 0, widthPx, heightPx)
}

/** Timestamped download name, e.g. copybook-2026-07-24-0930.png */
export function exportFilename(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `copybook-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}.png`
}
