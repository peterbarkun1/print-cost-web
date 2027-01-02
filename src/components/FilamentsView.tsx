"use client"

import { useMemo, useState } from "react"
import { AlertTriangle, Check, Copy, Pencil, Plus, Search, Trash2, X } from "lucide-react"
import type { Filament, PrintType } from "@/types/calculator"
import type { AppStrings } from "@/lib/i18n"
import {
  FDM_MATERIAL_TYPES,
  FILAMENT_PRESET_COLORS,
  POPULAR_MATERIAL_BRANDS,
  SLA_MATERIAL_TYPES
} from "@/lib/presets"
import { formatCompactNumber, formatMoney, parseNumberInput } from "@/lib/calculations"
import { useLocalStorage } from "@/hooks/useLocalStorage"
import { MaterialSwatchIcon } from "@/components/MaterialSwatchIcon"
import { CustomSelect } from "@/components/CustomSelect"
import type { SelectOption } from "@/components/CustomSelect"

interface FilamentsViewProps {
  str: AppStrings
  currencySymbol: string
  filaments: Filament[]
  onChange: (next: Filament[]) => void
  onDeleteItem: (item: Filament) => void
}

const CUSTOM_TYPE_VALUE = "__custom_type__"
const ADD_BRAND_VALUE = "__add_brand__"

export const FilamentsView = ({ str, currencySymbol, filaments, onChange, onDeleteItem }: FilamentsViewProps) => {
  const [filter, setFilter] = useState<"ALL" | PrintType>("ALL")
  const [materialFilter, setMaterialFilter] = useState<string>("ALL")
  const [searchQuery, setSearchQuery] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [deletingIds, setDeletingIds] = useState<Set<string>>(() => new Set())

  const [customBrands, setCustomBrands] = useLocalStorage<string[]>("pcc_custom_brands_v1", [])

  const [name, setName] = useState("")
  const [brand, setBrand] = useState("")
  const [isAddingBrand, setIsAddingBrand] = useState(false)
  const [newBrandInput, setNewBrandInput] = useState("")

  const [materialType, setMaterialType] = useState("PLA")
  const [isCustomType, setIsCustomType] = useState(false)
  const [customTypeInput, setCustomTypeInput] = useState("")

  const [cost, setCost] = useState("55")
  const [type, setType] = useState<PrintType>("FDM")
  const [color, setColor] = useState(FILAMENT_PRESET_COLORS[0])
  const [spoolWeight, setSpoolWeight] = useState("1000")
  const [remaining, setRemaining] = useState("1000")

  const byPrintType = filter === "ALL" ? filaments : filaments.filter((f) => f.type === filter)

  const availableMaterialTypes = useMemo(() => {
    return Array.from(new Set(byPrintType.map((f) => f.materialType).filter(Boolean)))
  }, [byPrintType])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return byPrintType.filter((f) => {
      if (materialFilter !== "ALL" && f.materialType !== materialFilter) return false
      if (!q) return true
      const hay = `${f.name} ${f.brand ?? ""} ${f.materialType} ${f.type}`.toLowerCase()
      return hay.includes(q)
    })
  }, [byPrintType, materialFilter, searchQuery])

  const typePresetList = type === "FDM" ? FDM_MATERIAL_TYPES : SLA_MATERIAL_TYPES

  const typeOptions: SelectOption[] = useMemo(
    () => [
      ...typePresetList.map((t) => ({ value: t, label: t })),
      { value: CUSTOM_TYPE_VALUE, label: str.materialTypeCustom }
    ],
    [str.materialTypeCustom, typePresetList]
  )

  const allBrands = useMemo(() => {
    const existingFromItems = filaments
      .map((f) => f.brand?.trim() ?? "")
      .filter(Boolean)
    return Array.from(new Set([...customBrands, ...existingFromItems, ...POPULAR_MATERIAL_BRANDS]))
  }, [customBrands, filaments])

  const brandOptions: SelectOption[] = useMemo(
    () => [
      { value: "", label: str.materialBrandNone },
      ...allBrands.map((b) => ({ value: b, label: b })),
      { value: ADD_BRAND_VALUE, label: str.materialBrandAddBtn }
    ],
    [allBrands, str.materialBrandAddBtn, str.materialBrandNone]
  )

  const handleOpenNew = () => {
    setEditingId(null)
    setName("")
    setBrand("")
    setIsAddingBrand(false)
    setNewBrandInput("")
    setType("FDM")
    setMaterialType("PLA")
    setIsCustomType(false)
    setCustomTypeInput("")
    setCost("55")
    setColor(FILAMENT_PRESET_COLORS[0])
    setSpoolWeight("1000")
    setRemaining("1000")
    setShowForm(true)
  }

  const handleOpenEdit = (item: Filament) => {
    setEditingId(item.id)
    setName(item.name)
    setBrand(item.brand ?? "")
    setIsAddingBrand(false)
    setNewBrandInput("")
    setType(item.type)
    const presets = item.type === "FDM" ? FDM_MATERIAL_TYPES : SLA_MATERIAL_TYPES
    if (presets.includes(item.materialType)) {
      setMaterialType(item.materialType)
      setIsCustomType(false)
      setCustomTypeInput("")
    } else {
      setMaterialType(CUSTOM_TYPE_VALUE)
      setIsCustomType(true)
      setCustomTypeInput(item.materialType)
    }
    setCost(String(item.cost))
    setColor(item.color)
    setSpoolWeight(String(item.spoolWeightGrams || 1000))
    setRemaining(String(item.remainingGrams ?? item.spoolWeightGrams ?? 1000))
    setShowForm(true)
  }

  const handleDuplicate = (item: Filament) => {
    setEditingId(null)
    setName(`${item.name} (2)`)
    setBrand(item.brand ?? "")
    setIsAddingBrand(false)
    setNewBrandInput("")
    setType(item.type)
    const presets = item.type === "FDM" ? FDM_MATERIAL_TYPES : SLA_MATERIAL_TYPES
    if (presets.includes(item.materialType)) {
      setMaterialType(item.materialType)
      setIsCustomType(false)
      setCustomTypeInput("")
    } else {
      setMaterialType(CUSTOM_TYPE_VALUE)
      setIsCustomType(true)
      setCustomTypeInput(item.materialType)
    }
    setCost(String(item.cost))
    setColor(item.color)
    const weight = item.spoolWeightGrams || 1000
    setSpoolWeight(String(weight))
    setRemaining(String(weight))
    setShowForm(true)
  }

  const handlePrintTypeChange = (nextType: PrintType) => {
    setType(nextType)
    const nextPresets = nextType === "FDM" ? FDM_MATERIAL_TYPES : SLA_MATERIAL_TYPES
    if (!isCustomType && !nextPresets.includes(materialType)) {
      setMaterialType(nextPresets[0])
    }
  }

  const handleTypeSelect = (val: string) => {
    if (val === CUSTOM_TYPE_VALUE) {
      setMaterialType(CUSTOM_TYPE_VALUE)
      setIsCustomType(true)
      return
    }
    setMaterialType(val)
    setIsCustomType(false)
    setCustomTypeInput("")
  }

  const handleBrandSelect = (val: string) => {
    if (val === ADD_BRAND_VALUE) {
      setIsAddingBrand(true)
      setNewBrandInput("")
      return
    }
    setBrand(val)
    setIsAddingBrand(false)
  }

  const handleConfirmNewBrand = () => {
    const trimmed = newBrandInput.trim()
    if (!trimmed) return
    if (!allBrands.some((b) => b.toLowerCase() === trimmed.toLowerCase())) {
      setCustomBrands((prev) => [trimmed, ...prev])
    }
    setBrand(trimmed)
    setIsAddingBrand(false)
    setNewBrandInput("")
  }

  const handleSave = () => {
    if (!name.trim()) return
    const resolvedType = isCustomType
      ? customTypeInput.trim() || (type === "FDM" ? "PLA" : "Standard Resin")
      : materialType
    const resolvedBrand = isAddingBrand && newBrandInput.trim() ? newBrandInput.trim() : brand.trim()

    if (resolvedBrand && !allBrands.some((b) => b.toLowerCase() === resolvedBrand.toLowerCase())) {
      setCustomBrands((prev) => [resolvedBrand, ...prev])
    }

    const nextItem: Filament = {
      id: editingId ?? crypto.randomUUID(),
      name: name.trim(),
      brand: resolvedBrand || undefined,
      materialType: resolvedType,
      cost: parseNumberInput(cost),
      type,
      color,
      spoolWeightGrams: Math.max(100, parseNumberInput(spoolWeight)),
      remainingGrams: parseNumberInput(remaining),
      updatedAt: Date.now()
    }

    if (editingId) {
      onChange(filaments.map((f) => (f.id === editingId ? nextItem : f)))
    } else {
      onChange([nextItem, ...filaments])
    }
    setShowForm(false)
  }

  const handleDelete = (item: Filament) => {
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="glass-nested inline-flex rounded-xl p-1">
            {(["ALL", "FDM", "SLA"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setFilter(tab)
                  setMaterialFilter("ALL")
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  filter === tab
                    ? "bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                    : "text-[#5D6F6A] hover:text-[#101B18] dark:text-[#93A3AE] dark:hover:text-[#F2F6F5]"
                }`}
              >
                {tab === "ALL" ? `${str.filterAll} (${filaments.length})` : tab}
              </button>
            ))}
          </div>

          <div className="relative min-w-[200px] flex-1 sm:w-56 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5D6F6A] dark:text-[#93A3AE]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`${str.selectMat}...`}
              aria-label={str.selectMat}
              className="glass-nested h-[38px] w-full rounded-xl pl-8 pr-8 text-xs text-[#101B18] outline-none focus:border-[#0E8A63] dark:text-[#F2F6F5] dark:focus:border-[#22C58B]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5D6F6A] hover:text-[#101B18] dark:text-[#93A3AE] dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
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

      {availableMaterialTypes.length >= 2 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMaterialFilter("ALL")}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              materialFilter === "ALL"
                ? "bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                : "glass-nested text-[#5D6F6A] hover:text-[#101B18] dark:text-[#93A3AE] dark:hover:text-white"
            }`}
          >
            {str.filterAll}
          </button>
          {availableMaterialTypes.map((matType) => (
            <button
              key={matType}
              type="button"
              onClick={() => setMaterialFilter(matType)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                materialFilter === matType
                  ? "bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                  : "glass-nested text-[#5D6F6A] hover:text-[#101B18] dark:text-[#93A3AE] dark:hover:text-white"
              }`}
            >
              {matType}
            </button>
          ))}
        </div>
      )}

      {showForm && (
        <div className="glass-card rounded-2xl border-[#0E8A63]/40 p-5 dark:border-[#22C58B]/40">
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
              <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">FDM / SLA</label>
              <div className="grid grid-cols-2 gap-2">
                {(["FDM", "SLA"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handlePrintTypeChange(t)}
                    className={`h-[38px] rounded-xl text-xs font-semibold transition ${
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

            <div>
              <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                {str.materialTypeLabel}
              </label>
              <CustomSelect
                value={isCustomType ? CUSTOM_TYPE_VALUE : materialType}
                options={typeOptions}
                onChange={handleTypeSelect}
                ariaLabel={str.materialTypeLabel}
              />
              {isCustomType && (
                <input
                  type="text"
                  value={customTypeInput}
                  onChange={(e) => setCustomTypeInput(e.target.value)}
                  placeholder="PLA-Silk / PA12..."
                  className="mt-2 w-full rounded-xl border border-[#0E8A63]/50 bg-[#F3F6F5] px-3 py-2 text-sm outline-none focus:border-[#0E8A63] dark:border-[#22C58B]/50 dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
                />
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                {str.materialBrandLabel}
              </label>
              {isAddingBrand ? (
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newBrandInput}
                    onChange={(e) => setNewBrandInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        handleConfirmNewBrand()
                      }
                    }}
                    placeholder={str.materialBrandPlaceholder}
                    className="min-w-0 flex-1 rounded-xl border border-[#0E8A63] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#22C58B] dark:bg-[#1C242B]"
                  />
                  <button
                    type="button"
                    onClick={handleConfirmNewBrand}
                    aria-label={str.dialogAdd}
                    className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <CustomSelect
                  value={brand}
                  options={brandOptions}
                  onChange={handleBrandSelect}
                  ariaLabel={str.materialBrandLabel}
                />
              )}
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

            <div className="grid grid-cols-2 gap-2">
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
            const isDeleting = deletingIds.has(item.id)

            return (
              <div
                key={item.id}
                className={`glass-card flex flex-col justify-between rounded-2xl p-4 transition-all duration-200 ease-in hover:border-[#0E8A63]/40 dark:hover:border-[#22C58B]/40 ${
                  isDeleting ? "pointer-events-none scale-95 opacity-0 -translate-y-1" : "scale-100 opacity-100"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <MaterialSwatchIcon type={item.type} color={item.color} size="lg" />
                    <div>
                      <div className="font-bold text-[#101B18] dark:text-[#F2F6F5]">{item.name}</div>
                      <div className="text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
                        {item.brand ? `${item.brand} · ` : ""}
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
                      onClick={() => handleDuplicate(item)}
                      title="Duplicate"
                      aria-label={`Duplicate ${item.name}`}
                      className="rounded-lg p-1.5 text-[#5D6F6A] hover:bg-[#D9F3E8]/60 hover:text-[#0E8A63] dark:text-[#93A3AE] dark:hover:bg-[#103327] dark:hover:text-[#22C58B]"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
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
                      onClick={() => handleDelete(item)}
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
                        <AlertTriangle className="h-3.5 w-3.5 animate-pulse" />
                        {str.lowSpoolWarning}
                      </span>
                    ) : (
                      <span className="font-semibold text-[#5D6F6A] dark:text-[#93A3AE]">{pct}%</span>
                    )}
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECF2F0] dark:bg-[#212A32]">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full transition-all duration-500 ease-out ${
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
