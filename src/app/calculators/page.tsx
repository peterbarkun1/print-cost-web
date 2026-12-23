import type { Metadata } from "next"
import { SeoHubView } from "@/components/SeoHubView"
import { buildSeoHreflangMap, SEO_HUB_STRINGS } from "@/lib/seoLocales"

export const metadata: Metadata = {
  title: SEO_HUB_STRINGS.en.metaTitle,
  description: SEO_HUB_STRINGS.en.metaDescription,
  alternates: {
    canonical: "/calculators",
    languages: buildSeoHreflangMap()
  },
  openGraph: {
    title: `${SEO_HUB_STRINGS.en.metaTitle} | 3D Cost & Profit`,
    description: SEO_HUB_STRINGS.en.metaDescription,
    url: "/calculators"
  }
}

const CalculatorsHubPage = () => <SeoHubView locale="en" />

export default CalculatorsHubPage
