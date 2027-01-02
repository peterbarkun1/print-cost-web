"use client"

import { useEffect, useRef, useState } from "react"
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Link2,
  Printer as PrinterIcon,
  RotateCcw,
  Save
} from "lucide-react"
import type { CalculationResult, MaterialEntry, PrintType, WorkshopSettings } from "@/types/calculator"
import type { AppStrings } from "@/lib/i18n"
import { getUiExtrasStrings } from "@/lib/uiExtrasI18n"
import { formatCompactNumber, formatDuration, formatMoney } from "@/lib/calculations"
import { MaterialSwatchIcon } from "@/components/MaterialSwatchIcon"
import { RollingMoney } from "@/components/RollingMoney"

interface SummarySidebarProps {
  str: AppStrings
  settings: WorkshopSettings
  projectName: string
  clientName: string
  quantity: number
  parallelPrinters: number
  type: PrintType
  cart: MaterialEntry[]
  calc: CalculationResult
  wastePercent: number
  markupPercent: number
  previewDataUrl?: string
  onSaveOrder: () => void
  onReset: () => void
  onCopyShort: () => void
  onCopyFull: () => void
  onCopyPng: () => void
  onCopyQuoteLink: () => void
  onExportPng: () => void
  onExportPdf: () => void
}

export const SummarySidebar = ({
  str,
  settings,
  projectName,
  clientName,
  quantity,
  parallelPrinters,
  type,
  cart,
  calc,
  wastePercent,
  markupPercent,
  previewDataUrl,
  onSaveOrder,
  onReset,
  onCopyShort,
  onCopyFull,
  onCopyPng,
  onCopyQuoteLink,
  onExportPng,
  onExportPdf
}: SummarySidebarProps) => {
  const extrasStr = getUiExtrasStrings(settings.language)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null)
  const [copiedKey, setCopiedKey] = useState<"short" | "full" | "png" | "link" | null>(null)
  const [isSavedAnim, setIsSavedAnim] = useState(false)
  const [isResetSpinning, setIsResetSpinning] = useState(false)
  const copyTimerRef = useRef<number | null>(null)
  const saveTimerRef = useRef<number | null>(null)
  const resetTimerRef = useRef<number | null>(null)
  const currencySymbol = settings.currencySymbol
  const wallClockHours = (calc.totalHours * quantity) / Math.max(1, parallelPrinters)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current)
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current)
    }
  }, [])

  const handleSaveClick = () => {
    onSaveOrder()
    setIsSavedAnim(true)
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current)
    saveTimerRef.current = window.setTimeout(() => setIsSavedAnim(false), 1400)
  }

  const handleResetClick = () => {
    onReset()
    setIsResetSpinning(true)
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current)
    resetTimerRef.current = window.setTimeout(() => setIsResetSpinning(false), 450)
  }

  const handleCopyAction = (key: "short" | "full" | "png" | "link", action: () => void) => {
    action()
    setCopiedKey(key)
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev))
    }, 1600)
  }

  const totalForBar = Math.max(calc.totalCost + calc.taxAndFeeCost, 0.01)
  const segments = [
    { label: str.materialCostLabel, value: calc.totalMaterialCost, color: "bg-[#4F46E5] dark:bg-[#818CF8]" },
    { label: str.electricity, value: calc.energyCost, color: "bg-[#0284C7] dark:bg-[#38BDF8]" },
    { label: str.depreciation, value: calc.depreciationCost, color: "bg-slate-500 dark:bg-slate-400" },
    { label: str.laborCostLabel, value: calc.laborCost, color: "bg-[#7C3AED] dark:bg-[#A78BFA]" },
    { label: str.hardwareCostLabel, value: calc.hardwareCost, color: "bg-teal-500" },
    { label: `${str.wasteCostLabel} (${formatCompactNumber(wastePercent)}%)`, value: calc.wasteCost, color: "bg-[#D97706] dark:bg-[#FBBF24]" },
    { label: str.taxAndFeeCostLabel, value: calc.taxAndFeeCost, color: "bg-rose-500 dark:bg-rose-400" }
  ]

  const dateLocale =
    settings.language === "zh" ? "zh-CN" : settings.language === "en" ? "en-US" : "ru-RU"
  const dateStr = new Date().toLocaleDateString(dateLocale, {
    day: "2-digit",
    month: "short",
    year: "numeric"
  })

  return (
    <aside className="space-y-4">
      <div className="glass-card overflow-hidden rounded-3xl">
        {/* Hero Selling Price (Spatial Atmospheric Glass Wash) */}
        <div className="summary-header-wash p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-bold tracking-wider uppercase text-[#0E8A63] dark:text-[#22C58B]">
            <span className="truncate">{str.sellPrice}</span>
            <span className="shrink-0 rounded-full bg-[#0E8A63]/12 px-2.5 py-0.5 font-mono text-[11px] dark:bg-[#22C58B]/15">
              {str.marginLabel}: {formatCompactNumber(calc.marginPercent)}%
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap items-baseline gap-2.5 break-words text-3xl font-black tracking-tight tabular-nums text-[#0E8A63] sm:text-4xl dark:text-white">
            <RollingMoney value={calc.totalSellPrice} currencySymbol={currencySymbol} />
            {calc.discountAmount > 0 && (
              <span className="text-sm font-semibold line-through text-[#5D6F6A] dark:text-[#93A3AE]">
                {formatMoney(calc.priceBeforeDiscount, currencySymbol)}
              </span>
            )}
          </div>
          {calc.discountAmount > 0 && (
            <div className="mt-1 text-xs font-bold text-amber-600 dark:text-amber-300">
              {str.discountLabel}: −{formatMoney(calc.discountAmount, currencySymbol)}
            </div>
          )}
          {quantity > 1 && (
            <div className="mt-1 break-words text-xs font-medium tabular-nums text-[#5D6F6A] dark:text-[#93A3AE]">
              {formatMoney(calc.unitSellPrice, currencySymbol)} {str.perUnitLabel} × {quantity}
            </div>
          )}

          <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
            <div className="glass-nested min-w-0 rounded-xl p-3">
              <div className="truncate text-[#5D6F6A] dark:text-[#93A3AE]">{str.costPrice}</div>
              <div className="mt-0.5 break-words text-sm font-extrabold tabular-nums text-[#101B18] dark:text-[#F2F6F5]">
                <RollingMoney value={calc.totalCost} currencySymbol={currencySymbol} />
              </div>
            </div>
            <div className="glass-nested min-w-0 rounded-xl p-3">
              <div className="truncate text-[#5D6F6A] dark:text-[#93A3AE]">
                {str.profit} ({markupPercent >= 0 ? "+" : ""}{formatCompactNumber(markupPercent)}%)
              </div>
              <div
                className={`mt-0.5 break-words text-sm font-extrabold tabular-nums ${
                  calc.totalProfit < 0
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-[#0E8A63] dark:text-[#22C58B]"
                }`}
              >
                <RollingMoney
                  value={calc.totalProfit}
                  currencySymbol={currencySymbol}
                  prefix={calc.totalProfit >= 0 ? "+" : ""}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Breakdown */}
        <div className="p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-1 text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
            <span className="font-semibold uppercase tracking-wider">{str.resultGroup}</span>
            <span className="tabular-nums">
              {formatCompactNumber(calc.totalWeightGrams)} {str.gramsShort} ·{" "}
              {formatDuration(wallClockHours, str.hoursShort, str.minutesShort)}
              {parallelPrinters > 1 ? ` (×${parallelPrinters})` : ""}
            </span>
          </div>

          {/* Stacked visual bar (interactive hover) */}
          <div className="mb-4 flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-[#ECF2F0] dark:bg-[#212A32]">
            {segments.map((seg) => {
              if (seg.value <= 0) return null
              const pct = Math.max(2, (seg.value / totalForBar) * 100)
              const isHighlighted = hoveredSegment === seg.label
              const isDimmed = hoveredSegment !== null && !isHighlighted
              return (
                <div
                  key={seg.label}
                  onMouseEnter={() => setHoveredSegment(seg.label)}
                  onMouseLeave={() => setHoveredSegment(null)}
                  style={{ width: `${pct}%` }}
                  className={`${seg.color} cursor-pointer transition-all duration-200 ${
                    isDimmed ? "opacity-30" : "opacity-100"
                  } ${isHighlighted ? "brightness-110" : ""}`}
                  title={`${seg.label}: ${Math.round((seg.value / totalForBar) * 100)}%`}
                />
              )
            })}
          </div>

          <div className="space-y-1 text-sm">
            {segments.map((seg) => {
              if (seg.value <= 0 && seg.label !== str.materialCostLabel && seg.label !== str.electricity) return null
              const sharePct = calc.totalCost > 0 ? Math.round((seg.value / calc.totalCost) * 100) : 0
              const isHighlighted = hoveredSegment === seg.label
              return (
                <div
                  key={seg.label}
                  onMouseEnter={() => setHoveredSegment(seg.label)}
                  onMouseLeave={() => setHoveredSegment(null)}
                  className={`-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-1 transition-colors duration-150 ${
                    isHighlighted ? "bg-[#F3F6F5] dark:bg-[#1C242B]" : ""
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2 text-[#5D6F6A] dark:text-[#93A3AE]">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full transition-transform duration-150 ${seg.color} ${
                        isHighlighted ? "scale-125" : ""
                      }`}
                    />
                    <span className="truncate">{seg.label}</span>
                  </div>
                  <span className="flex shrink-0 items-center gap-1.5 font-semibold tabular-nums text-[#101B18] dark:text-[#F2F6F5]">
                    {isHighlighted && sharePct > 0 && (
                      <span className="rounded bg-[#D9F3E8] px-1.5 py-0.5 text-[10px] font-bold text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
                        {sharePct}%
                      </span>
                    )}
                    <span>{formatMoney(seg.value, currencySymbol)}</span>
                  </span>
                </div>
              )
            })}
          </div>

          {/* Primary Actions: long sleek Save button + compact icon-only Reset button */}
          <div className="mt-5 flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveClick}
              className={`inline-flex h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
                isSavedAnim
                  ? "bg-[#065F46] text-white dark:bg-[#10B981] dark:text-[#0D1114]"
                  : "bg-[#0E8A63] text-white hover:bg-[#0B7352] dark:bg-[#22C58B] dark:text-[#0D1114] dark:hover:bg-[#1EB07B]"
              }`}
            >
              <span className="relative h-4 w-4 shrink-0">
                <Save
                  className={`absolute inset-0 h-4 w-4 transition-all duration-200 ${
                    isSavedAnim ? "scale-50 opacity-0" : "scale-100 opacity-100"
                  }`}
                />
                <Check
                  className={`absolute inset-0 h-4 w-4 transition-all duration-200 ease-[cubic-bezier(0.34,1.45,0.64,1)] ${
                    isSavedAnim ? "scale-110 opacity-100" : "scale-50 opacity-0"
                  }`}
                />
              </span>
              <span>{isSavedAnim ? str.savedToast : str.saveBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleResetClick}
              title={str.resetBtn}
              aria-label={str.resetBtn}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] text-[#5D6F6A] transition hover:border-[#0E8A63] hover:text-[#101B18] active:scale-95 dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#93A3AE] dark:hover:border-[#22C58B] dark:hover:text-[#F2F6F5]"
            >
              <RotateCcw
                className={`h-4 w-4 transition-transform duration-400 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
                  isResetSpinning ? "-rotate-[360deg]" : "rotate-0"
                }`}
              />
            </button>
          </div>

          {/* Export Buttons (Text + Full Report + PDF) */}
          <div className="mt-3 space-y-2 border-t border-[#DFE8E5] pt-3 dark:border-[#242E36]">
            {/* Primary Share Row: Client Link + PNG Card */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleCopyAction("link", onCopyQuoteLink)}
                aria-label={extrasStr.shareQuoteLinkBtn}
                className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
                  copiedKey === "link"
                    ? "border-[#0E8A63] bg-[#D9F3E8] text-[#0E8A63] dark:border-[#22C58B] dark:bg-[#103327] dark:text-[#22C58B]"
                    : "border-[#0E8A63]/35 bg-[#D9F3E8]/40 text-[#0E8A63] hover:border-[#0E8A63] hover:bg-[#D9F3E8]/65 dark:border-[#22C58B]/35 dark:bg-[#103327]/55 dark:text-[#22C58B] dark:hover:border-[#22C58B]"
                }`}
              >
                <span className="relative h-3.5 w-3.5 shrink-0">
                  <Link2
                    className={`absolute inset-0 h-3.5 w-3.5 transition-all duration-200 ${
                      copiedKey === "link" ? "scale-50 opacity-0" : "scale-100 opacity-100"
                    }`}
                  />
                  <Check
                    className={`absolute inset-0 h-3.5 w-3.5 transition-all duration-200 ease-[cubic-bezier(0.34,1.45,0.64,1)] ${
                      copiedKey === "link" ? "scale-100 opacity-100" : "scale-50 opacity-0"
                    }`}
                  />
                </span>
                <span className="truncate">{extrasStr.shareQuoteLinkBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => handleCopyAction("png", onCopyPng)}
                className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                  copiedKey === "png"
                    ? "border-[#0E8A63] bg-[#D9F3E8] text-[#0E8A63] dark:border-[#22C58B] dark:bg-[#103327] dark:text-[#22C58B]"
                    : "border-[#DFE8E5] bg-white text-[#101B18] hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5] dark:hover:border-[#22C58B]"
                }`}
              >
                <span className="relative h-3.5 w-3.5 shrink-0">
                  <ImageIcon
                    className={`absolute inset-0 h-3.5 w-3.5 text-[#0E8A63] transition-all duration-200 dark:text-[#22C58B] ${
                      copiedKey === "png" ? "scale-50 opacity-0" : "scale-100 opacity-100"
                    }`}
                  />
                  <Check
                    className={`absolute inset-0 h-3.5 w-3.5 text-[#0E8A63] transition-all duration-200 ease-[cubic-bezier(0.34,1.45,0.64,1)] dark:text-[#22C58B] ${
                      copiedKey === "png" ? "scale-100 opacity-100" : "scale-50 opacity-0"
                    }`}
                  />
                </span>
                <span className="truncate">{str.copyPngCardBtn}</span>
              </button>
            </div>

            {/* Secondary Export Segmented Bar: Text | Full Report | PDF */}
            <div className="grid grid-cols-3 divide-x divide-[#DFE8E5] overflow-hidden rounded-xl border border-[#DFE8E5] bg-[#F3F6F5]/70 dark:divide-[#2A3540] dark:border-[#2A3540] dark:bg-[#1C242B]/60">
              <button
                type="button"
                onClick={() => handleCopyAction("short", onCopyShort)}
                title={str.shortReceiptBtn}
                className={`inline-flex h-8 items-center justify-center gap-1 px-2 text-[11px] font-semibold transition ${
                  copiedKey === "short"
                    ? "bg-[#D9F3E8]/70 text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]"
                    : "text-[#5D6F6A] hover:bg-white hover:text-[#101B18] dark:text-[#93A3AE] dark:hover:bg-[#232D36] dark:hover:text-[#F2F6F5]"
                }`}
              >
                <span className="relative h-3 w-3 shrink-0">
                  <Copy
                    className={`absolute inset-0 h-3 w-3 transition-all duration-200 ${
                      copiedKey === "short" ? "scale-50 opacity-0" : "scale-100 opacity-100"
                    }`}
                  />
                  <Check
                    className={`absolute inset-0 h-3 w-3 transition-all duration-200 ${
                      copiedKey === "short" ? "scale-100 opacity-100" : "scale-50 opacity-0"
                    }`}
                  />
                </span>
                <span className="truncate">{str.shortReceiptBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => handleCopyAction("full", onCopyFull)}
                title={str.fullReceiptBtn}
                className={`inline-flex h-8 items-center justify-center gap-1 px-2 text-[11px] font-semibold transition ${
                  copiedKey === "full"
                    ? "bg-[#D9F3E8]/70 text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]"
                    : "text-[#5D6F6A] hover:bg-white hover:text-[#101B18] dark:text-[#93A3AE] dark:hover:bg-[#232D36] dark:hover:text-[#F2F6F5]"
                }`}
              >
                <span className="relative h-3 w-3 shrink-0">
                  <FileText
                    className={`absolute inset-0 h-3 w-3 transition-all duration-200 ${
                      copiedKey === "full" ? "scale-50 opacity-0" : "scale-100 opacity-100"
                    }`}
                  />
                  <Check
                    className={`absolute inset-0 h-3 w-3 transition-all duration-200 ${
                      copiedKey === "full" ? "scale-100 opacity-100" : "scale-50 opacity-0"
                    }`}
                  />
                </span>
                <span className="truncate">{str.fullReceiptBtn}</span>
              </button>
              <button
                type="button"
                onClick={onExportPdf}
                title={str.exportPdfBtn}
                className="inline-flex h-8 items-center justify-center gap-1 px-2 text-[11px] font-semibold text-[#5D6F6A] transition hover:bg-white hover:text-[#101B18] dark:text-[#93A3AE] dark:hover:bg-[#232D36] dark:hover:text-[#F2F6F5]"
              >
                <PrinterIcon className="h-3 w-3 shrink-0" />
                <span className="truncate">{str.exportPdfBtn}</span>
              </button>
            </div>
          </div>

          {/* Integrated Client Card Spoiler */}
          <div className="mt-3 border-t border-[#DFE8E5] pt-3 dark:border-[#242E36]">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setIsPreviewOpen((v) => !v)}
                aria-expanded={isPreviewOpen}
                className="inline-flex flex-1 items-center gap-1.5 py-1 text-left text-xs font-bold text-[#5D6F6A] transition hover:text-[#101B18] dark:text-[#93A3AE] dark:hover:text-[#F2F6F5]"
              >
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                    isPreviewOpen ? "rotate-180 text-[#0E8A63] dark:text-[#22C58B]" : ""
                  }`}
                />
                <span>{str.livePreviewTitle}</span>
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleCopyAction("png", onCopyPng)}
                  title={str.copiedToast}
                  aria-label="Copy quote card image"
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                    copiedKey === "png"
                      ? "border-[#0E8A63] bg-[#D9F3E8] text-[#0E8A63] dark:border-[#22C58B] dark:bg-[#103327] dark:text-[#22C58B]"
                      : "border-[#DFE8E5] bg-[#F3F6F5] text-[#0E8A63] hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#22C58B] dark:hover:border-[#22C58B]"
                  }`}
                >
                  <span className="relative h-3.5 w-3.5">
                    <Copy
                      className={`absolute inset-0 h-3.5 w-3.5 transition-all duration-200 ${
                        copiedKey === "png" ? "scale-50 opacity-0" : "scale-100 opacity-100"
                      }`}
                    />
                    <Check
                      className={`absolute inset-0 h-3.5 w-3.5 transition-all duration-200 ease-[cubic-bezier(0.34,1.45,0.64,1)] ${
                        copiedKey === "png" ? "scale-100 opacity-100" : "scale-50 opacity-0"
                      }`}
                    />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onExportPng}
                  title={str.shareCardPngBtn}
                  aria-label="Download PNG"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DFE8E5] bg-[#F3F6F5] text-[#5D6F6A] transition hover:border-[#0E8A63] hover:text-[#101B18] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#93A3AE] dark:hover:border-[#22C58B] dark:hover:text-[#F2F6F5]"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div
              className={`grid transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
                isPreviewOpen ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="rounded-2xl bg-gradient-to-b from-[#F3F6F5] to-[#E7EEEC] p-3 dark:from-[#0D1114] dark:to-[#151B20]">
                  <div className="rounded-xl border border-[#DFE8E5] bg-white p-4 shadow-sm dark:border-[#242E36] dark:bg-[#181E27]">
                  <div className="flex items-center justify-between">
                    <div className="h-1.5 w-12 rounded-full bg-[#0E8A63] dark:bg-[#22C58B]" />
                    <span className="rounded-full bg-[#D9F3E8] px-2.5 py-0.5 text-[10px] font-bold text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
                      {type} 3D{quantity > 1 ? ` ×${quantity}` : ""}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-2.5">
                    {settings.workshopLogoDataUrl && (
                      <img
                        src={settings.workshopLogoDataUrl}
                        alt="Workshop logo"
                        className="h-10 w-10 shrink-0 rounded-lg object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-[10px] font-bold uppercase tracking-wider text-[#5D6F6A] dark:text-[#93A3AE]">
                        {settings.workshopName || str.shareCardTitle}
                      </div>
                      <div className="truncate text-base font-extrabold text-[#101B18] dark:text-[#F2F6F5]">
                        {projectName.trim() || str.receiptHeader}
                      </div>
                      <div className="truncate text-[11px] text-[#5D6F6A] dark:text-[#93A3AE]">
                        {dateStr}{clientName.trim() ? ` · ${clientName.trim()}` : ""}
                      </div>
                    </div>
                  </div>

                  {previewDataUrl && (
                    <div className="mt-3 flex justify-center rounded-xl bg-[#F3F6F5] p-2 dark:bg-[#212A32]">
                      <img src={previewDataUrl} alt="3D preview" className="h-24 object-contain" />
                    </div>
                  )}

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div className="min-w-0 rounded-xl bg-[#F3F6F5] px-3 py-2 dark:bg-[#212A32]">
                      <div className="truncate text-[10px] text-[#5D6F6A] dark:text-[#93A3AE]">{str.totalWeightLabel}</div>
                      <div className="truncate text-sm font-extrabold tabular-nums text-[#101B18] dark:text-[#F2F6F5]">
                        {formatCompactNumber(calc.totalWeightGrams)} {str.gramsShort}
                      </div>
                    </div>
                    <div className="min-w-0 rounded-xl bg-[#F3F6F5] px-3 py-2 dark:bg-[#212A32]">
                      <div className="truncate text-[10px] text-[#5D6F6A] dark:text-[#93A3AE]">{str.printTime}</div>
                      <div className="truncate text-sm font-extrabold tabular-nums text-[#101B18] dark:text-[#F2F6F5]">
                        {formatDuration(wallClockHours, str.hoursShort, str.minutesShort)}
                      </div>
                    </div>
                  </div>

                  {cart.length > 0 && (
                    <div className="mt-3 space-y-1.5 border-t border-[#DFE8E5] pt-2.5 dark:border-[#242E36]">
                      {cart.slice(0, 4).map((mat) => (
                        <div key={mat.id} className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1.5 truncate text-[#101B18] dark:text-[#F2F6F5]">
                            <MaterialSwatchIcon type={mat.type ?? type} color={mat.color} size="sm" />
                            <span className="truncate">{mat.info}</span>
                          </div>
                          <span className="shrink-0 font-semibold text-[#5D6F6A] dark:text-[#93A3AE]">
                            {formatCompactNumber(mat.weight * quantity)} {str.gramsShort}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap items-end justify-between gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#0E8A63] to-[#065F46] px-3.5 py-3 text-white dark:from-[#10B981] dark:to-[#047857]">
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-white/80">
                        {str.receiptToPay}
                      </div>
                      <div className="break-words text-xl font-extrabold leading-tight tabular-nums">
                        {formatMoney(calc.totalSellPrice, currencySymbol)}
                      </div>
                      {calc.discountAmount > 0 && (
                        <div className="mt-0.5 text-[10px] font-semibold text-amber-200">
                          {str.discountLabel}: −{formatMoney(calc.discountAmount, currencySymbol)}
                        </div>
                      )}
                    </div>
                    {quantity > 1 && (
                      <div className="break-words text-[11px] font-semibold tabular-nums text-white/90">
                        {formatMoney(calc.unitSellPrice, currencySymbol)} {str.perUnitLabel}
                      </div>
                    )}
                  </div>

                    {(settings.workshopContacts.trim() || settings.showWatermark) && (
                      <div className="mt-2.5 text-center text-[10px] text-[#5D6F6A] dark:text-[#93A3AE]">
                        {[settings.workshopContacts.trim(), settings.showWatermark ? str.quoteGeneratedFooter : ""]
                          .filter(Boolean)
                          .join(" · ")}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
