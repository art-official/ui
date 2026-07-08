"use client"

import * as React from "react"
import {
  ConvexProvider,
  ConvexReactClient,
  useMutation,
  useQuery,
} from "convex/react"

import { api } from "@/convex/_generated/api"
import type { Id } from "@/convex/_generated/dataModel"
import { CATALOG } from "@/lib/seed"
import type { NewScan, Swatch, SwatchPatch } from "@/lib/types"

export interface SwatchStore {
  swatches: Swatch[]
  ready: boolean
  mode: "local" | "convex"
  /** Id of the most recently scanned swatch, for the arrival animation. */
  lastAddedId: string | null
  addScan: (scan: NewScan) => Promise<string>
  updateScan: (id: string, patch: SwatchPatch) => Promise<void>
  removeScan: (id: string) => Promise<void>
}

const SwatchStoreContext = React.createContext<SwatchStore | null>(null)

export function useSwatchStore(): SwatchStore {
  const store = React.useContext(SwatchStoreContext)
  if (!store) {
    throw new Error("useSwatchStore must be used within SwatchesProvider")
  }
  return store
}

function scanDefaults(scan: NewScan) {
  return {
    name: scan.kind === "button" ? "Scanned button" : "Scanned swatch",
    colorName: "Untitled color",
    material: "Not identified yet",
    size: (scan.kind === "fabric" ? 2 : 1) as 1 | 2,
  }
}

/* ── Local adapter (no Convex configured) ─────────────────────────── */

const LOCAL_KEY = "swatchbook:scans:v1"
const NO_SCANS: Swatch[] = []

/**
 * localStorage-backed external store so scans survive reloads and can be
 * read via useSyncExternalStore (SSR-safe: server snapshot is empty).
 */
const localScans = {
  cache: null as Swatch[] | null,
  listeners: new Set<() => void>(),
  read(): Swatch[] {
    if (this.cache === null) {
      try {
        const raw = window.localStorage.getItem(LOCAL_KEY)
        this.cache = raw ? (JSON.parse(raw) as Swatch[]) : NO_SCANS
      } catch {
        this.cache = NO_SCANS
      }
    }
    return this.cache
  },
  write(next: Swatch[]) {
    this.cache = next
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(next))
    this.listeners.forEach((listener) => listener())
  },
  subscribe: (listener: () => void) => {
    localScans.listeners.add(listener)
    return () => localScans.listeners.delete(listener)
  },
  getSnapshot: () => localScans.read(),
  getServerSnapshot: () => NO_SCANS,
}

function LocalSwatchesProvider({ children }: { children: React.ReactNode }) {
  const scans = React.useSyncExternalStore(
    localScans.subscribe,
    localScans.getSnapshot,
    localScans.getServerSnapshot
  )
  const [lastAddedId, setLastAddedId] = React.useState<string | null>(null)

  const addScan = React.useCallback(async (scan: NewScan) => {
    const defaults = scanDefaults(scan)
    const swatch: Swatch = {
      id: `scan-${crypto.randomUUID()}`,
      kind: scan.kind,
      source: "scanned",
      texture: "solid",
      colorHex: scan.colorHex,
      imageUrl: scan.imageDataUrl,
      createdAt: Date.now(),
      ...defaults,
    }
    localScans.write([swatch, ...localScans.read()])
    setLastAddedId(swatch.id)
    return swatch.id
  }, [])

  const updateScan = React.useCallback(
    async (id: string, patch: SwatchPatch) => {
      localScans.write(
        localScans.read().map((s) => (s.id === id ? { ...s, ...patch } : s))
      )
    },
    []
  )

  const removeScan = React.useCallback(async (id: string) => {
    localScans.write(localScans.read().filter((s) => s.id !== id))
  }, [])

  const store = React.useMemo<SwatchStore>(
    () => ({
      swatches: [...scans, ...CATALOG],
      ready: true,
      mode: "local",
      lastAddedId,
      addScan,
      updateScan,
      removeScan,
    }),
    [scans, lastAddedId, addScan, updateScan, removeScan]
  )

  return (
    <SwatchStoreContext.Provider value={store}>
      {children}
    </SwatchStoreContext.Provider>
  )
}

/* ── Convex adapter ───────────────────────────────────────────────── */

async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const response = await fetch(dataUrl)
  return await response.blob()
}

function ConvexSwatchesStore({ children }: { children: React.ReactNode }) {
  const scans = useQuery(api.scans.list, {})
  const generateUploadUrl = useMutation(api.scans.generateUploadUrl)
  const createScan = useMutation(api.scans.create)
  const updateScanMutation = useMutation(api.scans.update)
  const removeScanMutation = useMutation(api.scans.remove)
  const [lastAddedId, setLastAddedId] = React.useState<string | null>(null)

  const addScan = React.useCallback(
    async (scan: NewScan) => {
      const defaults = scanDefaults(scan)
      const uploadUrl = await generateUploadUrl({})
      const blob = await dataUrlToBlob(scan.imageDataUrl)
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": blob.type || "image/jpeg" },
        body: blob,
      })
      if (!result.ok) {
        throw new Error("Image upload failed")
      }
      const { storageId } = (await result.json()) as {
        storageId: Id<"_storage">
      }
      const id = await createScan({
        kind: scan.kind,
        colorHex: scan.colorHex,
        imageStorageId: storageId,
        ...defaults,
      })
      setLastAddedId(id)
      return id
    },
    [generateUploadUrl, createScan]
  )

  const updateScan = React.useCallback(
    async (id: string, patch: SwatchPatch) => {
      await updateScanMutation({ id: id as Id<"scans">, ...patch })
    },
    [updateScanMutation]
  )

  const removeScan = React.useCallback(
    async (id: string) => {
      await removeScanMutation({ id: id as Id<"scans"> })
    },
    [removeScanMutation]
  )

  const store = React.useMemo<SwatchStore>(() => {
    const scanned: Swatch[] = (scans ?? []).map((scan) => ({
      id: scan._id,
      name: scan.name,
      kind: scan.kind,
      source: "scanned",
      texture: "solid",
      colorName: scan.colorName,
      colorHex: scan.colorHex,
      material: scan.material,
      notes: scan.notes,
      imageUrl: scan.imageUrl ?? undefined,
      size: scan.size,
      createdAt: scan._creationTime,
    }))
    return {
      swatches: [...scanned, ...CATALOG],
      ready: scans !== undefined,
      mode: "convex",
      lastAddedId,
      addScan,
      updateScan,
      removeScan,
    }
  }, [scans, lastAddedId, addScan, updateScan, removeScan])

  return (
    <SwatchStoreContext.Provider value={store}>
      {children}
    </SwatchStoreContext.Provider>
  )
}

function ConvexSwatchesProvider({
  url,
  children,
}: {
  url: string
  children: React.ReactNode
}) {
  const [client] = React.useState(() => new ConvexReactClient(url))
  return (
    <ConvexProvider client={client}>
      <ConvexSwatchesStore>{children}</ConvexSwatchesStore>
    </ConvexProvider>
  )
}

/* ── Entry point ──────────────────────────────────────────────────── */

const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL

export function SwatchesProvider({ children }: { children: React.ReactNode }) {
  if (CONVEX_URL) {
    return (
      <ConvexSwatchesProvider url={CONVEX_URL}>
        {children}
      </ConvexSwatchesProvider>
    )
  }
  return <LocalSwatchesProvider>{children}</LocalSwatchesProvider>
}
