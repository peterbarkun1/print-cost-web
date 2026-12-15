import type { MetadataRoute } from "next"

const manifest = (): MetadataRoute.Manifest => ({
  name: "3D Cost & Profit — 3D Print Pricing Studio",
  short_name: "3D Cost",
  description:
    "Calculate 3D printing cost, AMS purge waste, electricity, depreciation, profit margin and generate client PDF/PNG quotes from .stl, .3mf and .gcode files.",
  start_url: "/",
  display: "standalone",
  background_color: "#0D1114",
  theme_color: "#0E8A63",
  orientation: "portrait-primary",
  icons: [
    {
      src: "/logo.jpg",
      sizes: "512x512",
      type: "image/jpeg",
      purpose: "any"
    },
    {
      src: "/logo.jpg",
      sizes: "512x512",
      type: "image/jpeg",
      purpose: "maskable"
    }
  ]
})

export default manifest
