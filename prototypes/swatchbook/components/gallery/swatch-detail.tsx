"use client"

import * as React from "react"
import { CheckIcon, PlusIcon, Trash2Icon } from "lucide-react"

import { SwatchArt } from "@/components/swatch-art"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { useMediaQuery } from "@/hooks/use-media-query"
import { useSwatchStore } from "@/lib/store"
import { useTray } from "@/lib/tray"
import type { Swatch } from "@/lib/types"
import { cn } from "@/lib/utils"

interface SwatchDetailProps {
  swatch: Swatch | null
  onClose: () => void
}

function DetailGallery({ swatch }: { swatch: Swatch }) {
  const [api, setApi] = React.useState<CarouselApi>()
  const [current, setCurrent] = React.useState(0)

  React.useEffect(() => {
    if (!api) return
    const onSelect = () => setCurrent(api.selectedScrollSnap())
    onSelect()
    api.on("select", onSelect)
    return () => {
      api.off("select", onSelect)
    }
  }, [api])

  // One capture per item for now; procedural items get a close-up slide
  // so the swipe interaction is real from day one.
  const slides = swatch.imageUrl ? [1] : [1, 2.6]

  return (
    <div className="relative">
      <Carousel setApi={setApi} opts={{ loop: false }} className="w-full">
        <CarouselContent>
          {slides.map((zoom, i) => (
            <CarouselItem key={i}>
              <div className="mx-auto w-full max-w-70 px-2">
                <SwatchArt swatch={swatch} zoom={zoom} className="w-full" />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      {slides.length > 1 && (
        <div className="mt-3 flex justify-center gap-1.5">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={i === 0 ? "Full view" : "Texture close-up"}
              onClick={() => api?.scrollTo(i)}
              className={cn(
                "size-1.5 rounded-full transition-colors",
                i === current ? "bg-foreground" : "bg-muted-foreground/30"
              )}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function MetaRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1.5">
      <dt className="shrink-0 text-xs tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="text-right text-sm font-medium">{value}</dd>
    </div>
  )
}

function DetailBody({
  swatch,
  onClose,
}: {
  swatch: Swatch
  onClose: () => void
}) {
  const { updateScan, removeScan } = useSwatchStore()
  const tray = useTray()
  const [editing, setEditing] = React.useState(false)
  const [name, setName] = React.useState(swatch.name)
  const [material, setMaterial] = React.useState(swatch.material)
  const [colorName, setColorName] = React.useState(swatch.colorName)
  const [notes, setNotes] = React.useState(swatch.notes ?? "")

  const isScan = swatch.source === "scanned"
  const inTray = tray.has(swatch.id)

  const saveEdits = async () => {
    await updateScan(swatch.id, { name, material, colorName, notes })
    setEditing(false)
  }

  const deleteScan = async () => {
    await removeScan(swatch.id)
    onClose()
  }

  return (
    <div className="flex flex-col gap-4 overflow-y-auto px-4 pb-6">
      <DetailGallery swatch={swatch} />

      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant="secondary" className="capitalize">
          {swatch.kind}
        </Badge>
        <Badge variant="outline" className="capitalize">
          {swatch.source === "scanned" ? "Scanned by you" : "Catalog"}
        </Badge>
        {swatch.buttonStyle && (
          <Badge variant="outline" className="capitalize">
            {swatch.buttonStyle.replace("-", " ")}
          </Badge>
        )}
      </div>

      {editing ? (
        <div className="flex flex-col gap-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            aria-label="Name"
          />
          <Input
            value={colorName}
            onChange={(e) => setColorName(e.target.value)}
            placeholder="Color name"
            aria-label="Color name"
          />
          <Input
            value={material}
            onChange={(e) => setMaterial(e.target.value)}
            placeholder="Material"
            aria-label="Material"
          />
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes"
            aria-label="Notes"
            rows={2}
          />
          <div className="flex gap-2">
            <Button onClick={saveEdits} className="flex-1">
              Save details
            </Button>
            <Button variant="outline" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <dl className="flex flex-col">
          <MetaRow
            label="Color"
            value={
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden
                  className="inline-block size-3.5 rounded-full ring-1 ring-black/10"
                  style={{ backgroundColor: swatch.colorHex }}
                />
                {swatch.colorName}
              </span>
            }
          />
          <Separator />
          <MetaRow label="Material" value={swatch.material} />
          {swatch.width && (
            <>
              <Separator />
              <MetaRow label="Width" value={swatch.width} />
            </>
          )}
          {swatch.price && (
            <>
              <Separator />
              <MetaRow label="Price" value={swatch.price} />
            </>
          )}
          {swatch.stockId && (
            <>
              <Separator />
              <MetaRow
                label="Stock ID"
                value={<span className="font-mono">{swatch.stockId}</span>}
              />
            </>
          )}
          {swatch.notes && (
            <>
              <Separator />
              <MetaRow label="Notes" value={swatch.notes} />
            </>
          )}
        </dl>
      )}

      <div className="mt-1 flex items-center gap-2">
        <Button
          size="lg"
          className="flex-1"
          disabled={inTray}
          onClick={() => tray.add(swatch.id)}
        >
          {inTray ? <CheckIcon /> : <PlusIcon />}
          {inTray ? "In prompt" : "Add to prompt"}
        </Button>
        {isScan && !editing && (
          <>
            <Button variant="outline" size="lg" onClick={() => setEditing(true)}>
              Edit
            </Button>
            <Button
              variant="destructive"
              size="icon-lg"
              aria-label="Delete scan"
              onClick={deleteScan}
            >
              <Trash2Icon />
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

export function SwatchDetail({ swatch, onClose }: SwatchDetailProps) {
  const isDesktop = useMediaQuery("(min-width: 640px)")
  const open = swatch !== null

  const handleOpenChange = (next: boolean) => {
    if (!next) onClose()
  }

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto p-0 sm:max-w-md">
          {swatch && (
            <>
              <DialogHeader className="px-4 pt-5">
                <DialogTitle>{swatch.name}</DialogTitle>
                <DialogDescription>
                  {swatch.colorName} · {swatch.material}
                </DialogDescription>
              </DialogHeader>
              <DetailBody swatch={swatch} onClose={onClose} />
            </>
          )}
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange} showSwipeHandle>
      <DrawerContent aria-describedby={undefined}>
        {swatch && (
          <>
            <DrawerHeader className="pb-2">
              <DrawerTitle>{swatch.name}</DrawerTitle>
              <DrawerDescription>
                {swatch.colorName} · {swatch.material}
              </DrawerDescription>
            </DrawerHeader>
            <DetailBody swatch={swatch} onClose={onClose} />
          </>
        )}
      </DrawerContent>
    </Drawer>
  )
}
