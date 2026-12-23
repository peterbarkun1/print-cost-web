import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SeoLandingShell } from "@/components/SeoLandingShell"
import type { SeoRelatedLink } from "@/components/SeoLandingShell"
import { getSeoCalculatorBySlug, SEO_CALCULATOR_PAGES } from "@/lib/seoCalculators"
import { buildSeoHreflangMap } from "@/lib/seoLocales"

interface CalculatorSlugPageProps {
  params: Promise<{ slug: string }>
}

export const dynamicParams = false

export const generateStaticParams = () =>
  SEO_CALCULATOR_PAGES.map((page) => ({
    slug: page.slug
  }))

export const generateMetadata = async ({ params }: CalculatorSlugPageProps): Promise<Metadata> => {
  const { slug } = await params
  const config = getSeoCalculatorBySlug(slug)
  if (!config) return {}

  const canonicalPath = `/calculators/${config.slug}`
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

const CalculatorSlugPage = async ({ params }: CalculatorSlugPageProps) => {
  const { slug } = await params
  const config = getSeoCalculatorBySlug(slug)
  if (!config) {
    notFound()
  }

  const relatedLinks: SeoRelatedLink[] = config.relatedSlugs
    .map((relSlug) => getSeoCalculatorBySlug(relSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => ({
      href: `/calculators/${item.slug}`,
      label: item.shortLabel
    }))

  return (
    <SeoLandingShell
      locale="en"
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
      currentPath={`/calculators/${config.slug}`}
    />
  )
}

export default CalculatorSlugPage
