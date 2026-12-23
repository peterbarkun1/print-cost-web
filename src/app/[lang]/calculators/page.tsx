import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SeoHubView } from "@/components/SeoHubView"
import {
  buildSeoHreflangMap,
  getSeoCalculatorPath,
  isNonEnSeoLocale,
  NON_EN_SEO_LOCALES,
  SEO_HUB_STRINGS
} from "@/lib/seoLocales"

interface LocalizedHubPageProps {
  params: Promise<{ lang: string }>
}

export const dynamicParams = false

export const generateStaticParams = () =>
  NON_EN_SEO_LOCALES.map((lang) => ({ lang }))

export const generateMetadata = async ({ params }: LocalizedHubPageProps): Promise<Metadata> => {
  const { lang } = await params
  if (!isNonEnSeoLocale(lang)) return {}

  const hubStr = SEO_HUB_STRINGS[lang]
  const canonicalPath = getSeoCalculatorPath(lang)
  return {
    title: hubStr.metaTitle,
    description: hubStr.metaDescription,
    alternates: {
      canonical: canonicalPath,
      languages: buildSeoHreflangMap()
    },
    openGraph: {
      type: "website",
      url: canonicalPath,
      title: `${hubStr.metaTitle} | 3D Cost & Profit`,
      description: hubStr.metaDescription
    }
  }
}

const LocalizedCalculatorsHubPage = async ({ params }: LocalizedHubPageProps) => {
  const { lang } = await params
  if (!isNonEnSeoLocale(lang)) {
    notFound()
  }

  return <SeoHubView locale={lang} />
}

export default LocalizedCalculatorsHubPage
