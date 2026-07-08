"use client"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import type { KindFilter, SourceFilter } from "@/lib/types"

interface FilterBarProps {
  source: SourceFilter
  kind: KindFilter
  onSourceChange: (source: SourceFilter) => void
  onKindChange: (kind: KindFilter) => void
}

const SOURCE_OPTIONS: { value: SourceFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "catalog", label: "Catalog" },
  { value: "scanned", label: "Scans" },
]

const KIND_OPTIONS: { value: KindFilter; label: string }[] = [
  { value: "all", label: "Everything" },
  { value: "button", label: "Buttons" },
  { value: "fabric", label: "Fabric" },
]

export function FilterBar({
  source,
  kind,
  onSourceChange,
  onKindChange,
}: FilterBarProps) {
  return (
    <div className="scrollbar-none flex items-center gap-2 overflow-x-auto px-3 py-2 sm:px-4">
      <ToggleGroup
        variant="outline"
        size="sm"
        spacing={0}
        value={[source]}
        onValueChange={(value: string[]) => {
          const next = value[0] as SourceFilter | undefined
          if (next) onSourceChange(next)
        }}
        aria-label="Filter by source"
      >
        {SOURCE_OPTIONS.map((option) => (
          <ToggleGroupItem key={option.value} value={option.value}>
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="h-4 w-px shrink-0 bg-border" aria-hidden />
      <ToggleGroup
        variant="outline"
        size="sm"
        spacing={0}
        value={[kind]}
        onValueChange={(value: string[]) => {
          const next = value[0] as KindFilter | undefined
          if (next) onKindChange(next)
        }}
        aria-label="Filter by type"
      >
        {KIND_OPTIONS.map((option) => (
          <ToggleGroupItem key={option.value} value={option.value}>
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}
