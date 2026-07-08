import { fileURLToPath } from "node:url"
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // This app lives inside a larger repo; pin the workspace root so
  // Turbopack doesn't infer it from the monorepo lockfile.
  turbopack: {
    root: fileURLToPath(new URL(".", import.meta.url)),
  },
}

export default nextConfig
