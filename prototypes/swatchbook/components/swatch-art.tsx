import type { CSSProperties } from "react"

import { luminance, shade } from "@/lib/color"
import type { Swatch, SwatchTexture } from "@/lib/types"
import { cn } from "@/lib/utils"

/* eslint-disable @next/next/no-img-element -- scans are local data URLs / storage URLs */

const NOISE_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`

function textureLayers(texture: SwatchTexture, hex: string): CSSProperties {
  const hi = shade(hex, 0.35)
  const lo = shade(hex, -0.35)
  switch (texture) {
    case "solid":
      return {
        backgroundColor: hex,
        backgroundImage: `radial-gradient(circle at 32% 28%, ${shade(hex, 0.22)}, transparent 55%)`,
      }
    case "velvet":
      return {
        backgroundColor: hex,
        backgroundImage: `${NOISE_SVG}, radial-gradient(ellipse at 30% 25%, ${hi} 0%, transparent 45%), radial-gradient(ellipse at 75% 85%, ${lo} 0%, transparent 50%)`,
        backgroundBlendMode: "soft-light, normal, normal",
      }
    case "linen":
      return {
        backgroundColor: hex,
        backgroundImage: `repeating-linear-gradient(0deg, ${shade(hex, -0.12)} 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, ${shade(hex, 0.14)} 0 1px, transparent 1px 4px)`,
      }
    case "corduroy":
      return {
        backgroundColor: hex,
        backgroundImage: `repeating-linear-gradient(90deg, ${shade(hex, -0.25)} 0 2px, ${shade(hex, 0.1)} 2px 4px, ${hex} 4px 7px)`,
      }
    case "tweed":
      return {
        backgroundColor: hex,
        backgroundImage: `${NOISE_SVG}, repeating-linear-gradient(45deg, ${shade(hex, -0.2)} 0 2px, transparent 2px 5px), repeating-linear-gradient(-45deg, ${shade(hex, 0.18)} 0 2px, transparent 2px 5px)`,
        backgroundBlendMode: "overlay, normal, normal",
      }
    case "pearl":
      return {
        backgroundColor: hex,
        backgroundImage: `conic-gradient(from 210deg at 40% 35%, ${shade(hex, 0.4)}, ${hex} 25%, ${shade(hex, -0.08)} 50%, ${shade(hex, 0.3)} 75%, ${shade(hex, 0.4)})`,
      }
    case "metallic":
      return {
        backgroundColor: hex,
        backgroundImage: `linear-gradient(135deg, ${shade(hex, 0.45)} 0%, ${hex} 35%, ${shade(hex, -0.3)} 65%, ${shade(hex, 0.2)} 100%)`,
      }
    case "printed":
      return {
        backgroundColor: hex,
        backgroundImage: `radial-gradient(circle at 25% 30%, ${shade(hex, -0.4)} 0 8%, transparent 9%), radial-gradient(circle at 65% 60%, ${shade(hex, 0.5)} 0 10%, transparent 11%), radial-gradient(circle at 80% 20%, ${shade(hex, -0.3)} 0 6%, transparent 7%), radial-gradient(circle at 40% 80%, ${shade(hex, 0.4)} 0 7%, transparent 8%), radial-gradient(circle at 10% 70%, ${shade(hex, -0.25)} 0 5%, transparent 6%)`,
        backgroundSize: "56px 56px",
      }
    default: {
      const exhaustive: never = texture
      throw new Error(`Unhandled texture: ${String(exhaustive)}`)
    }
  }
}

function ButtonHoles({ swatch }: { swatch: Swatch }) {
  const style = swatch.buttonStyle ?? "four-hole"
  if (style === "shank") return null
  const holeClass = cn(
    "aspect-square w-[38%] rounded-full",
    luminance(swatch.colorHex) > 0.4 ? "bg-black/50" : "bg-black/65",
    "shadow-[inset_0_1px_2px_rgba(0,0,0,0.8)]"
  )
  return (
    <div aria-hidden className="absolute inset-0 flex items-center justify-center">
      {style === "four-hole" ? (
        <div className="grid w-[44%] grid-cols-2 place-items-center gap-[10%]">
          <span className={holeClass} />
          <span className={holeClass} />
          <span className={holeClass} />
          <span className={holeClass} />
        </div>
      ) : (
        <div className="flex w-[44%] items-center justify-center gap-[12%]">
          <span className={cn(holeClass, "w-[34%]")} />
          <span className={cn(holeClass, "w-[34%]")} />
        </div>
      )}
    </div>
  )
}

interface SwatchArtProps {
  swatch: Swatch
  /** Zoom factor applied to the texture pattern (detail close-up view). */
  zoom?: number
  className?: string
}

/**
 * Procedural rendering of a swatch.
 *
 * Buttons render as a button face inside a translucent "specimen cup"
 * (like a notions-store button wall); fabrics render as a hanging swatch
 * square. Scanned items render their captured photo in the same framing.
 */
export function SwatchArt({ swatch, zoom = 1, className }: SwatchArtProps) {
  const isButton = swatch.kind === "button"

  const face = swatch.imageUrl ? (
    <img
      src={swatch.imageUrl}
      alt={swatch.name}
      draggable={false}
      className="absolute inset-0 h-full w-full object-cover"
    />
  ) : (
    <div
      aria-hidden
      className="absolute inset-0"
      style={{
        ...textureLayers(swatch.texture, swatch.colorHex),
        transform: zoom !== 1 ? `scale(${zoom})` : undefined,
      }}
    />
  )

  if (isButton) {
    return (
      <div
        className={cn(
          // The cup: translucent ring like the plastic canisters.
          "relative flex aspect-square items-center justify-center rounded-full",
          "bg-neutral-100/90 ring-1 ring-neutral-200/80",
          "shadow-[inset_0_2px_6px_rgba(0,0,0,0.06),inset_0_-1px_2px_rgba(255,255,255,0.8)]",
          className
        )}
      >
        <div className="relative h-[68%] w-[68%] overflow-hidden rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.25),inset_0_1px_2px_rgba(255,255,255,0.35),inset_0_-2px_4px_rgba(0,0,0,0.25)]">
          {face}
          {!swatch.imageUrl && <ButtonHoles swatch={swatch} />}
          {/* Rim highlight */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              boxShadow: `inset 0 0 0 2px ${shade(swatch.colorHex, luminance(swatch.colorHex) > 0.5 ? -0.15 : 0.18)}`,
            }}
          />
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "relative aspect-square overflow-hidden rounded-xl",
        "ring-1 ring-black/5",
        "shadow-[0_1px_4px_rgba(0,0,0,0.08)]",
        className
      )}
    >
      {face}
      {/* Soft drape shadow along the bottom, like a hanging swatch. */}
      {!swatch.imageUrl && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/12 to-transparent"
        />
      )}
    </div>
  )
}
