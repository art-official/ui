export type SwatchKind = "button" | "fabric"

export type SwatchSource = "catalog" | "scanned"

export type SwatchTexture =
  | "solid"
  | "velvet"
  | "linen"
  | "corduroy"
  | "tweed"
  | "pearl"
  | "metallic"
  | "printed"

export type ButtonStyle = "four-hole" | "two-hole" | "shank"

export interface Swatch {
  id: string
  name: string
  kind: SwatchKind
  source: SwatchSource
  texture: SwatchTexture
  colorName: string
  colorHex: string
  material: string
  buttonStyle?: ButtonStyle
  price?: string
  stockId?: string
  /** Fabric width, e.g. `54"` */
  width?: string
  notes?: string
  /** Present for scanned swatches (data URL or Convex storage URL). */
  imageUrl?: string
  /** Grid span: 1 = small tile, 2 = large tile. */
  size: 1 | 2
  createdAt: number
}

export interface NewScan {
  kind: SwatchKind
  imageDataUrl: string
  colorHex: string
}

export interface SwatchPatch {
  name?: string
  colorName?: string
  material?: string
  notes?: string
}

export type SourceFilter = "all" | SwatchSource
export type KindFilter = "all" | SwatchKind
