"use client"

import { useState } from "react"
import { AlertTriangle, Pencil, Plus, Trash2 } from "lucide-react"
import type { Filament, PrintType } from "@/types/calculator"
import type { AppStrings } from "@/lib/i18n"
import { FILAMENT_PRESET_COLORS } from "@/lib/presets"
import { formatCompactNumber, formatMoney, parseNumberInput } from "@/lib/calculations"

interface FilamentsViewProps {
  str: AppStrings
  currencySymbol: string
  filaments: Filament[]
  onChange: (next: Filament[]) => void
}

export const FilamentsView = ({ str, currencySymbol, filaments, onChange }: FilamentsViewProps) => {
  const [filter, setFilter] = useState<"ALL" | PrintType>("ALL")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)

  const [name, setName] = useState("")
  const [materialType, setMaterialType] = useState("PLA")
  const [cost, setCost] = useState("55")
  const [type, setType] = useState<PrintType>("FDM")
  const [color, setColor] = useState(FILAMENT_PRESET_COLORS[0])
  const [spoolWeight, setSpoolWeight] = useState("1000")
  const [remaining, setRemaining] = useState("1000")

  const filtered = filter === "ALL" ? filaments : filaments.filter((f) => f.type === filter)

  const handleOpenNew = () => {
    setEditingId(null)
    setName("")
    setMaterialType("PLA")
    setCost("55")
    setType("FDM")
    setColor(FILAMENT_PRESET_COLORS[0])
    setSpoolWeight("1000")
    setRemaining("1000")
    setShowForm(true)
  }

  const handleOpenEdit = (item: Filament) => {
    setEditingId(item.id)
    setName(item.name)
    setMaterialType(item.materialType)
    setCost(String(item.cost))
    setType(item.type)
    setColor(item.color)
    setSpoolWeight(String(item.spoolWeightGrams || 1000))
    setRemaining(String(item.remainingGrams ?? item.spoolWeightGrams ?? 1000))
    setShowForm(true)
  }

  const handleSave = () => {
    if (!name.trim()) return
    const nextItem: Filament = {
      id: editingId ?? crypto.randomUUID(),
      name: name.trim(),
      materialType: materialType.trim() || (type === "FDM" ? "PLA" : "Resin"),
      cost: parseNumberInput(cost),
      type,
      color,
      spoolWeightGrams: Math.max(100, parseNumberInput(spoolWeight)),
      remainingGrams: parseNumberInput(remaining)
    }

    if (editingId) {
      onChange(filaments.map((f) => (f.id === editingId ? nextItem : f)))
    } else {
      onChange([nextItem, ...filaments])
    }
    setShowForm(false)
  }

  const handleDelete = (id: string) => {
    onChange(filaments.filter((f) => f.id !== id))
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-[#DFE8E5] bg-white p-1 dark:border-[#242E36] dark:bg-[#151B20]">
          {(["ALL", "FDM", "SLA"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filter === tab
                  ? "bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                  : "text-[#5D6F6A] hover:text-[#101B18] dark:text-[#93A3AE] dark:hover:text-[#F2F6F5]"
              }`}
            >
              {tab === "ALL" ? str.filterAll : tab}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleOpenNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0E8A63] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0B7352] dark:bg-[#22C58B] dark:text-[#0D1114] dark:hover:bg-[#1EB07B]"
        >
          <Plus className="h-4 w-4" />
          {str.dialogNewMatTitle}
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl border border-[#0E8A63]/40 bg-white p-5 shadow-sm dark:border-[#22C58B]/40 dark:bg-[#151B20]">
          <h3 className="text-base font-bold text-[#101B18] dark:text-[#F2F6F5]">
            {editingId ? str.dialogEditMatTitle : str.dialogNewMatTitle}
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                {str.dialogMatName}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Matte Black"
                className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                {str.materialTypeLabel}
              </label>
              <input
                type="text"
                value={materialType}
                onChange={(e) => setMaterialType(e.target.value)}
                placeholder="PLA / PETG / Resin"
                className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                {str.pricePerUnit} ({currencySymbol})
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
                {str.spoolWeightLabel}
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={spoolWeight}
                onChange={(e) => setSpoolWeight(e.target.value)}
                className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                {str.remainingGramsLabel}
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={remaining}
                onChange={(e) => setRemaining(e.target.value)}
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

          <div className="mt-4">
            <label className="mb-2 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
              {str.colorLabel}
            </label>
            <div className="flex flex-wrap gap-2">
              {FILAMENT_PRESET_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setColor(hex)}
                  aria-label={hex}
                  style={{ backgroundColor: hex }}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    color === hex
                      ? "scale-110 border-[#0E8A63] ring-2 ring-[#0E8A63]/40 dark:border-[#22C58B]"
                      : "border-[#C8D6D1] dark:border-[#323E48]"
                  }`}
                />
              ))}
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

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C8D6D1] p-10 text-center text-sm text-[#5D6F6A] dark:border-[#323E48] dark:text-[#93A3AE]">
          {str.emptyMaterials}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const spoolTotal = Math.max(1, item.spoolWeightGrams || 1000)
            const rem = Math.max(0, item.remainingGrams ?? spoolTotal)
            const pct = Math.min(100, Math.round((rem / spoolTotal) * 100))
            const isLow = rem <= 150

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-[#DFE8E5] bg-white p-4 dark:border-[#242E36] dark:bg-[#151B20]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span
                      style={{ backgroundColor: item.color }}
                      className="h-9 w-9 shrink-0 rounded-full border border-[#C8D6D1] dark:border-[#323E48]"
                    />
                    <div>
                      <div className="font-bold text-[#101B18] dark:text-[#F2F6F5]">{item.name}</div>
                      <div className="text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
                        {item.materialType} · {item.type} ·{" "}
                        <span className="font-semibold text-[#0E8A63] dark:text-[#22C58B]">
                          {formatMoney(item.cost, currencySymbol)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(item)}
                      aria-label={str.dialogEditMatTitle}
                      className="rounded-lg p-1.5 text-[#5D6F6A] hover:bg-[#ECF2F0] dark:text-[#93A3AE] dark:hover:bg-[#1C242B]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label="Delete"
                      className="rounded-lg p-1.5 text-[#5D6F6A] hover:bg-red-500/10 hover:text-[#DC2626] dark:text-[#93A3AE] dark:hover:text-[#F87171]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Spool remaining indicator */}
                <div className="mt-4">
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-[#5D6F6A] dark:text-[#93A3AE]">
                      {formatCompactNumber(rem)} / {formatCompactNumber(spoolTotal)} {str.gramsShort}
                    </span>
                    {isLow ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#D97706] dark:text-[#FBBF24]">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        {str.lowSpoolWarning}
                      </span>
                    ) : (
                      <span className="font-semibold text-[#5D6F6A] dark:text-[#93A3AE]">{pct}%</span>
                    )}
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECF2F0] dark:bg-[#212A32]">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full transition-all ${
                        isLow ? "bg-[#D97706] dark:bg-[#FBBF24]" : "bg-[#0E8A63] dark:bg-[#22C58B]"
                      }`}
                    />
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
