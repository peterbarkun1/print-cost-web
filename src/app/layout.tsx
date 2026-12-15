import type { Metadata, Viewport } from "next"
import type { ReactNode } from "react"
import "./globals.css"

export const metadata: Metadata = {
  title: "3D Cost & Profit — 3D Print Cost Calculator (.stl / .3mf / .gcode)",
  description:
    "Calculate 3D printing cost, AMS purge waste, electricity, depreciation, profit margin and generate branded client PDF/PNG quotes from .stl, .3mf and .gcode files.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "3D Cost"
  },
  icons: {
    icon: "/logo.jpg",
    apple: "/logo.jpg"
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3F6F5" },
    { media: "(prefers-color-scheme: dark)", color: "#0D1114" }
  ],
  width: "device-width",
  initialScale: 1
}

interface RootLayoutProps {
  children: ReactNode
}

const RootLayout = ({ children }: RootLayoutProps) => {
  return (
    <html lang="ru" className="dark" suppressHydrationWarning>
      <body className="min-h-screen">{children}</body>
    </html>
  )
}

export default RootLayout
