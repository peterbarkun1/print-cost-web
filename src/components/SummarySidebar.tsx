"use client"

import { Copy, FileText, Image as ImageIcon, Printer as PrinterIcon, RotateCcw, Save } from "lucide-react"
import type { CalculationResult } from "@/types/calculator"
import type { AppStrings } from "@/lib/i18n"
import { formatCompactNumber, formatDuration, formatMoney } from "@/lib/calculations"

interface SummarySidebarProps {
  str: AppStrings
  currencySymbol: string
  quantity: number
  calc: CalculationResult
  wastePercent: number
  markupPercent: number
  onSaveOrder: () => void
  onReset: () => void
  onCopyShort: () => void
  onCopyFull: () => void
  onExportPng: () => void
  onExportPdf: () => void
}

export const SummarySidebar = ({
  str,
  currencySymbol,
  quantity,
  calc,
  wastePercent,
  markupPercent,
  onSaveOrder,
  onReset,
  onCopyShort,
  onCopyFull,
  onExportPng,
  onExportPdf
}: SummarySidebarProps) => {
  const totalForBar = Math.max(calc.totalCost, 0.01)
  const segments = [
    { label: str.materialCostLabel, value: calc.totalMaterialCost, color: "bg-[#4F46E5] dark:bg-[#818CF8]" },
    { label: str.electricity, value: calc.energyCost, color: "bg-[#0284C7] dark:bg-[#38BDF8]" },
    { label: str.depreciation, value: calc.depreciationCost, color: "bg-slate-500 dark:bg-slate-400" },
    { label: str.laborCostLabel, value: calc.laborCost, color: "bg-[#7C3AED] dark:bg-[#A78BFA]" },
    { label: str.hardwareCostLabel, value: calc.hardwareCost, color: "bg-teal-500" },
    { label: `${str.wasteCostLabel} (${formatCompactNumber(wastePercent)}%)`, value: calc.wasteCost, color: "bg-[#D97706] dark:bg-[#FBBF24]" }
  ]

  return (
    <aside className="sticky top-6 space-y-4">
      <div className="overflow-hidden rounded-2xl border border-[#DFE8E5] bg-white shadow-sm dark:border-[#242E36] dark:bg-[#151B20]">
        {/* Hero Selling Price */}
        <div className="bg-gradient-to-br from-[#0E8A63] to-[#065F46] p-5 text-white dark:from-[#10B981] dark:to-[#047857]">
          <div className="flex items-center justify-between text-xs font-semibold tracking-wider uppercase text-white/80">
            <span>{str.sellPrice}</span>
            <span>
              {str.marginLabel}: {formatCompactNumber(calc.marginPercent)}%
            </span>
          </div>
          <div className="mt-2 text-3xl font-extrabold tracking-tight">
            {formatMoney(calc.totalSellPrice, currencySymbol)}
          </div>
          {quantity > 1 && (
            <div className="mt-1 text-xs text-white/85">
              {formatMoney(calc.unitSellPrice, currencySymbol)} {str.perUnitLabel} × {quantity}
            </div>
          )}

          <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-black/15 p-3 text-xs">
            <div>
              <div className="text-white/75">{str.costPrice}</div>
              <div className="mt-0.5 text-sm font-bold">{formatMoney(calc.totalCost, currencySymbol)}</div>
            </div>
            <div>
              <div className="text-white/75">
                {str.profit} (+{formatCompactNumber(markupPercent)}%)
              </div>
              <div className="mt-0.5 text-sm font-bold">+{formatMoney(calc.totalProfit, currencySymbol)}</div>
            </div>
          </div>
        </div>

        {/* Breakdown */}
        <div className="p-5">
          <div className="mb-3 flex items-center justify-between text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
            <span className="font-semibold uppercase tracking-wider">{str.resultGroup}</span>
            <span>
              {formatCompactNumber(calc.totalWeightGrams)} {str.gramsShort} ·{" "}
              {formatDuration(calc.totalHours * quantity, str.hoursShort, str.minutesShort)}
            </span>
          </div>

          {/* Stacked visual bar */}
          <div className="mb-4 flex h-2.5 w-full overflow-hidden rounded-full bg-[#ECF2F0] dark:bg-[#212A32]">
            {segments.map((seg) => {
              if (seg.value <= 0) return null
              const pct = Math.max(2, (seg.value / totalForBar) * 100)
              return <div key={seg.label} style={{ width: `${pct}%` }} className={seg.color} title={seg.label} />
            })}
          </div>

          <div className="space-y-2 text-sm">
            {segments.map((seg) => {
              if (seg.value <= 0 && seg.label !== str.materialCostLabel && seg.label !== str.electricity) return null
              return (
                <div key={seg.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#5D6F6A] dark:text-[#93A3AE]">
                    <span className={`h-2.5 w-2.5 rounded-full ${seg.color}`} />
                    <span>{seg.label}</span>
                  </div>
                  <span className="font-semibold text-[#101B18] dark:text-[#F2F6F5]">
                    {formatMoney(seg.value, currencySymbol)}
                  </span>
                </div>
              )
            })}
          </div>

          {/* Primary Actions */}
          <div className="mt-5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onSaveOrder}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E8A63] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0B7352] dark:bg-[#22C58B] dark:text-[#0D1114] dark:hover:bg-[#1EB07B]"
            >
              <Save className="h-4 w-4" />
              {str.saveBtn}
            </button>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2.5 text-sm font-semibold text-[#101B18] transition hover:bg-[#E7EEEC] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5] dark:hover:bg-[#212A32]"
            >
              <RotateCcw className="h-4 w-4" />
              {str.resetBtn}
            </button>
          </div>

          {/* Export Buttons */}
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#DFE8E5] pt-3 dark:border-[#242E36]">
            <button
              type="button"
              onClick={onCopyShort}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DFE8E5] bg-white px-3 py-2 text-xs font-semibold text-[#101B18] transition hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5] dark:hover:border-[#22C58B]"
            >
              <Copy className="h-3.5 w-3.5 text-[#0E8A63] dark:text-[#22C58B]" />
              {str.shortReceiptBtn}
            </button>
            <button
              type="button"
              onClick={onCopyFull}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DFE8E5] bg-white px-3 py-2 text-xs font-semibold text-[#101B18] transition hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5] dark:hover:border-[#22C58B]"
            >
              <FileText className="h-3.5 w-3.5 text-[#0E8A63] dark:text-[#22C58B]" />
              {str.fullReceiptBtn}
            </button>
            <button
              type="button"
              onClick={onExportPng}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DFE8E5] bg-white px-3 py-2 text-xs font-semibold text-[#101B18] transition hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5] dark:hover:border-[#22C58B]"
            >
              <ImageIcon className="h-3.5 w-3.5 text-[#0E8A63] dark:text-[#22C58B]" />
              {str.shareCardPngBtn}
            </button>
            <button
              type="button"
              onClick={onExportPdf}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DFE8E5] bg-white px-3 py-2 text-xs font-semibold text-[#101B18] transition hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5] dark:hover:border-[#22C58B]"
            >
              <PrinterIcon className="h-3.5 w-3.5 text-[#0E8A63] dark:text-[#22C58B]" />
              {str.exportPdfBtn}
            </button>
          </div>
        </div>
      </div>
    </aside>
  )
}
