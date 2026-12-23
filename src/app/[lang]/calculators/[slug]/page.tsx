import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SeoLandingShell } from "@/components/SeoLandingShell"
import type { SeoRelatedLink } from "@/components/SeoLandingShell"
import { SEO_CALCULATOR_PAGES } from "@/lib/seoCalculators"
import {
  buildSeoHreflangMap,
  getLocalizedSeoCalculator,
  getSeoCalculatorPath,
  isNonEnSeoLocale,
  NON_EN_SEO_LOCALES
} from "@/lib/seoLocales"

interface LocalizedSlugPageProps {
  params: Promise<{ lang: string; slug: string }>
}

export const dynamicParams = false

export const generateStaticParams = () =>
  NON_EN_SEO_LOCALES.flatMap((lang) =>
    SEO_CALCULATOR_PAGES.map((page) => ({
      lang,
      slug: page.slug
    }))
  )

export const generateMetadata = async ({ params }: LocalizedSlugPageProps): Promise<Metadata> => {
  const { lang, slug } = await params
  if (!isNonEnSeoLocale(lang)) return {}
  const config = getLocalizedSeoCalculator(slug, lang)
  if (!config) return {}

  const canonicalPath = getSeoCalculatorPath(lang, config.slug)
  return {
    title: config.metaTitle,
    description: config.metaDescription,
    alternates: {
      canonical: canonicalPath,
      languages: buildSeoHreflangMap(config.slug)
    },
    openGraph: {
      type: "website",
      url: canonicalPath,
      title: `${config.metaTitle} | 3D Cost & Profit`,
      description: config.metaDescription,
      images: [
        {
          url: "/og-image.png",
          width: 1024,
          height: 500,
          alt: config.h1
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title: `${config.metaTitle} | 3D Cost & Profit`,
      description: config.metaDescription,
      images: ["/og-image.png"]
    }
  }
}

const LocalizedCalculatorSlugPage = async ({ params }: LocalizedSlugPageProps) => {
  const { lang, slug } = await params
  if (!isNonEnSeoLocale(lang)) {
    notFound()
  }
  const config = getLocalizedSeoCalculator(slug, lang)
  if (!config) {
    notFound()
  }

  const relatedLinks: SeoRelatedLink[] = config.relatedSlugs
    .map((relSlug) => getLocalizedSeoCalculator(relSlug, lang))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => ({
      href: getSeoCalculatorPath(lang, item.slug),
      label: item.shortLabel
    }))

  const currentPath = getSeoCalculatorPath(lang, config.slug)

  return (
    <SeoLandingShell
      locale={lang}
      slug={config.slug}
      badge={config.badge}
      h1={config.h1}
      subtitle={config.subtitle}
      ctaHref={config.ctaHref}
      ctaLabel={config.ctaLabel}
      highlights={config.highlights}
      specCards={config.specCards}
      sections={config.sections}
      faqs={config.faqs}
      relatedLinks={relatedLinks}
      currentPath={currentPath}
    />
  )
}

export default LocalizedCalculatorSlugPage
