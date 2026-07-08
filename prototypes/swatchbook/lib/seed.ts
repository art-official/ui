import type {
  ButtonStyle,
  Swatch,
  SwatchKind,
  SwatchTexture,
} from "@/lib/types"

let counter = 0

function make(
  kind: SwatchKind,
  name: string,
  colorName: string,
  colorHex: string,
  material: string,
  texture: SwatchTexture,
  extra: Partial<
    Pick<Swatch, "buttonStyle" | "price" | "stockId" | "width" | "size">
  > = {}
): Swatch {
  counter++
  return {
    id: `catalog-${counter.toString().padStart(3, "0")}`,
    name,
    kind,
    source: "catalog",
    texture,
    colorName,
    colorHex,
    material,
    buttonStyle: extra.buttonStyle,
    price: extra.price,
    stockId: extra.stockId ?? `SB${(1000 + counter).toString()}`,
    width: extra.width,
    size: extra.size ?? 1,
    createdAt: 1700000000000 + counter * 1000,
  }
}

const b = (
  name: string,
  colorName: string,
  colorHex: string,
  material: string,
  texture: SwatchTexture,
  buttonStyle: ButtonStyle,
  extra: Partial<Pick<Swatch, "price" | "size">> = {}
) =>
  make("button", name, colorName, colorHex, material, texture, {
    buttonStyle,
    price: extra.price ?? "$0.85 each",
    size: extra.size,
  })

const f = (
  name: string,
  colorName: string,
  colorHex: string,
  material: string,
  texture: SwatchTexture,
  extra: Partial<Pick<Swatch, "price" | "width" | "size">> = {}
) =>
  make("fabric", name, colorName, colorHex, material, texture, {
    price: extra.price ?? "$25.00 yard",
    width: extra.width ?? '54"',
    size: extra.size ?? 2,
  })

export const CATALOG: Swatch[] = [
  // ── The blue wall ────────────────────────────────────────────────
  b("Midnight Corozo", "Navy", "#1e2a4a", "Corozo nut", "solid", "four-hole", {
    size: 2,
  }),
  b("Harbor Shank", "Marine Blue", "#28497c", "Resin", "solid", "shank"),
  b("Chambray Dome", "Dusty Blue", "#6b88a8", "Fabric-covered", "linen", "shank"),
  b("Delft Pearl", "Ice Blue", "#a8c4d8", "Mother of pearl", "pearl", "two-hole"),
  b("Ink Horn", "Blue Black", "#14192e", "Buffalo horn", "solid", "four-hole"),
  b("Regatta", "Cobalt", "#2242a8", "Resin", "solid", "four-hole"),
  b("Storm Tweed", "Slate", "#4a566a", "Wool-covered", "tweed", "shank", {
    size: 2,
  }),
  b("Glacier", "Pale Sky", "#c2d4e2", "Polyester", "solid", "two-hole"),
  b("Peacock Velvet Dot", "Teal", "#1e6468", "Velvet-covered", "velvet", "shank"),
  b("Naval Brass Crest", "Navy & Gold", "#243050", "Brass inlay", "metallic", "shank"),

  // ── The red / pink drawer ───────────────────────────────────────
  b("Cherry Lacquer", "Crimson", "#a8202a", "Lacquered resin", "solid", "four-hole", {
    size: 2,
  }),
  b("Ballet Slipper", "Blush", "#e8b4bc", "Polyester", "solid", "two-hole"),
  b("Raspberry Facet", "Magenta", "#b02460", "Cut resin", "solid", "shank"),
  b("Brick Corduroy", "Brick", "#8c3a2e", "Corduroy-covered", "corduroy", "shank"),
  b("Peppermint Twist", "Red & Cream", "#c8384a", "Printed resin", "printed", "two-hole", {
    size: 2,
  }),
  b("Bordeaux Horn", "Burgundy", "#5c1e28", "Horn", "solid", "four-hole"),
  b("Coral Blossom", "Coral", "#e8705c", "Resin", "solid", "two-hole"),
  b("Rosé Pearl", "Shell Pink", "#e8c8c4", "Mother of pearl", "pearl", "two-hole"),
  b("Crimson Crown", "Deep Red", "#8c1420", "Enamel & gilt", "metallic", "shank"),
  b("Fuchsia Satin Dome", "Fuchsia", "#c42878", "Satin-covered", "velvet", "shank"),

  // ── The neutral / tan drawer ────────────────────────────────────
  b("Bone Classic", "Bone", "#e4dcc8", "Corozo nut", "solid", "four-hole"),
  b("Butterscotch Swirl", "Amber", "#c88a3c", "Marbled resin", "printed", "four-hole", {
    size: 2,
  }),
  b("Walnut Ring", "Walnut", "#6e4a2a", "Wood", "solid", "two-hole"),
  b("Camel Hair", "Camel", "#b08a56", "Wool-covered", "tweed", "shank"),
  b("Antique Brass Rose", "Brass", "#9a7434", "Stamped brass", "metallic", "shank"),
  b("Oyster Shell", "Ivory", "#efe8d8", "Mother of pearl", "pearl", "two-hole", {
    size: 2,
  }),
  b("Pewter Dome", "Pewter", "#8a8a90", "Metal", "metallic", "shank"),
  b("Espresso Horn", "Dark Brown", "#3a2a1c", "Buffalo horn", "solid", "four-hole"),
  b("Oat Linen Wrap", "Oatmeal", "#d4c8ac", "Linen-covered", "linen", "shank"),
  b("Tortoise Classic", "Tortoise", "#7a4a22", "Acetate", "printed", "four-hole"),
  b("Silver Glitter Dome", "Silver", "#b8bcc4", "Glitter resin", "metallic", "shank"),
  b("Chalk", "White", "#f2f0ea", "Resin", "solid", "four-hole"),

  // ── Greens & odds ───────────────────────────────────────────────
  b("Meadow", "Spring Green", "#8cb46a", "Resin", "solid", "two-hole"),
  b("Olive Drab", "Olive", "#6a6a3e", "Corozo nut", "solid", "four-hole"),
  b("Jade Dome", "Jade", "#4a8a6a", "Glass", "pearl", "shank"),
  b("Chartreuse Pop", "Chartreuse", "#c8d44a", "Resin", "solid", "two-hole"),
  b("Forest Velvet", "Forest", "#22402e", "Velvet-covered", "velvet", "shank"),
  b("Lilac Pearl", "Lilac", "#b49ac8", "Mother of pearl", "pearl", "two-hole"),
  b("Aubergine Facet", "Aubergine", "#46224a", "Cut resin", "solid", "shank"),
  b("Goldenrod", "Goldenrod", "#d4a428", "Resin", "solid", "four-hole"),

  // ── Fabric: velvet collection ───────────────────────────────────
  f("Marine Blue Solid Velvet", "Navy", "#28497c", "100% Polyester", "velvet", {
    price: "$25.00 yard",
  }),
  f("Teal Solid Velvet", "Teal", "#1e6468", "100% Polyester", "velvet"),
  f("Aubergine Solid Velvet", "Plum", "#4a2a4e", "100% Polyester", "velvet"),
  f("Seafoam Solid Velvet", "Seafoam", "#a8ccc4", "100% Polyester", "velvet"),
  f("Garnet Solid Velvet", "Garnet", "#7c1e2a", "100% Polyester", "velvet"),
  f("Ochre Solid Velvet", "Ochre", "#c89434", "100% Polyester", "velvet"),
  f("Moss Solid Velvet", "Moss", "#5a6e3a", "100% Polyester", "velvet"),
  f("Dove Solid Velvet", "Dove Grey", "#b4b4b8", "100% Polyester", "velvet"),

  // ── Fabric: linens & weaves ─────────────────────────────────────
  f("Natural Slub Linen", "Natural", "#e0d6c0", "100% Linen", "linen", {
    price: "$18.00 yard",
    width: '58"',
  }),
  f("Flax Basketweave", "Flax", "#c8b894", "Linen blend", "linen", {
    price: "$22.00 yard",
  }),
  f("Graphite Chenille", "Graphite", "#4a4a50", "Poly chenille", "corduroy", {
    price: "$28.00 yard",
  }),
  f("Harvest Tweed", "Multi Tan", "#a08050", "Wool blend", "tweed", {
    price: "$32.00 yard",
  }),
  f("Sky Wide-Wale Corduroy", "Sky", "#8cb4d0", "100% Cotton", "corduroy", {
    price: "$19.00 yard",
  }),

  // ── Fabric: prints ──────────────────────────────────────────────
  f("Songbird Chinoiserie", "Ivory Multi", "#e8e0d0", "Linen print", "printed", {
    price: "$38.00 yard",
    size: 2,
  }),
  f("Night Garden Jacobean", "Black Multi", "#2a2622", "Linen print", "printed", {
    price: "$38.00 yard",
  }),
  f("Heron Botanical", "Cream Multi", "#ece4d2", "Cotton-linen print", "printed", {
    price: "$34.00 yard",
  }),
  f("Gingham Picnic", "Peach Check", "#e8c4a8", "Cotton", "printed", {
    price: "$14.00 yard",
    width: '44"',
  }),
  f("Diamond Matelassé", "Silver Grey", "#c4c4c8", "Cotton jacquard", "printed", {
    price: "$26.00 yard",
  }),
]
