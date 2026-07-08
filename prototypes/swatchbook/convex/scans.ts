import { mutation, query } from "./_generated/server"
import { v } from "convex/values"

// NOTE: Single-user prototype — no auth yet. Before this app is shared,
// add ctx.auth.getUserIdentity() checks and a userId column (phase 2).

const scanValidator = v.object({
  _id: v.id("scans"),
  _creationTime: v.number(),
  name: v.string(),
  kind: v.union(v.literal("button"), v.literal("fabric")),
  colorName: v.string(),
  colorHex: v.string(),
  material: v.string(),
  notes: v.optional(v.string()),
  size: v.union(v.literal(1), v.literal(2)),
  imageStorageId: v.id("_storage"),
  imageUrl: v.union(v.string(), v.null()),
})

export const list = query({
  args: {},
  returns: v.array(scanValidator),
  handler: async (ctx) => {
    // Prototype scale: a personal scan collection stays well under
    // pagination thresholds. Revisit with pagination in phase 2.
    const scans = await ctx.db.query("scans").order("desc").take(500)
    return await Promise.all(
      scans.map(async (scan) => ({
        ...scan,
        imageUrl: await ctx.storage.getUrl(scan.imageStorageId),
      }))
    )
  },
})

export const generateUploadUrl = mutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl()
  },
})

export const create = mutation({
  args: {
    name: v.string(),
    kind: v.union(v.literal("button"), v.literal("fabric")),
    colorName: v.string(),
    colorHex: v.string(),
    material: v.string(),
    size: v.union(v.literal(1), v.literal(2)),
    imageStorageId: v.id("_storage"),
  },
  returns: v.id("scans"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("scans", args)
  },
})

export const update = mutation({
  args: {
    id: v.id("scans"),
    name: v.optional(v.string()),
    colorName: v.optional(v.string()),
    material: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { id, ...patch } = args
    const scan = await ctx.db.get(id)
    if (!scan) {
      throw new Error("Scan not found")
    }
    const updates: Partial<typeof patch> = {}
    if (patch.name !== undefined) updates.name = patch.name
    if (patch.colorName !== undefined) updates.colorName = patch.colorName
    if (patch.material !== undefined) updates.material = patch.material
    if (patch.notes !== undefined) updates.notes = patch.notes
    await ctx.db.patch(id, updates)
    return null
  },
})

export const remove = mutation({
  args: { id: v.id("scans") },
  returns: v.null(),
  handler: async (ctx, args) => {
    const scan = await ctx.db.get(args.id)
    if (!scan) {
      throw new Error("Scan not found")
    }
    await ctx.storage.delete(scan.imageStorageId)
    await ctx.db.delete(args.id)
    return null
  },
})
