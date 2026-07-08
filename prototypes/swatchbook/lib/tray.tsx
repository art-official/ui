"use client"

import * as React from "react"

import type { Swatch } from "@/lib/types"

export interface Tray {
  ids: string[]
  prompt: string
  add: (id: string) => void
  remove: (id: string) => void
  clear: () => void
  setPrompt: (prompt: string) => void
  has: (id: string) => boolean
}

const TrayContext = React.createContext<Tray | null>(null)

export function useTray(): Tray {
  const tray = React.useContext(TrayContext)
  if (!tray) {
    throw new Error("useTray must be used within TrayProvider")
  }
  return tray
}

export function TrayProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = React.useState<string[]>([])
  const [prompt, setPrompt] = React.useState("")

  const add = React.useCallback((id: string) => {
    setIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }, [])

  const remove = React.useCallback((id: string) => {
    setIds((prev) => prev.filter((v) => v !== id))
  }, [])

  const clear = React.useCallback(() => {
    setIds([])
    setPrompt("")
  }, [])

  const has = React.useCallback((id: string) => ids.includes(id), [ids])

  const tray = React.useMemo<Tray>(
    () => ({ ids, prompt, add, remove, clear, setPrompt, has }),
    [ids, prompt, add, remove, clear, has]
  )

  return <TrayContext.Provider value={tray}>{children}</TrayContext.Provider>
}

/**
 * Composes the generation payload for phase 2 (fal.ai / Nano Banana 2).
 * Swatch references become material/color descriptors alongside the
 * user's free-text prompt.
 */
export function buildGenerationPrompt(
  prompt: string,
  swatches: Swatch[]
): string {
  const descriptors = swatches.map(
    (s) =>
      `${s.name} (${s.kind}, ${s.colorName} ${s.colorHex}, ${s.material})`
  )
  return [prompt.trim(), ...descriptors].filter(Boolean).join("\n")
}
