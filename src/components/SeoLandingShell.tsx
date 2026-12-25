import Link from "next/link"
import { ArrowRight, CheckCircle2, Globe, Smartphone } from "lucide-react"
import type { LanguageCode } from "@/types/calculator"
import {
  ALL_SEO_LOCALES,
  getSeoCalculatorPath,
  SEO_HUB_STRINGS,
  SEO_LOCALE_PROFILES
} from "@/lib/seoLocales"

export interface SeoFaqEntry {
  q: string
  a: string
}

export interface SeoRelatedLink {
  href: string
  label: string
}

interface SeoLandingShellProps {
  badge: string
  h1: string
  subtitle: string
  ctaHref: string
  ctaLabel: string
  highlights: string[]
  sections: { heading: string; body: string }[]
  faqs: SeoFaqEntry[]
  currentPath: string
  locale?: LanguageCode
  slug?: string
  specCards?: { label: string; value: string }[]
  relatedLinks?: SeoRelatedLink[]
}

const DEFAULT_RU_RELATED_PAGES: SeoRelatedLink[] = [
  { href: "/stl-calculator", label: "STL Калькулятор (вес и объём)" },
  { href: "/3mf-gcode-calculator", label: "3MF / GCODE + AMS (Bambu & Orca)" },
  { href: "/sla-resin-calculator", label: "SLA / Фотополимерный расчёт" }
]

const DEFAULT_EN_RELATED_PAGES: SeoRelatedLink[] = [
  { href: "/calculators/3d-print-pricing-calculator", label: "3D Print Pricing Formula" },
  { href: "/calculators/etsy-3d-print-profit-calculator", label: "Etsy Fee & Profit Calculator" },
  { href: "/calculators/bambu-ams-purge-waste-calculator", label: "Bambu AMS Purge Waste" },
  { href: "/calculators/stl-weight-and-cost-calculator", label: "STL Volume & Weight Estimator" }
]

export const SeoLandingShell = ({
  badge,
  h1,
  subtitle,
  ctaHref,
  ctaLabel,
  highlights,
  sections,
  faqs,
  currentPath,
  locale = "ru",
  slug,
  specCards,
  relatedLinks
}: SeoLandingShellProps) => {
  const hubStr = SEO_HUB_STRINGS[locale] ?? SEO_HUB_STRINGS.en
  const prof = SEO_LOCALE_PROFILES[locale] ?? SEO_LOCALE_PROFILES.en
  const homeHref = locale === "ru" && !slug ? "/" : `/?lang=${locale}&currency=${prof.currencyCode}`
  const hubHref = getSeoCalculatorPath(locale)
  const linksToRender =
    relatedLinks ?? (locale === "ru" && !slug ? DEFAULT_RU_RELATED_PAGES : DEFAULT_EN_RELATED_PAGES)

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a
      }
    }))
  }

  return (
    <div
      lang={locale}
      className="min-h-screen bg-[#F3F6F5] text-[#101B18] dark:bg-[#0D1114] dark:text-[#F2F6F5]"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Top Bar */}
      <header className="border-b border-[#DFE8E5] bg-white/90 backdrop-blur-md dark:border-[#242E36] dark:bg-[#0D1114]/90">
        <div className="mx-auto flex max-w-6xl flex-col gap-2.5 px-4 py-3 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-4">
          <div className="flex items-center justify-between gap-3 lg:justify-start">
            <div className="flex items-center gap-3">
              <Link href={homeHref} className="flex shrink-0 items-center gap-2.5">
                <img src="/logo.jpg" alt="3D Cost & Profit" className="h-9 w-9 rounded-xl object-cover" />
                <span className="whitespace-nowrap text-sm font-extrabold">3D Cost &amp; Profit</span>
              </Link>
              <Link
                href={hubHref}
                className="hidden whitespace-nowrap text-xs font-semibold text-[#5D6F6A] hover:text-[#0E8A63] xl:inline dark:text-[#93A3AE] dark:hover:text-[#22C58B]"
              >
                {hubStr.allCalculatorsLabel}
              </Link>
            </div>

            <Link
              href={ctaHref}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0E8A63] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#0B7352] lg:hidden dark:bg-[#22C58B] dark:text-[#0D1114]"
            >
              <span className="max-w-[160px] truncate">{ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          </div>

          {slug ? (
            <nav
              aria-label="Language Switcher"
              className="flex items-center gap-0.5 overflow-x-auto rounded-xl border border-[#DFE8E5] bg-[#F3F6F5] p-1 text-[11px] font-bold lg:justify-self-center dark:border-[#242E36] dark:bg-[#151B20]"
            >
              <Globe className="mx-1 h-3 w-3 shrink-0 text-[#5D6F6A] dark:text-[#93A3AE]" />
              {ALL_SEO_LOCALES.map((code) => {
                const isActive = code === locale
                return (
                  <Link
                    key={code}
                    href={getSeoCalculatorPath(code, slug)}
                    hrefLang={code}
                    className={`shrink-0 rounded-md px-1.5 py-0.5 transition ${
                      isActive
                        ? "bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                        : "text-[#5D6F6A] hover:text-[#101B18] dark:text-[#93A3AE] dark:hover:text-[#F2F6F5]"
                    }`}
                  >
                    {SEO_LOCALE_PROFILES[code].label}
                  </Link>
                )
              })}
            </nav>
          ) : (
            <div className="hidden lg:block" />
          )}

          <Link
            href={ctaHref}
            className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0E8A63] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#0B7352] lg:inline-flex lg:justify-self-end dark:bg-[#22C58B] dark:text-[#0D1114]"
          >
            <span className="max-w-[220px] truncate">{ctaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-8 px-4 py-10">
        {/* Hero */}
        <section className="rounded-2xl border border-[#DFE8E5] bg-white p-6 shadow-xs sm:p-8 dark:border-[#242E36] dark:bg-[#151B20]">
          <span className="inline-block rounded-full bg-[#D9F3E8] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
            {badge}
          </span>
          <h1 className="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl">{h1}</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5D6F6A] dark:text-[#93A3AE]">{subtitle}</p>

          {specCards && specCards.length > 0 && (
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {specCards.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-xl border border-[#DFE8E5] bg-[#F3F6F5]/70 px-3 py-2.5 dark:border-[#242E36] dark:bg-[#1C242B]"
                >
                  <div className="text-[11px] font-semibold text-[#5D6F6A] dark:text-[#93A3AE]">
                    {spec.label}
                  </div>
                  <div className="mt-0.5 text-xs font-extrabold text-[#101B18] sm:text-sm dark:text-[#F2F6F5]">
                    {spec.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {highlights.map((point) => (
              <li key={point} className="flex items-start gap-2 text-xs font-medium sm:text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0E8A63] dark:text-[#22C58B]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={ctaHref}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0E8A63] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0B7352] dark:bg-[#22C58B] dark:text-[#0D1114]"
            >
              {ctaLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="https://play.google.com/store/apps/developer?id=Petr%27s+Barkun+Workshop"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-4 py-3 text-sm font-semibold text-[#101B18] transition hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5]"
            >
              <Smartphone className="h-4 w-4 text-[#0E8A63] dark:text-[#22C58B]" />
              Android (Google Play)
            </a>
          </div>
        </section>

        {/* Detailed SEO Content Sections */}
        <section className="grid gap-4 sm:grid-cols-2">
          {sections.map((sec) => (
            <article
              key={sec.heading}
              className="rounded-2xl border border-[#DFE8E5] bg-white p-5 dark:border-[#242E36] dark:bg-[#151B20]"
            >
              <h2 className="text-base font-extrabold">{sec.heading}</h2>
              <p className="mt-2 text-xs leading-relaxed text-[#5D6F6A] sm:text-sm dark:text-[#93A3AE]">
                {sec.body}
              </p>
            </article>
          ))}
        </section>

        {/* FAQ */}
        <section className="rounded-2xl border border-[#DFE8E5] bg-white p-6 dark:border-[#242E36] dark:bg-[#151B20]">
          <h2 className="text-base font-extrabold">{hubStr.faqHeading}</h2>
          <div className="mt-4 divide-y divide-[#DFE8E5] dark:divide-[#242E36]">
            {faqs.map((item) => (
              <div key={item.q} className="py-3">
                <h3 className="text-sm font-bold">{item.q}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5D6F6A] sm:text-sm dark:text-[#93A3AE]">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Internal Linking Cluster */}
        <nav
          aria-label="Related calculators"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFE8E5] pt-6 text-xs dark:border-[#242E36]"
        >
          <div className="flex flex-wrap gap-2">
            <Link
              href={homeHref}
              className="rounded-lg border border-[#C8D6D1] bg-white px-3 py-1.5 font-semibold hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#151B20]"
            >
              {hubStr.mainCalcLabel}
            </Link>
            <Link
              href={hubHref}
              className="rounded-lg border border-[#C8D6D1] bg-white px-3 py-1.5 font-semibold hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#151B20]"
            >
              {hubStr.allCalculatorsLabel}
            </Link>
            {linksToRender.filter((p) => p.href !== currentPath).map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="rounded-lg border border-[#C8D6D1] bg-white px-3 py-1.5 font-semibold hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#151B20]"
              >
                {p.label}
              </Link>
            ))}
          </div>
          <Link href="/privacy" className="text-[#5D6F6A] hover:underline dark:text-[#93A3AE]">
            Privacy Policy
          </Link>
        </nav>
      </main>
    </div>
  )
}
