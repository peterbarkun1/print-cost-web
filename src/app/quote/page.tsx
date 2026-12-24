"use client"

import { Suspense, useMemo } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  AlertCircle,
  Calculator,
  Clock,
  ExternalLink,
  Layers,
  Printer,
  Scale,
  Send,
  Sparkles,
  Zap
} from "lucide-react"
import { buildContactHref, decodeClientQuote } from "@/lib/quoteShare"
import { getStrings } from "@/lib/i18n"
import { getUiExtrasStrings } from "@/lib/uiExtrasI18n"
import { formatCompactNumber, formatDuration, formatMoney } from "@/lib/calculations"
import { MaterialSwatchIcon } from "@/components/MaterialSwatchIcon"

const QuoteViewerInner = () => {
  const searchParams = useSearchParams()
  const rawData = searchParams.get("d") ?? ""

  const quote = useMemo(() => decodeClientQuote(rawData), [rawData])

  if (!quote) {
    const fallbackExtras = getUiExtrasStrings("en")
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F3F6F5] p-4 dark:bg-[#0D1114]">
        <div className="w-full max-w-md rounded-3xl border border-[#DFE8E5] bg-white p-8 text-center shadow-sm dark:border-[#242E36] dark:bg-[#151B20]">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-[#DC2626] dark:text-[#F87171]">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-extrabold text-[#101B18] dark:text-[#F2F6F5]">
            {fallbackExtras.quotePageInvalidTitle}
          </h1>
          <p className="mt-2 text-sm text-[#5D6F6A] dark:text-[#93A3AE]">
            {fallbackExtras.quotePageInvalidDesc}
          </p>
          <Link
            href="/?utm_source=client_quote"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0E8A63] px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90 dark:bg-[#22C58B] dark:text-[#0D1114]"
          >
            <Calculator className="h-4 w-4" />
            <span>{fallbackExtras.quotePageOpenCalcBtn}</span>
          </Link>
        </div>
      </div>
    )
  }

  const str = getStrings(quote.lang)
  const extras = getUiExtrasStrings(quote.lang)
  const contactHref = quote.contact ? buildContactHref(quote.contact) : null

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F3F6F5] to-[#E6EFEA] px-4 py-8 text-[#101B18] sm:py-12 dark:from-[#0D1114] dark:to-[#11191E] dark:text-[#F2F6F5]">
      <div className="mx-auto max-w-xl">
        {/* Main Client Quote Card */}
        <article className="overflow-hidden rounded-3xl border border-[#DFE8E5] bg-white shadow-lg dark:border-[#242E36] dark:bg-[#151B20]">
          {/* Top Brand & Type Header */}
          <div className="border-b border-[#DFE8E5] px-6 py-5 dark:border-[#242E36]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D9F3E8] text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
                  <Layers className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[11px] font-bold uppercase tracking-wider text-[#0E8A63] dark:text-[#22C58B]">
                    {quote.shop || extras.quotePageSubtitle}
                  </div>
                  <h1 className="truncate text-lg font-extrabold leading-tight sm:text-xl">
                    {quote.proj || extras.quotePageTitle}
                  </h1>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className="rounded-full bg-[#D9F3E8] px-3 py-1 text-xs font-extrabold text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
                  {quote.type} 3D{quote.qty > 1 ? ` ×${quote.qty}` : ""}
                </span>
                {quote.urgent && quote.urgent > 1 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                    <Zap className="h-3 w-3" />
                    {extras.quotePageUrgentBadge} ×{quote.urgent}
                  </span>
                )}
              </div>
            </div>

            {(quote.client || quote.date) && (
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
                {quote.client && (
                  <span>
                    {str.receiptClient}: <strong className="text-[#101B18] dark:text-[#F2F6F5]">{quote.client}</strong>
                  </span>
                )}
                {quote.date && <span>{quote.date}</span>}
              </div>
            )}
          </div>

          {/* Hero Final Price */}
          <div className="bg-gradient-to-br from-[#0E8A63] to-[#065F46] px-6 py-6 text-white dark:from-[#10B981] dark:to-[#047857]">
            <div className="text-xs font-bold uppercase tracking-wider text-white/80">
              {str.receiptToPay}
            </div>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
              <div className="text-4xl font-extrabold tracking-tight tabular-nums">
                {formatMoney(quote.total, quote.cur)}
              </div>
              {quote.beforeDisc && quote.disc && (
                <span className="text-base font-semibold line-through text-white/65">
                  {formatMoney(quote.beforeDisc, quote.cur)}
                </span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-semibold">
              {quote.disc && quote.disc > 0 && (
                <span className="rounded-lg bg-black/20 px-2.5 py-1 text-amber-200">
                  {str.discountLabel}: −{formatMoney(quote.disc, quote.cur)}
                </span>
              )}
              {quote.qty > 1 && quote.unit && (
                <span className="text-white/90">
                  {formatMoney(quote.unit, quote.cur)} {str.perUnitLabel} × {quote.qty}
                </span>
              )}
            </div>
          </div>

          {/* Key Specs Grid */}
          <div className="p-6">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#DFE8E5] bg-[#F3F6F5] p-3.5 dark:border-[#242E36] dark:bg-[#1C242B]">
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                  <Scale className="h-3.5 w-3.5 text-[#0E8A63] dark:text-[#22C58B]" />
                  <span>{str.totalWeightLabel}</span>
                </div>
                <div className="mt-1 text-base font-extrabold tabular-nums">
                  {formatCompactNumber(quote.weight)} {str.gramsShort}
                </div>
              </div>
              <div className="rounded-2xl border border-[#DFE8E5] bg-[#F3F6F5] p-3.5 dark:border-[#242E36] dark:bg-[#1C242B]">
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                  <Clock className="h-3.5 w-3.5 text-[#0E8A63] dark:text-[#22C58B]" />
                  <span>{str.printTime}</span>
                </div>
                <div className="mt-1 text-base font-extrabold tabular-nums">
                  {formatDuration(quote.hours, str.hoursShort, str.minutesShort)}
                </div>
              </div>
            </div>

            {/* Materials List */}
            {quote.mats.length > 0 && (
              <div className="mt-5">
                <h2 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#5D6F6A] dark:text-[#93A3AE]">
                  {extras.quotePageMaterialsTitle}
                </h2>
                <div className="space-y-2">
                  {quote.mats.map((mat, idx) => (
                    <div
                      key={`${mat.name}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#DFE8E5] bg-[#F3F6F5]/60 px-3.5 py-2.5 text-sm dark:border-[#242E36] dark:bg-[#1C242B]/70"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <MaterialSwatchIcon type={quote.type} color={mat.color} size="sm" />
                        <span className="truncate font-semibold">{mat.name}</span>
                      </div>
                      <span className="shrink-0 font-bold tabular-nums text-[#5D6F6A] dark:text-[#93A3AE]">
                        {formatCompactNumber(mat.weight)} {str.gramsShort}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Workshop Contact & Print Actions */}
            <div className="mt-6 flex flex-wrap gap-2.5 print:hidden">
              {contactHref && (
                <a
                  href={contactHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={extras.quotePageContactBtn}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0E8A63] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:opacity-90 active:scale-98 dark:bg-[#22C58B] dark:text-[#0D1114]"
                >
                  <Send className="h-4 w-4" />
                  <span>{extras.quotePageContactBtn}</span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-75" />
                </a>
              )}
              <button
                type="button"
                onClick={handlePrint}
                aria-label={extras.quotePagePrintBtn}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#C8D6D1] bg-white px-4 py-2.5 text-sm font-bold text-[#101B18] transition hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5] dark:hover:border-[#22C58B]"
              >
                <Printer className="h-4 w-4 text-[#0E8A63] dark:text-[#22C58B]" />
                <span>{extras.quotePagePrintBtn}</span>
              </button>
            </div>

            {quote.contact && !contactHref && (
              <div className="mt-4 rounded-xl bg-[#F3F6F5] px-4 py-2.5 text-center text-xs font-medium text-[#5D6F6A] dark:bg-[#1C242B] dark:text-[#93A3AE]">
                {quote.contact}
              </div>
            )}
          </div>
        </article>

        {/* Subtle Viral Footer CTA */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DFE8E5]/80 bg-white/75 px-4 py-3 text-xs backdrop-blur-xs print:hidden dark:border-[#242E36] dark:bg-[#151B20]/75">
          <div className="flex items-center gap-2 font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
            <Sparkles className="h-3.5 w-3.5 text-[#0E8A63] dark:text-[#22C58B]" />
            <span>{extras.quotePagePoweredBy}</span>
          </div>
          <Link
            href="/?utm_source=client_quote"
            className="font-bold text-[#0E8A63] hover:underline dark:text-[#22C58B]"
          >
            {extras.quotePageCreateOwn}
          </Link>
        </div>
      </div>
    </div>
  )
}

const QuotePage = () => {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F3F6F5] text-sm text-[#5D6F6A] dark:bg-[#0D1114] dark:text-[#93A3AE]">
          Loading quote…
        </div>
      }
    >
      <QuoteViewerInner />
    </Suspense>
  )
}

export default QuotePage
