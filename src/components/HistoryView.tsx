"use client"

import { useState } from "react"
import { CheckCircle2, MinusCircle, Repeat2, Trash2 } from "lucide-react"
import type { HistoryItem, LanguageCode, OrderStatus } from "@/types/calculator"
import type { AppStrings } from "@/lib/i18n"
import { getUiExtrasStrings } from "@/lib/uiExtrasI18n"
import { formatCompactNumber, formatDuration, formatMoney } from "@/lib/calculations"
import { CustomSelect } from "@/components/CustomSelect"
import type { SelectOption } from "@/components/CustomSelect"

interface HistoryViewProps {
  str: AppStrings
  language?: LanguageCode
  currencySymbol: string
  history: HistoryItem[]
  onStatusChange: (id: string, status: OrderStatus) => void
  onDeductSpool: (item: HistoryItem) => void
  onLoad: (item: HistoryItem) => void
  onDelete: (item: HistoryItem) => void
}

const STATUS_LIST: OrderStatus[] = ["quote", "printing", "ready", "paid"]

const STATUS_DOT: Record<OrderStatus, string> = {
  quote: "bg-slate-400",
  printing: "bg-sky-500",
  ready: "bg-amber-500",
  paid: "bg-emerald-500"
}

export const HistoryView = ({
  str,
  language = "en",
  currencySymbol,
  history,
  onStatusChange,
  onDeductSpool,
  onLoad,
  onDelete
}: HistoryViewProps) => {
  const extrasStr = getUiExtrasStrings(language)
  const [deletingIds, setDeletingIds] = useState<Set<string>>(() => new Set())
  const paidOrders = history.filter((item) => item.status === "paid")
  const paidRevenue = paidOrders.reduce((acc, item) => acc + item.sellPrice, 0)
  const paidProfit = paidOrders.reduce((acc, item) => acc + item.profit, 0)

  const handleDeleteOrder = (item: HistoryItem) => {
    setDeletingIds((prev) => new Set(prev).add(item.id))
    window.setTimeout(() => {
      onDelete(item)
      setDeletingIds((prev) => {
        const next = new Set(prev)
        next.delete(item.id)
        return next
      })
    }, 220)
  }

  const statusOptions: SelectOption[] = STATUS_LIST.map((st) => ({
    value: st,
    label: str.statuses[st],
    icon: <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS_DOT[st]}`} />
  }))

  return (
    <div className="ym-hide-content space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#DFE8E5] bg-white p-4 dark:border-[#242E36] dark:bg-[#151B20]">
          <div className="text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">{str.historyTotalQuotes}</div>
          <div className="mt-1 text-2xl font-extrabold text-[#101B18] dark:text-[#F2F6F5]">{history.length}</div>
        </div>
        <div className="rounded-2xl border border-[#DFE8E5] bg-white p-4 dark:border-[#242E36] dark:bg-[#151B20]">
          <div className="text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">{str.historyPaidRevenue}</div>
          <div className="mt-1 text-2xl font-extrabold text-[#101B18] dark:text-[#F2F6F5]">
            {formatMoney(paidRevenue, currencySymbol)}
          </div>
        </div>
        <div className="rounded-2xl border border-[#DFE8E5] bg-white p-4 dark:border-[#242E36] dark:bg-[#151B20]">
          <div className="text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">{str.historyTotalProfit}</div>
          <div className="mt-1 text-2xl font-extrabold text-[#0E8A63] dark:text-[#22C58B]">
            +{formatMoney(paidProfit, currencySymbol)}
          </div>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C8D6D1] p-10 text-center text-sm text-[#5D6F6A] dark:border-[#323E48] dark:text-[#93A3AE]">
          {str.emptyHistory}
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item) => {
            const hasLinkedSpools = item.cart.some((m) => Boolean(m.filamentId))
            const isDeleting = deletingIds.has(item.id)
            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between gap-4 rounded-2xl border border-[#DFE8E5] bg-white p-4 transition-all duration-200 ease-in sm:flex-row sm:items-center dark:border-[#242E36] dark:bg-[#151B20] ${
                  isDeleting ? "pointer-events-none scale-95 opacity-0 -translate-x-3" : "scale-100 opacity-100"
                }`}
              >
                <div className="flex items-start gap-3">
                  {item.previewDataUrl && (
                    <img
                      src={item.previewDataUrl}
                      alt={item.name}
                      className="h-14 w-14 shrink-0 rounded-xl border border-[#DFE8E5] bg-[#F3F6F5] object-contain p-1 dark:border-[#323E48] dark:bg-[#0D1114]"
                    />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#101B18] dark:text-[#F2F6F5]">{item.name}</span>
                      <span className="rounded-md bg-[#ECF2F0] px-2 py-0.5 text-[11px] font-bold text-[#5D6F6A] dark:bg-[#1C242B] dark:text-[#93A3AE]">
                        {item.type}{item.quantity > 1 ? ` ×${item.quantity}` : ""}
                      </span>
                      {item.clientName && (
                        <span className="text-xs text-[#5D6F6A] dark:text-[#93A3AE]">· {item.clientName}</span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
                      <span>{new Date(item.date).toLocaleDateString()}</span>
                      <span>{formatCompactNumber(item.totalWeight)} {str.gramsShort}</span>
                      <span>{formatDuration(item.hours * item.quantity, str.hoursShort, str.minutesShort)}</span>
                      <span className="font-semibold text-[#101B18] dark:text-[#F2F6F5]">
                        {formatMoney(item.sellPrice, currencySymbol)}
                      </span>
                      <span className="font-semibold text-[#0E8A63] dark:text-[#22C58B]">
                        +{formatMoney(item.profit, currencySymbol)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="w-[144px]">
                    <CustomSelect
                      value={item.status}
                      options={statusOptions}
                      onChange={(val) => onStatusChange(item.id, val as OrderStatus)}
                      ariaLabel="Order status"
                    />
                  </div>

                  {hasLinkedSpools && (
                    item.spoolDeducted ? (
                      <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-[#0E8A63] dark:text-[#22C58B]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {str.spoolDeductedBadge}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onDeductSpool(item)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-2.5 py-1.5 text-xs font-semibold text-[#101B18] transition hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5]"
                      >
                        <MinusCircle className="h-3.5 w-3.5" />
                        {str.deductSpoolBtn}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    onClick={() => onLoad(item)}
                    aria-label={extrasStr.repeatOrderBtn}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#0E8A63]/35 bg-[#D9F3E8]/35 px-2.5 py-1.5 text-xs font-semibold text-[#0E8A63] transition hover:border-[#0E8A63] hover:bg-[#D9F3E8]/60 dark:border-[#22C58B]/35 dark:bg-[#103327]/50 dark:text-[#22C58B] dark:hover:border-[#22C58B]"
                  >
                    <Repeat2 className="h-3.5 w-3.5" />
                    {extrasStr.repeatOrderBtn}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteOrder(item)}
                    aria-label="Delete"
                    className="rounded-xl p-1.5 text-[#5D6F6A] hover:bg-red-500/10 hover:text-[#DC2626] dark:text-[#93A3AE] dark:hover:text-[#F87171]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
