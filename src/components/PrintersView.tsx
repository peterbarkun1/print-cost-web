"use client"

import { useState } from "react"
import { Pencil, Plus, Sparkles, Trash2 } from "lucide-react"
import type { Printer, PrinterPreset, PrintType } from "@/types/calculator"
import type { AppStrings } from "@/lib/i18n"
import { POPULAR_PRINTER_PRESETS } from "@/lib/presets"
import { formatCompactNumber, formatMoney, parseNumberInput } from "@/lib/calculations"

interface PrintersViewProps {
  str: AppStrings
  currencySymbol: string
  printers: Printer[]
  onChange: (next: Printer[]) => void
  onDeleteItem: (item: Printer) => void
}

export const PrintersView = ({ str, currencySymbol, printers, onChange, onDeleteItem }: PrintersViewProps) => {
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingIds, setDeletingIds] = useState<Set<string>>(() => new Set())

  const [name, setName] = useState("")
  const [power, setPower] = useState("150")
  const [cost, setCost] = useState("1200")
  const [lifespan, setLifespan] = useState("3000")
  const [type, setType] = useState<PrintType>("FDM")

  const handleOpenNew = () => {
    setEditingId(null)
    setName("")
    setPower("150")
    setCost("1200")
    setLifespan("3000")
    setType("FDM")
    setShowForm(true)
  }

  const handleOpenEdit = (item: Printer) => {
    setEditingId(item.id)
    setName(item.name)
    setPower(String(item.power))
    setCost(String(item.cost))
    setLifespan(String(item.lifespan))
    setType(item.type)
    setShowForm(true)
  }

  const handleApplyPreset = (preset: PrinterPreset) => {
    setName(preset.name)
    setPower(String(preset.power))
    setCost(String(preset.costUsd))
    setLifespan(String(preset.lifespan))
    setType(preset.type)
  }

  const handleSave = () => {
    if (!name.trim()) return
    const nextItem: Printer = {
      id: editingId ?? crypto.randomUUID(),
      name: name.trim(),
      power: parseNumberInput(power),
      cost: parseNumberInput(cost),
      lifespan: Math.max(100, parseNumberInput(lifespan)),
      type,
      updatedAt: Date.now()
    }

    if (editingId) {
      onChange(printers.map((p) => (p.id === editingId ? nextItem : p)))
    } else {
      onChange([nextItem, ...printers])
    }
    setShowForm(false)
  }

  const handleDelete = (item: Printer) => {
    setDeletingIds((prev) => new Set(prev).add(item.id))
    window.setTimeout(() => {
      onDeleteItem(item)
      setDeletingIds((prev) => {
        const next = new Set(prev)
        next.delete(item.id)
        return next
      })
    }, 220)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleOpenNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0E8A63] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0B7352] dark:bg-[#22C58B] dark:text-[#0D1114] dark:hover:bg-[#1EB07B]"
        >
          <Plus className="h-4 w-4" />
          {str.dialogNewPrinterTitle}
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl border border-[#0E8A63]/40 bg-white p-5 shadow-sm dark:border-[#22C58B]/40 dark:bg-[#151B20]">
          <h3 className="text-base font-bold text-[#101B18] dark:text-[#F2F6F5]">
            {editingId ? str.dialogEditPrinterTitle : str.dialogNewPrinterTitle}
          </h3>

          <div className="mt-3">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
              <Sparkles className="h-3.5 w-3.5 text-[#0E8A63] dark:text-[#22C58B]" />
              {str.presetsLabel}
            </div>
            <div className="flex flex-wrap gap-2">
              {POPULAR_PRINTER_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="rounded-lg border border-[#C8D6D1] bg-[#F3F6F5] px-2.5 py-1 text-xs font-medium text-[#101B18] transition hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5] dark:hover:border-[#22C58B]"
                >
                  {preset.name} ({preset.type})
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                {str.dialogPrinterName}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Bambu Lab A1"
                className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                {str.power}
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={power}
                onChange={(e) => setPower(e.target.value)}
                className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                {str.printerPrice} ({currencySymbol})
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                {str.lifespan}
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={lifespan}
                onChange={(e) => setLifespan(e.target.value)}
                className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">FDM / SLA</label>
              <div className="grid grid-cols-2 gap-2">
                {(["FDM", "SLA"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`rounded-xl py-2 text-xs font-semibold transition ${
                      type === t
                        ? "bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                        : "border border-[#C8D6D1] bg-[#F3F6F5] text-[#5D6F6A] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#93A3AE]"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-[#C8D6D1] px-4 py-2 text-sm font-medium text-[#5D6F6A] dark:border-[#323E48] dark:text-[#93A3AE]"
            >
              {str.dialogCancel}
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-xl bg-[#0E8A63] px-4 py-2 text-sm font-semibold text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
            >
              {editingId ? str.dialogSave : str.dialogAdd}
            </button>
          </div>
        </div>
      )}

      {printers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C8D6D1] p-10 text-center text-sm text-[#5D6F6A] dark:border-[#323E48] dark:text-[#93A3AE]">
          {str.emptyPrinters}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {printers.map((item) => {
            const depPerHour = item.lifespan > 0 ? item.cost / item.lifespan : 0
            const isDeleting = deletingIds.has(item.id)
            return (
              <div
                key={item.id}
                className={`rounded-2xl border border-[#DFE8E5] bg-white p-4 transition-all duration-200 ease-in dark:border-[#242E36] dark:bg-[#151B20] ${
                  isDeleting ? "pointer-events-none scale-95 opacity-0 -translate-y-1" : "scale-100 opacity-100"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#101B18] dark:text-[#F2F6F5]">{item.name}</span>
                      <span className="rounded-md bg-[#D9F3E8] px-2 py-0.5 text-[11px] font-bold text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
                        {item.type}
                      </span>
                    </div>
                    <div className="mt-2 space-y-1 text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
                      <div>
                        {str.power}: <strong className="text-[#101B18] dark:text-[#F2F6F5]">{formatCompactNumber(item.power)} {str.wattsShort}</strong>
                      </div>
                      <div>
                        {str.depreciation}:{" "}
                        <strong className="text-[#0E8A63] dark:text-[#22C58B]">
                          {formatMoney(depPerHour, currencySymbol)}{str.perHourShort}
                        </strong>{" "}
                        ({formatMoney(item.cost, currencySymbol)} / {formatCompactNumber(item.lifespan)}{str.hoursShort})
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(item)}
                      aria-label={str.dialogEditPrinterTitle}
                      className="rounded-lg p-1.5 text-[#5D6F6A] hover:bg-[#ECF2F0] dark:text-[#93A3AE] dark:hover:bg-[#1C242B]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      aria-label="Delete"
                      className="rounded-lg p-1.5 text-[#5D6F6A] hover:bg-red-500/10 hover:text-[#DC2626] dark:text-[#93A3AE] dark:hover:text-[#F87171]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
