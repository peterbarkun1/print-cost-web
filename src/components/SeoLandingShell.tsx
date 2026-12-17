import Link from "next/link"
import { ArrowRight, CheckCircle2, Smartphone } from "lucide-react"

export interface SeoFaqEntry {
  q: string
  a: string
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
}

const RELATED_PAGES = [
  { href: "/stl-calculator", label: "STL Калькулятор (вес и объём)" },
  { href: "/3mf-gcode-calculator", label: "3MF / GCODE + AMS (Bambu & Orca)" },
  { href: "/sla-resin-calculator", label: "SLA / Фотополимерный расчёт" }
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
  currentPath
}: SeoLandingShellProps) => {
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
    <div className="min-h-screen bg-[#F3F6F5] text-[#101B18] dark:bg-[#0D1114] dark:text-[#F2F6F5]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Top Bar */}
      <header className="border-b border-[#DFE8E5] bg-white/90 backdrop-blur-md dark:border-[#242E36] dark:bg-[#0D1114]/90">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/logo.jpg" alt="3D Cost & Profit" className="h-9 w-9 rounded-xl object-cover" />
            <span className="text-sm font-extrabold">3D Cost &amp; Profit</span>
          </Link>
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E8A63] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0B7352] dark:bg-[#22C58B] dark:text-[#0D1114]"
          >
            {ctaLabel}
            <ArrowRight className="h-3.5 w-3.5" />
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
          <h2 className="text-base font-extrabold">FAQ — Частые вопросы</h2>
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
              href="/"
              className="rounded-lg border border-[#C8D6D1] bg-white px-3 py-1.5 font-semibold hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#151B20]"
            >
              Главный калькулятор
            </Link>
            {RELATED_PAGES.filter((p) => p.href !== currentPath).map((p) => (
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
