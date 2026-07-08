"use client"

import * as React from "react"
import Link from "next/link"
import { ScanLineIcon } from "lucide-react"

import { FilterBar } from "@/components/gallery/filter-bar"
import { SwatchGrid } from "@/components/gallery/swatch-grid"
import { SwatchDetail } from "@/components/gallery/swatch-detail"
import { PromptTray } from "@/components/prompt/prompt-tray"
import { Button } from "@/components/ui/button"
import { useSwatchStore } from "@/lib/store"
import type { KindFilter, SourceFilter, Swatch } from "@/lib/types"

export default function GalleryPage() {
  const { swatches, ready, lastAddedId } = useSwatchStore()
  const [source, setSource] = React.useState<SourceFilter>("all")
  const [kind, setKind] = React.useState<KindFilter>("all")
  const [selected, setSelected] = React.useState<Swatch | null>(null)

  const filtered = swatches.filter(
    (swatch) =>
      (source === "all" || swatch.source === source) &&
      (kind === "all" || swatch.kind === kind)
  )

  return (
    <div className="min-h-dvh pb-32">
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-1 sm:px-4">
          <div className="flex items-baseline gap-2">
            <h1 className="font-heading text-lg font-semibold tracking-tight">
              Swatchbook
            </h1>
            <span className="text-xs tabular-nums text-muted-foreground">
              {filtered.length}
            </span>
          </div>
          <Button
            size="sm"
            nativeButton={false}
            render={<Link href="/scan" />}
          >
            <ScanLineIcon />
            Scan
          </Button>
        </div>
        <div className="mx-auto max-w-5xl">
          <FilterBar
            source={source}
            kind={kind}
            onSourceChange={setSource}
            onKindChange={setKind}
          />
        </div>
      </header>

      <main className="mx-auto max-w-5xl">
        <SwatchGrid
          swatches={filtered}
          ready={ready}
          lastAddedId={lastAddedId}
          onSelect={setSelected}
        />
      </main>

      <SwatchDetail swatch={selected} onClose={() => setSelected(null)} />
      <PromptTray />
    </div>
  )
}
