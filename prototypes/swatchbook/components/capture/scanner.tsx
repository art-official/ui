"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { ImageIcon, RotateCcwIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { dominantColor } from "@/lib/color"
import { useSwatchStore } from "@/lib/store"
import type { SwatchKind } from "@/lib/types"
import { cn } from "@/lib/utils"

/* eslint-disable @next/next/no-img-element -- captures are in-memory data URLs */

const CAPTURE_SIZE = 768

type Phase = "starting" | "streaming" | "denied" | "review" | "flying"

function cropToDataUrl(
  source: HTMLVideoElement | HTMLImageElement,
  sourceWidth: number,
  sourceHeight: number
): { dataUrl: string; colorHex: string } {
  const canvas = document.createElement("canvas")
  canvas.width = CAPTURE_SIZE
  canvas.height = CAPTURE_SIZE
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas unavailable")
  // Center-crop to the reticle area (~72% of the smaller dimension).
  const crop = Math.min(sourceWidth, sourceHeight) * 0.72
  const sx = (sourceWidth - crop) / 2
  const sy = (sourceHeight - crop) / 2
  ctx.drawImage(source, sx, sy, crop, crop, 0, 0, CAPTURE_SIZE, CAPTURE_SIZE)
  const colorCanvas = document.createElement("canvas")
  colorCanvas.width = 64
  colorCanvas.height = 64
  const colorCtx = colorCanvas.getContext("2d")
  if (!colorCtx) throw new Error("Canvas unavailable")
  colorCtx.drawImage(canvas, 0, 0, 64, 64)
  return {
    dataUrl: canvas.toDataURL("image/jpeg", 0.85),
    colorHex: dominantColor(colorCtx),
  }
}

export function Scanner() {
  const router = useRouter()
  const { addScan } = useSwatchStore()
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const streamRef = React.useRef<MediaStream | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const [phase, setPhase] = React.useState<Phase>("starting")
  const [kind, setKind] = React.useState<SwatchKind>("button")
  const [capture, setCapture] = React.useState<{
    dataUrl: string
    colorHex: string
  } | null>(null)

  const stopStream = React.useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
  }, [])

  // Callers are responsible for setting phase to "starting" first; every
  // setPhase below happens after an await, so this is safe from effects.
  const startStream = React.useCallback(async () => {
    try {
      // Throws (sync or async) when unsupported, insecure context, or denied.
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setPhase("streaming")
    } catch {
      setPhase("denied")
    }
  }, [])

  React.useEffect(() => {
    // Camera startup is an external-system effect; all setState calls in
    // startStream happen after awaits (never synchronously in this body).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void startStream()
    return stopStream
  }, [startStream, stopStream])

  const takePhoto = () => {
    const video = videoRef.current
    if (!video || video.videoWidth === 0) return
    setCapture(cropToDataUrl(video, video.videoWidth, video.videoHeight))
    stopStream()
    setPhase("review")
  }

  const onFilePicked: React.ChangeEventHandler<HTMLInputElement> = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      setCapture(cropToDataUrl(image, image.naturalWidth, image.naturalHeight))
      URL.revokeObjectURL(url)
      stopStream()
      setPhase("review")
    }
    image.src = url
    event.target.value = ""
  }

  const retake = () => {
    setCapture(null)
    setPhase("starting")
    void startStream()
  }

  const save = async () => {
    if (!capture) return
    setPhase("flying")
    await addScan({
      kind,
      imageDataUrl: capture.dataUrl,
      colorHex: capture.colorHex,
    })
    // Let the fly-away animation play before returning to the gallery,
    // where the new tile pulses into place.
    window.setTimeout(() => router.push("/"), 480)
  }

  const close = () => {
    stopStream()
    router.push("/")
  }

  const circular = kind === "button"

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black text-white">
      {/* Viewfinder */}
      <div className="relative flex-1 overflow-hidden">
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={cn(
            "absolute inset-0 h-full w-full object-cover",
            phase !== "streaming" && "opacity-0"
          )}
        />

        {phase === "starting" && (
          <div className="absolute inset-0 grid place-items-center">
            <p className="text-sm text-white/70">Starting camera…</p>
          </div>
        )}

        {phase === "denied" && (
          <div className="absolute inset-0 grid place-items-center px-8">
            <div className="flex max-w-xs flex-col items-center gap-3 text-center">
              <p className="text-sm text-white/80">
                Camera unavailable. You can still add an item from a photo.
              </p>
              <Button
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImageIcon />
                Choose a photo
              </Button>
            </div>
          </div>
        )}

        {/* Reticle */}
        {phase === "streaming" && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 grid place-items-center"
          >
            <motion.div
              layout
              className={cn(
                "h-[min(72vw,52vh)] w-[min(72vw,52vh)] border-2 border-white/80",
                "shadow-[0_0_0_100vmax_rgba(0,0,0,0.45)]",
                circular ? "rounded-full" : "rounded-2xl"
              )}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />
          </div>
        )}

        {/* Review overlay */}
        <AnimatePresence>
          {capture && (phase === "review" || phase === "flying") && (
            <div className="absolute inset-0 grid place-items-center bg-black">
              <motion.div
                initial={{ scale: 1.06, opacity: 0 }}
                animate={
                  phase === "flying"
                    ? { scale: 0.08, y: "42vh", opacity: 0 }
                    : { scale: 1, y: 0, opacity: 1 }
                }
                transition={
                  phase === "flying"
                    ? { duration: 0.45, ease: [0.5, 0, 0.75, 0.4] }
                    : { type: "spring", stiffness: 260, damping: 24 }
                }
                className={cn(
                  "h-[min(72vw,52vh)] w-[min(72vw,52vh)] overflow-hidden ring-2 ring-white/80",
                  circular ? "rounded-full" : "rounded-2xl"
                )}
              >
                <img
                  src={capture.dataUrl}
                  alt="Captured item"
                  className="h-full w-full object-cover"
                />
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <button
          type="button"
          aria-label="Close scanner"
          onClick={close}
          className="absolute top-[max(1rem,env(safe-area-inset-top))] left-4 grid size-9 cursor-pointer place-items-center rounded-full bg-white/15 backdrop-blur-sm"
        >
          <XIcon className="size-5" />
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center gap-4 px-6 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        {phase === "review" || phase === "flying" ? (
          <div className="flex w-full max-w-sm items-center gap-3">
            <Button
              variant="secondary"
              size="lg"
              className="flex-1"
              onClick={retake}
              disabled={phase === "flying"}
            >
              <RotateCcwIcon />
              Retake
            </Button>
            <Button
              size="lg"
              className="flex-1 bg-white text-black hover:bg-white/85"
              onClick={save}
              disabled={phase === "flying"}
            >
              {phase === "flying" ? "Adding…" : "Add to collection"}
            </Button>
          </div>
        ) : (
          <>
            <ToggleGroup
              value={[kind]}
              onValueChange={(value: string[]) => {
                const next = value[0] as SwatchKind | undefined
                if (next) setKind(next)
              }}
              variant="outline"
              size="sm"
              spacing={0}
              aria-label="What are you scanning?"
              className="border-white/20 [&_[data-slot=toggle-group-item]]:text-white"
            >
              <ToggleGroupItem value="button">Button</ToggleGroupItem>
              <ToggleGroupItem value="fabric">Fabric</ToggleGroupItem>
            </ToggleGroup>
            <div className="flex w-full items-center justify-center gap-10">
              <button
                type="button"
                aria-label="Pick from photos"
                onClick={() => fileInputRef.current?.click()}
                className="grid size-11 cursor-pointer place-items-center rounded-full bg-white/15"
              >
                <ImageIcon className="size-5" />
              </button>
              <motion.button
                type="button"
                aria-label="Capture"
                whileTap={{ scale: 0.86 }}
                onClick={takePhoto}
                disabled={phase !== "streaming"}
                className="size-18 cursor-pointer rounded-full border-4 border-white bg-white/25 disabled:opacity-40"
              />
              <span aria-hidden className="size-11" />
            </div>
          </>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={onFilePicked}
        className="hidden"
      />
    </div>
  )
}
