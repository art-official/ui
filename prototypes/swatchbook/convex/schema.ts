import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

// Catalog swatches ship with the client as seed data; Convex stores the
// user's scans. Phase 2 (auth) will add a userId column + index here.
export default defineSchema({
  scans: defineTable({
    name: v.string(),
    kind: v.union(v.literal("button"), v.literal("fabric")),
    colorName: v.string(),
    colorHex: v.string(),
    material: v.string(),
    notes: v.optional(v.string()),
    size: v.union(v.literal(1), v.literal(2)),
    imageStorageId: v.id("_storage"),
  }),
})
