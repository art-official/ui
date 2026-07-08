import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { SwatchesProvider } from "@/lib/store"
import { TrayProvider } from "@/lib/tray"
import { cn } from "@/lib/utils"

const fontSans = Geist({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: "Swatchbook",
  description:
    "A digital notions wall — browse, scan, and create with buttons and fabric swatches.",
  appleWebApp: {
    capable: true,
    title: "Swatchbook",
    statusBarStyle: "default",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        fontSans.variable
      )}
    >
      <body>
        <ThemeProvider forcedTheme="light">
          <SwatchesProvider>
            <TrayProvider>{children}</TrayProvider>
          </SwatchesProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
