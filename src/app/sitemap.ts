import type { MetadataRoute } from "next"
import { SEO_CALCULATOR_PAGES } from "@/lib/seoCalculators"
import { ALL_SEO_LOCALES, buildSeoHreflangMap, getSeoCalculatorPath } from "@/lib/seoLocales"

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://3dcostprofit.com"

const toAbsoluteAlternates = (relMap: Record<string, string>): Record<string, string> => {
  const abs: Record<string, string> = {}
  Object.entries(relMap).forEach(([code, relPath]) => {
    abs[code] = `${SITE_URL}${relPath}`
  })
  return abs
}

const sitemap = (): MetadataRoute.Sitemap => {
  const now = new Date()

  const hubAlternates = toAbsoluteAlternates(buildSeoHreflangMap())
  const hubEntries: MetadataRoute.Sitemap = ALL_SEO_LOCALES.map((lang) => ({
    url: `${SITE_URL}${getSeoCalculatorPath(lang)}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: lang === "en" ? 0.95 : 0.9,
    alternates: {
      languages: hubAlternates
    }
  }))

  const calculatorEntries: MetadataRoute.Sitemap = SEO_CALCULATOR_PAGES.flatMap((page) => {
    const slugAlternates = toAbsoluteAlternates(buildSeoHreflangMap(page.slug))
    return ALL_SEO_LOCALES.map((lang) => ({
      url: `${SITE_URL}${getSeoCalculatorPath(lang, page.slug)}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: page.category === "workflow" ? (lang === "en" ? 0.9 : 0.85) : lang === "en" ? 0.85 : 0.8,
      alternates: {
        languages: slugAlternates
      }
    }))
  })

  return [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1
    },
    ...hubEntries,
    ...calculatorEntries,
    {
      url: `${SITE_URL}/stl-calculator`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9
    },
    {
      url: `${SITE_URL}/3mf-gcode-calculator`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9
    },
    {
      url: `${SITE_URL}/sla-resin-calculator`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9
    },
    {
      url: `${SITE_URL}/partners`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4
    },
    {
      url: `${SITE_URL}/delete-account`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3
    }
  ]
}

export default sitemap
