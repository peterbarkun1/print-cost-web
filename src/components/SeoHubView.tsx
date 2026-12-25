import Link from "next/link"
import { ArrowRight, Calculator, Cpu, Globe } from "lucide-react"
import type { LanguageCode } from "@/types/calculator"
import {
  ALL_SEO_LOCALES,
  getLocalizedSeoCalculatorsForLang,
  getSeoCalculatorPath,
  SEO_HUB_STRINGS,
  SEO_LOCALE_PROFILES
} from "@/lib/seoLocales"

interface SeoHubViewProps {
  locale: LanguageCode
}

export const SeoHubView = ({ locale }: SeoHubViewProps) => {
  const hubStr = SEO_HUB_STRINGS[locale]
  const prof = SEO_LOCALE_PROFILES[locale]
  const pages = getLocalizedSeoCalculatorsForLang(locale)
  const workflowPages = pages.filter((p) => p.category === "workflow")
  const printerPages = pages.filter((p) => p.category === "printer")
  const studioHref = `/?lang=${locale}&currency=${prof.currencyCode}`

  return (
    <div
      lang={locale}
      className="min-h-screen bg-[#F3F6F5] text-[#101B18] dark:bg-[#0D1114] dark:text-[#F2F6F5]"
    >
      <header className="border-b border-[#DFE8E5] bg-white/90 backdrop-blur-md dark:border-[#242E36] dark:bg-[#0D1114]/90">
        <div className="mx-auto flex max-w-6xl flex-col gap-2.5 px-4 py-3 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-4">
          <div className="flex items-center justify-between gap-3 lg:justify-start">
            <Link href={studioHref} className="flex shrink-0 items-center gap-2.5">
              <img src="/logo.jpg" alt="3D Cost & Profit" className="h-9 w-9 rounded-xl object-cover" />
              <span className="whitespace-nowrap text-sm font-extrabold">3D Cost &amp; Profit</span>
            </Link>

            <Link
              href={studioHref}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0E8A63] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#0B7352] lg:hidden dark:bg-[#22C58B] dark:text-[#0D1114]"
            >
              {hubStr.openStudioBtn}
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          </div>

          <nav
            aria-label="Language Switcher"
            className="flex items-center gap-1 overflow-x-auto rounded-xl border border-[#DFE8E5] bg-[#F3F6F5] p-1 text-[11px] font-bold lg:justify-self-center dark:border-[#242E36] dark:bg-[#151B20]"
          >
            <Globe className="ml-1 h-3.5 w-3.5 shrink-0 text-[#5D6F6A] dark:text-[#93A3AE]" />
            {ALL_SEO_LOCALES.map((code) => {
              const isActive = code === locale
              return (
                <Link
                  key={code}
                  href={getSeoCalculatorPath(code)}
                  hrefLang={code}
                  className={`shrink-0 rounded-lg px-1.5 py-0.5 transition ${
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

          <Link
            href={studioHref}
            className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0E8A63] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0B7352] lg:inline-flex lg:justify-self-end dark:bg-[#22C58B] dark:text-[#0D1114]"
          >
            {hubStr.openStudioBtn}
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-10 px-4 py-10">
        <section className="rounded-2xl border border-[#DFE8E5] bg-white p-6 shadow-xs sm:p-8 dark:border-[#242E36] dark:bg-[#151B20]">
          <span className="inline-block rounded-full bg-[#D9F3E8] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
            {hubStr.heroBadge}
          </span>
          <h1 className="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl">{hubStr.heroH1}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#5D6F6A] dark:text-[#93A3AE]">
            {hubStr.heroSubtitle}
          </p>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-[#0E8A63] dark:text-[#22C58B]" />
            <h2 className="text-lg font-extrabold">{hubStr.workflowSectionTitle}</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {workflowPages.map((page) => (
              <Link
                key={page.slug}
                href={getSeoCalculatorPath(locale, page.slug)}
                className="group flex flex-col justify-between rounded-2xl border border-[#DFE8E5] bg-white p-5 transition hover:border-[#0E8A63] dark:border-[#242E36] dark:bg-[#151B20] dark:hover:border-[#22C58B]"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#0E8A63] dark:text-[#22C58B]">
                    {page.badge}
                  </span>
                  <h3 className="mt-1 text-base font-extrabold group-hover:text-[#0E8A63] dark:group-hover:text-[#22C58B]">
                    {page.shortLabel}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5D6F6A] dark:text-[#93A3AE]">
                    {page.metaDescription}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0E8A63] dark:text-[#22C58B]">
                  {hubStr.openCalcLink} <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-[#0E8A63] dark:text-[#22C58B]" />
            <h2 className="text-lg font-extrabold">{hubStr.printerSectionTitle}</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {printerPages.map((page) => (
              <Link
                key={page.slug}
                href={getSeoCalculatorPath(locale, page.slug)}
                className="group flex flex-col justify-between rounded-2xl border border-[#DFE8E5] bg-white p-4 transition hover:border-[#0E8A63] dark:border-[#242E36] dark:bg-[#151B20] dark:hover:border-[#22C58B]"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#5D6F6A] dark:text-[#93A3AE]">
                    {page.badge}
                  </span>
                  <h3 className="mt-1 text-sm font-extrabold group-hover:text-[#0E8A63] dark:group-hover:text-[#22C58B]">
                    {page.shortLabel}
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {page.specCards.slice(1, 3).map((spec) => (
                      <span
                        key={spec.label}
                        className="rounded-md bg-[#F3F6F5] px-2 py-0.5 text-[11px] font-semibold text-[#5D6F6A] dark:bg-[#1C242B] dark:text-[#93A3AE]"
                      >
                        {spec.value}
                      </span>
                    ))}
                  </div>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#0E8A63] dark:text-[#22C58B]">
                  {hubStr.viewPresetLink} <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFE8E5] pt-6 text-xs text-[#5D6F6A] dark:border-[#242E36] dark:text-[#93A3AE]">
          <div className="flex flex-wrap gap-3">
            {ALL_SEO_LOCALES.map((code) => (
              <Link key={code} href={getSeoCalculatorPath(code)} hrefLang={code} className="hover:underline">
                {SEO_HUB_STRINGS[code].allCalculatorsLabel} ({SEO_LOCALE_PROFILES[code].label})
              </Link>
            ))}
          </div>
          <Link href="/privacy" className="hover:underline">
            Privacy Policy
          </Link>
        </footer>
      </main>
    </div>
  )
}
