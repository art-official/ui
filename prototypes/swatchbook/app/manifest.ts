import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Swatchbook",
    short_name: "Swatchbook",
    description:
      "A digital notions wall — browse, scan, and create with buttons and fabric swatches.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
  }
}
