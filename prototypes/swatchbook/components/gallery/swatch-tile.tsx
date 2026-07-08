"use client"

import * as React from "react"
import { motion } from "motion/react"

import { SwatchArt } from "@/components/swatch-art"
import type { Swatch } from "@/lib/types"
import { cn } from "@/lib/utils"

interface SwatchTileProps {
  swatch: Swatch
  index: number
  isNew: boolean
  onSelect: (swatch: Swatch) => void
}

export function SwatchTile({ swatch, index, isNew, onSelect }: SwatchTileProps) {
  const ref = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    if (isNew) {
      ref.current?.scrollIntoView({ behavior: "smooth", block: "center" })
    }
  }, [isNew])

  return (
    <motion.button
      ref={ref}
      type="button"
      layout
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.6 }}
      transition={{
        type: "spring",
        stiffness: 380,
        damping: 28,
        delay: Math.min(index * 0.018, 0.45),
      }}
      whileTap={{ scale: 0.92 }}
      onClick={() => onSelect(swatch)}
      aria-label={`${swatch.name}, ${swatch.colorName}`}
      className={cn(
        "relative block w-full cursor-pointer touch-manipulation rounded-full outline-none",
        "focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2",
        swatch.kind === "fabric" && "rounded-xl",
        swatch.size === 2 && "col-span-2 row-span-2"
      )}
      style={{ gridRow: swatch.size === 2 ? "span 2" : undefined }}
    >
      {isNew && (
        <motion.span
          aria-hidden
          className={cn(
            "pointer-events-none absolute -inset-1 z-10 border-2 border-foreground/60",
            swatch.kind === "fabric" ? "rounded-2xl" : "rounded-full"
          )}
          initial={{ opacity: 1, scale: 1.25 }}
          animate={{ opacity: 0, scale: 1 }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        />
      )}
      <SwatchArt swatch={swatch} />
      {swatch.source === "scanned" && (
        <span
          aria-hidden
          className="absolute right-[6%] bottom-[6%] size-2 rounded-full bg-foreground/70 ring-2 ring-background"
          title="Scanned"
        />
      )}
    </motion.button>
  )
}
