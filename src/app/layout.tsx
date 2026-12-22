import type { Metadata, Viewport } from "next"
import type { ReactNode } from "react"
import { AnalyticsScripts } from "@/components/Analytics"
import { TelegramMiniAppBridge } from "@/components/TelegramMiniAppBridge"
import "./globals.css"

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://3dcostprofit.com"

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "3D Cost & Profit — Калькулятор себестоимости 3D-печати (.stl / .3mf / .gcode)",
    template: "%s | 3D Cost & Profit"
  },
  description:
    "Бесплатный онлайн-калькулятор стоимости и прибыли 3D-печати (FDM и SLA): парсинг .stl, .3mf и .gcode в браузере, учёт AMS-продувки, амортизации, брака, генерация КП в PNG/PDF и облачная синхронизация с Android и iOS.",
  keywords: [
    "калькулятор 3D печати",
    "расчет стоимости 3D печати",
    "себестоимость 3D печати",
    "3D print cost calculator",
    "3MF cost calculator",
    "STL weight estimator",
    "GCODE cost calculator",
    "Bambu Lab AMS cost",
    "FDM SLA pricing",
    "3D Cost and Profit"
  ],
  alternates: {
    canonical: "/"
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "3D Cost & Profit",
    title: "3D Cost & Profit — 3D Print Cost Calculator (.stl / .3mf / .gcode)",
    description:
      "Calculate 3D printing cost, AMS purge waste, electricity, depreciation, profit margin and generate branded PNG/PDF client quotes locally in your browser.",
    images: [
      {
        url: "/og-image.png",
        width: 1024,
        height: 500,
        alt: "3D Cost & Profit — 3D Print Cost Calculator"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "3D Cost & Profit — 3D Print Cost Calculator (.stl / .3mf / .gcode)",
    description:
      "Free 3D print pricing studio: drop .stl, .3mf, or .gcode, track spools & sync across PC, Android, and iOS.",
    images: ["/og-image.png"]
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || [
      "IHMjVIp-cs1MQwrlyIUyirqjKGUChnxqN_KPa5r39Aw",
      "bUTkBeKu77BcTfQ0r0vohJJrCjieRCcUtRbrxJUB27g"
    ],
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || [
      "a4d26434045c5f8a",
      "c2fa842e21a70996"
    ]
  },
  other: {
    "printables:app": "https://www.printables.com/app/BRXJXNn"
  },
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

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "3D Cost & Profit",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web, Android, iOS",
  url: SITE_URL,
  image: `${SITE_URL}/og-image.png`,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD"
  },
  author: {
    "@type": "Person",
    name: "Peter Barkun",
    url: "https://github.com/peterbarkun1"
  },
  description:
    "Online 3D printing cost and profit calculator supporting FDM & SLA, client-side .stl/.3mf/.gcode parsing, AMS purge waste, branded PNG/PDF quotes, and cross-platform cloud sync."
}

interface RootLayoutProps {
  children: ReactNode
}

const RootLayout = ({ children }: RootLayoutProps) => {
  return (
    <html lang="ru" className="dark" suppressHydrationWarning>
      <body className="min-h-screen">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <TelegramMiniAppBridge />
        <AnalyticsScripts />
      </body>
    </html>
  )
}

export default RootLayout
