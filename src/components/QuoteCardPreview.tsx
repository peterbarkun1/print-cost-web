"use client"

import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import type { CalculationResult, MaterialEntry, PrintType, WorkshopSettings } from "@/types/calculator"
import type { AppStrings } from "@/lib/i18n"
import { formatCompactNumber, formatDuration, formatMoney } from "@/lib/calculations"

interface QuoteCardPreviewProps {
  str: AppStrings
  settings: WorkshopSettings
  projectName: string
  clientName: string
  quantity: number
  type: PrintType
  cart: MaterialEntry[]
  calc: CalculationResult
  previewDataUrl?: string
}

export const QuoteCardPreview = ({
  str,
  settings,
  projectName,
  clientName,
  quantity,
  type,
  cart,
  calc,
  previewDataUrl
}: QuoteCardPreviewProps) => {
  const [isOpen, setIsOpen] = useState(true)

  const dateStr = new Date().toLocaleDateString(settings.language === "en" ? "en-US" : "ru-RU", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  })

  return (
    <div className="rounded-2xl border border-[#DFE8E5] bg-white p-4 shadow-xs dark:border-[#242E36] dark:bg-[#151B20]">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-[#5D6F6A] dark:text-[#93A3AE]">
          {str.livePreviewTitle}
        </span>
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E8A63] dark:text-[#22C58B]"
        >
          {isOpen ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {isOpen ? str.livePreviewHide : str.livePreviewShow}
        </button>
      </div>

      {isOpen && (
        <div className="mt-3 rounded-2xl bg-gradient-to-b from-[#F3F6F5] to-[#E7EEEC] p-3 dark:from-[#0D1114] dark:to-[#151B20]">
          <div className="rounded-xl border border-[#DFE8E5] bg-white p-4 shadow-sm dark:border-[#242E36] dark:bg-[#181E27]">
            {/* Top accent + badge */}
            <div className="flex items-center justify-between">
              <div className="h-1.5 w-12 rounded-full bg-[#0E8A63] dark:bg-[#22C58B]" />
              <span className="rounded-full bg-[#D9F3E8] px-2.5 py-0.5 text-[10px] font-bold text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
                {type} 3D{quantity > 1 ? ` ×${quantity}` : ""}
              </span>
            </div>

            {/* Header with optional logo */}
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

            {/* Optional 3MF thumbnail */}
            {previewDataUrl && (
              <div className="mt-3 flex justify-center rounded-xl bg-[#F3F6F5] p-2 dark:bg-[#212A32]">
                <img src={previewDataUrl} alt="3D preview" className="h-24 object-contain" />
              </div>
            )}

            {/* Weight & Time pills */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-[#F3F6F5] px-3 py-2 dark:bg-[#212A32]">
                <div className="text-[10px] text-[#5D6F6A] dark:text-[#93A3AE]">{str.totalWeightLabel}</div>
                <div className="text-sm font-extrabold text-[#101B18] dark:text-[#F2F6F5]">
                  {formatCompactNumber(calc.totalWeightGrams)} {str.gramsShort}
                </div>
              </div>
              <div className="rounded-xl bg-[#F3F6F5] px-3 py-2 dark:bg-[#212A32]">
                <div className="text-[10px] text-[#5D6F6A] dark:text-[#93A3AE]">{str.printTime}</div>
                <div className="text-sm font-extrabold text-[#101B18] dark:text-[#F2F6F5]">
                  {formatDuration(calc.totalHours * quantity, str.hoursShort, str.minutesShort)}
                </div>
              </div>
            </div>

            {/* Materials */}
            {cart.length > 0 && (
              <div className="mt-3 space-y-1.5 border-t border-[#DFE8E5] pt-2.5 dark:border-[#242E36]">
                {cart.slice(0, 4).map((mat) => (
                  <div key={mat.id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 truncate text-[#101B18] dark:text-[#F2F6F5]">
                      <span
                        style={{ backgroundColor: mat.color }}
                        className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#C8D6D1] dark:border-[#323E48]"
                      />
                      <span className="truncate">{mat.info}</span>
                    </div>
                    <span className="shrink-0 font-semibold text-[#5D6F6A] dark:text-[#93A3AE]">
                      {formatCompactNumber(mat.weight * quantity)} {str.gramsShort}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Total Hero */}
            <div className="mt-3 flex items-end justify-between rounded-xl bg-gradient-to-r from-[#0E8A63] to-[#065F46] px-3.5 py-3 text-white dark:from-[#10B981] dark:to-[#047857]">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-white/80">
                  {str.receiptToPay}
                </div>
                <div className="text-xl font-extrabold leading-tight">
                  {formatMoney(calc.totalSellPrice, settings.currencySymbol)}
                </div>
              </div>
              {quantity > 1 && (
                <div className="text-[11px] font-semibold text-white/90">
                  {formatMoney(calc.unitSellPrice, settings.currencySymbol)} {str.perUnitLabel}
                </div>
              )}
            </div>

            {/* Footer */}
            {(settings.workshopContacts.trim() || settings.showWatermark) && (
              <div className="mt-2.5 text-center text-[10px] text-[#5D6F6A] dark:text-[#93A3AE]">
                {[settings.workshopContacts.trim(), settings.showWatermark ? str.quoteGeneratedFooter : ""]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
