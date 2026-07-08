# Swatchbook

A digital notions wall — a mobile-first gallery of buttons and fabric swatches you can browse, scan in from the real world, and (soon) use as references for image generation.

Inspired by the button walls and swatch racks of a fabric store: a clean white grid of "specimen cups", tap any item for a close-up, scan new finds with your camera Pokédex-style, and collect swatches into a prompt tray.

## Stack

- **Next.js 16** (App Router) · React 19 · TypeScript strict
- **Tailwind CSS v4** + **shadcn/ui** (Base UI primitives)
- **Motion** (motion.dev) for all animation
- **Convex** for synced storage of scans (with a localStorage fallback when Convex isn't configured)
- **embla** carousel for the swipeable detail gallery

## Running it

```bash
pnpm install
pnpm dev
```

That's it for local-only mode — the catalog is seeded client-side and scans persist to `localStorage`.

### With Convex sync (recommended)

```bash
npx convex dev        # in one terminal (creates .env.local)
pnpm dev              # in another
```

When `NEXT_PUBLIC_CONVEX_URL` is set, scans are stored in Convex (images in Convex file storage) and sync across devices in realtime.

### Testing the camera on your phone

`getUserMedia` requires HTTPS. Easiest path: `pnpm dev` + a tunnel (e.g. `ngrok http 3000`), or deploy to Vercel.

## Structure

```
app/
  page.tsx            # Gallery: grid + filters + detail + prompt tray
  scan/page.tsx       # Camera capture flow
convex/
  schema.ts           # scans table (catalog ships as client seed data)
  scans.ts            # list/create/update/remove + upload URL
components/
  swatch-art.tsx      # Procedural button/fabric rendering (no image assets)
  gallery/            # grid, tile, filter bar, detail drawer/dialog
  capture/scanner.tsx # viewfinder, reticle, review, fly-away animation
  prompt/prompt-tray.tsx
lib/
  seed.ts             # ~60-item catalog inspired by real notions walls
  store.tsx           # Convex/local data adapters behind one context
  tray.tsx            # prompt tray state + generation payload builder
```

## Roadmap

- **Phase 2 — generation:** fal.ai (Nano Banana 2) wired to the prompt tray; swatch images as style references; results gallery backed by Convex.
- **Phase 2 — cleanup:** background removal for scans (`@imgly/background-removal` client-side, or a fal.ai segmentation model).
- **Phase 2 — auth:** Convex auth + per-user scans (schema is annotated where userId lands).
- Multiple photos per scan; PWA install polish; color-family filters.
