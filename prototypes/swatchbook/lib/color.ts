export function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "")
  const n = parseInt(
    value.length === 3
      ? value
          .split("")
          .map((c) => c + c)
          .join("")
      : value,
    16
  )
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)))
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
  )
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex)
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
}

/** Mix a hex color toward white (amount > 0) or black (amount < 0). */
export function shade(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex)
  const target = amount > 0 ? 255 : 0
  const t = Math.abs(amount)
  return rgbToHex(
    r + (target - r) * t,
    g + (target - g) * t,
    b + (target - b) * t
  )
}

/** Average color of an image drawn on a canvas context. */
export function dominantColor(ctx: CanvasRenderingContext2D): string {
  const { width, height } = ctx.canvas
  const data = ctx.getImageData(0, 0, width, height).data
  let r = 0
  let g = 0
  let b = 0
  let count = 0
  // Sample every 16th pixel; plenty for an average.
  for (let i = 0; i < data.length; i += 64) {
    r += data[i]
    g += data[i + 1]
    b += data[i + 2]
    count++
  }
  if (count === 0) return "#888888"
  return rgbToHex(r / count, g / count, b / count)
}
