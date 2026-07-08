"use client"

import * as React from "react"
import { AnimatePresence } from "motion/react"

import { SwatchTile } from "@/components/gallery/swatch-tile"
import { Skeleton } from "@/components/ui/skeleton"
import type { Swatch } from "@/lib/types"

interface SwatchGridProps {
  swatches: Swatch[]
  ready: boolean
  lastAddedId: string | null
  onSelect: (swatch: Swatch) => void
}

export function SwatchGrid({
  swatches,
  ready,
  lastAddedId,
  onSelect,
}: SwatchGridProps) {
  if (!ready && swatches.length === 0) {
    return (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-2 p-3 sm:gap-3 sm:p-4">
        {Array.from({ length: 24 }).map((_, i) => (
          <Skeleton key={i} className="aspect-square rounded-full" />
        ))}
      </div>
    )
  }

  if (swatches.length === 0) {
    return (
      <div className="flex flex-col items-center gap-1 px-6 py-24 text-center">
        <p className="text-sm font-medium">Nothing here yet</p>
        <p className="text-sm text-muted-foreground">
          Scan a button or a swatch to start your collection.
        </p>
      </div>
    )
  }

  return (
    <div
      className="grid grid-flow-dense grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-2 p-3 sm:grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] sm:gap-3 sm:p-4"
      role="list"
      aria-label="Swatch collection"
    >
      <AnimatePresence mode="popLayout">
        {swatches.map((swatch, index) => (
          <SwatchTile
            key={swatch.id}
            swatch={swatch}
            index={index}
            isNew={swatch.id === lastAddedId}
            onSelect={onSelect}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}
