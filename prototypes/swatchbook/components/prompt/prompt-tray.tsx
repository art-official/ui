"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { SparklesIcon, XIcon } from "lucide-react"

import { SwatchArt } from "@/components/swatch-art"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useSwatchStore } from "@/lib/store"
import { buildGenerationPrompt, useTray } from "@/lib/tray"

export function PromptTray() {
  const tray = useTray()
  const { swatches } = useSwatchStore()
  const [notice, setNotice] = React.useState(false)

  const selected = tray.ids
    .map((id) => swatches.find((s) => s.id === id))
    .filter((s) => s !== undefined)

  const generate = () => {
    // Phase 2: send to fal.ai (Nano Banana 2) with swatch images as
    // style references. Payload preview:
    console.log(buildGenerationPrompt(tray.prompt, selected))
    setNotice(true)
    window.setTimeout(() => setNotice(false), 2600)
  }

  return (
    <AnimatePresence>
      {selected.length > 0 && (
        <motion.div
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          exit={{ y: "110%" }}
          transition={{ type: "spring", stiffness: 320, damping: 32 }}
          className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-2xl px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <div className="rounded-2xl border bg-background/95 p-3 shadow-[0_8px_32px_rgba(0,0,0,0.12)] backdrop-blur-sm">
            <div className="scrollbar-none flex items-center gap-2 overflow-x-auto pb-2">
              <AnimatePresence mode="popLayout">
                {selected.map((swatch) => (
                  <motion.div
                    key={swatch.id}
                    layout
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    transition={{ type: "spring", stiffness: 400, damping: 26 }}
                    className="group relative shrink-0"
                  >
                    <SwatchArt swatch={swatch} className="w-11" />
                    <button
                      type="button"
                      aria-label={`Remove ${swatch.name} from prompt`}
                      onClick={() => tray.remove(swatch.id)}
                      className="absolute -top-1 -right-1 grid size-4.5 cursor-pointer place-items-center rounded-full bg-foreground text-background shadow-sm"
                    >
                      <XIcon className="size-3" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
              <button
                type="button"
                onClick={tray.clear}
                className="ml-auto shrink-0 cursor-pointer text-xs text-muted-foreground hover:text-foreground"
              >
                Clear
              </button>
            </div>
            <div className="flex items-end gap-2">
              <Textarea
                value={tray.prompt}
                onChange={(e) => tray.setPrompt(e.target.value)}
                placeholder="Describe what to create with these…"
                rows={1}
                className="max-h-28 min-h-9 flex-1 resize-none"
                aria-label="Generation prompt"
              />
              <Button size="lg" onClick={generate} disabled={notice}>
                <SparklesIcon />
                Generate
              </Button>
            </div>
            <AnimatePresence>
              {notice && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="pt-2 text-center text-xs text-muted-foreground"
                >
                  Generation with Nano Banana 2 via fal.ai lands in phase 2 —
                  prompt payload logged to console.
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
