import type { Metadata } from "next"
import type { ReactNode } from "react"
import "./globals.css"

export const metadata: Metadata = {
  title: "3D Cost & Profit — 3D Print Cost Calculator (.stl / .3mf / .gcode)",
  description:
    "Calculate 3D printing cost, AMS purge waste, electricity, depreciation, profit margin and generate branded client PDF/PNG quotes from .stl, .3mf and .gcode files.",
  icons: {
    icon: "/logo.jpg",
    apple: "/logo.jpg"
  }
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
