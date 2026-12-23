import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Calculator, Cpu } from "lucide-react"
import { SEO_CALCULATOR_PAGES } from "@/lib/seoCalculators"

export const metadata: Metadata = {
  title: "3D Printing Cost & Profit Calculators (FDM, Resin, Etsy, Bambu AMS)",
  description:
    "Browse 26 free 3D printing cost, hourly machine rate, Bambu AMS purge waste, Etsy seller fee, .3MF/.GCODE/.STL, and printer-specific pricing calculators.",
  alternates: { canonical: "/calculators" },
  openGraph: {
    title: "3D Printing Cost & Profit Calculators | 3D Cost & Profit",
    description:
      "Free browser-based 3D printing calculators pre-tuned for Bambu Lab, Prusa, Creality, Qidi, Voron, Elegoo resin, AMS purge waste, and Etsy seller fees.",
    url: "/calculators"
  }
}

const CalculatorsHubPage = () => {
  const workflowPages = SEO_CALCULATOR_PAGES.filter((p) => p.category === "workflow")
  const printerPages = SEO_CALCULATOR_PAGES.filter((p) => p.category === "printer")

  return (
    <div
      lang="en"
      className="min-h-screen bg-[#F3F6F5] text-[#101B18] dark:bg-[#0D1114] dark:text-[#F2F6F5]"
    >
      <header className="border-b border-[#DFE8E5] bg-white/90 backdrop-blur-md dark:border-[#242E36] dark:bg-[#0D1114]/90">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/?lang=en&currency=USD" className="flex items-center gap-2.5">
            <img src="/logo.jpg" alt="3D Cost & Profit" className="h-9 w-9 rounded-xl object-cover" />
            <span className="text-sm font-extrabold">3D Cost &amp; Profit</span>
          </Link>
          <Link
            href="/?lang=en&currency=USD"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E8A63] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0B7352] dark:bg-[#22C58B] dark:text-[#0D1114]"
          >
            Open Main Studio
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-10 px-4 py-10">
        <section className="rounded-2xl border border-[#DFE8E5] bg-white p-6 shadow-xs sm:p-8 dark:border-[#242E36] dark:bg-[#151B20]">
          <span className="inline-block rounded-full bg-[#D9F3E8] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
            Free Commercial Maker Tools
          </span>
          <h1 className="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl">
            3D Printing Cost, Margin &amp; Printer Hourly Rate Calculators
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#5D6F6A] dark:text-[#93A3AE]">
            Choose a specialized workflow or pre-calibrated printer profile below. Every calculator parses{" "}
            <strong>.STL, .3MF, and .GCODE</strong> files 100% locally in your browser and exports clean PNG/PDF
            client quotes in one click.
          </p>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-[#0E8A63] dark:text-[#22C58B]" />
            <h2 className="text-lg font-extrabold">Pricing, Marketplace Fees &amp; File Parsers</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {workflowPages.map((page) => (
              <Link
                key={page.slug}
                href={`/calculators/${page.slug}`}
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
                  Open calculator <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-[#0E8A63] dark:text-[#22C58B]" />
            <h2 className="text-lg font-extrabold">Printer-Specific Hourly Cost &amp; Quote Presets</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {printerPages.map((page) => (
              <Link
                key={page.slug}
                href={`/calculators/${page.slug}`}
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
                  View preset <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFE8E5] pt-6 text-xs text-[#5D6F6A] dark:border-[#242E36] dark:text-[#93A3AE]">
          <div className="flex flex-wrap gap-3">
            <Link href="/stl-calculator" className="hover:underline">
              STL Калькулятор (RU)
            </Link>
            <Link href="/3mf-gcode-calculator" className="hover:underline">
              3MF / GCODE (RU)
            </Link>
            <Link href="/sla-resin-calculator" className="hover:underline">
              SLA Смола (RU)
            </Link>
          </div>
          <Link href="/privacy" className="hover:underline">
            Privacy Policy
          </Link>
        </footer>
      </main>
    </div>
  )
}

export default CalculatorsHubPage
