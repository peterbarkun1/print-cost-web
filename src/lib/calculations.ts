import type { CalculationInput, CalculationResult } from "../types/calculator"

export const CALC_LIMITS = {
  maxQuantity: 100_000,
  maxParallelPrinters: 500,
  maxWeightGrams: 100_000,
  maxCostPerKg: 1_000_000,
  maxHours: 10_000,
  maxMinutes: 9_999,
  maxWatts: 50_000,
  maxPrinterCost: 10_000_000,
  maxLifespanHours: 100_000,
  maxKwhRate: 10_000,
  maxLaborRate: 1_000_000,
  maxLaborMinutes: 10_000,
  maxHardwareCost: 10_000_000,
  maxWastePercent: 500,
  maxMarkupPercent: 10_000,
  maxTaxPercent: 60,
  maxPlatformFeePercent: 70,
  maxMinOrderPrice: 1_000_000,
  maxManualPrice: 100_000_000,
  maxTargetProfit: 100_000_000
} as const

export const clampNumber = (value: number, min: number, max: number): number => {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

export const parseNumberInput = (input: string): number => {
  if (!input) return 0
  const normalized = input.replace(",", ".").trim()
  if (/[eE]/.test(normalized)) return 0
  const parsed = Number.parseFloat(normalized)
  if (Number.isNaN(parsed) || !Number.isFinite(parsed)) return 0
  return Math.max(0, parsed)
}

export const sanitizeNumericInput = (raw: string, max: number, allowDecimal = true): string => {
  if (!raw) return ""
  const replaced = raw.replace(/,/g, ".")
  const allowed = allowDecimal ? replaced.replace(/[^0-9.]/g, "") : replaced.replace(/[^0-9]/g, "")
  if (!allowed) return ""

  let cleaned = allowed
  if (allowDecimal) {
    const firstDot = cleaned.indexOf(".")
    if (firstDot !== -1) {
      cleaned = `${cleaned.slice(0, firstDot + 1)}${cleaned.slice(firstDot + 1).replace(/\./g, "")}`
    }
  }

  const parsed = Number.parseFloat(cleaned)
  if (!Number.isFinite(parsed)) return ""
  if (parsed > max) return String(max)
  return cleaned
}

export const formatCompactNumber = (value: number): string => {
  if (!Number.isFinite(value)) return "0"
  const safeValue = clampNumber(value, -1e12, 1e12)
  if (Math.abs(safeValue - Math.round(safeValue)) < 0.0001) {
    return String(Math.round(safeValue))
  }
  return safeValue.toFixed(2).replace(/0+$/, "").replace(/\.$/, "")
}

export const formatMoney = (value: number, currencySymbol: string): string => {
  const safeValue = Number.isFinite(value) ? clampNumber(value, -1e12, 1e12) : 0
  return `${safeValue.toFixed(2)} ${currencySymbol}`
}

export const formatDuration = (hours: number, hoursShort: string, minutesShort: string): string => {
  if (hours <= 0 || !Number.isFinite(hours)) return `0 ${minutesShort}`
  const safeHours = clampNumber(hours, 0, 1e8)
  const totalMinutes = Math.round(safeHours * 60)
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  if (h > 0 && m > 0) return `${h}${hoursShort} ${m}${minutesShort}`
  if (h > 0) return `${h}${hoursShort}`
  return `${m}${minutesShort}`
}

export const calculatePrintCost = (input: CalculationInput): CalculationResult => {
  const qty = Math.floor(clampNumber(input.quantity || 1, 1, CALC_LIMITS.maxQuantity))
  const hours = clampNumber(input.hours, 0, CALC_LIMITS.maxHours)
  const minutes = clampNumber(input.minutes, 0, CALC_LIMITS.maxMinutes)
  const totalHours = hours + minutes / 60

  const cartWeight = input.cart.reduce(
    (acc, item) => acc + clampNumber(item.weight, 0, CALC_LIMITS.maxWeightGrams),
    0
  )
  const cartCost = input.cart.reduce(
    (acc, item) => acc + clampNumber(item.cost, 0, CALC_LIMITS.maxCostPerKg * 100),
    0
  )

  const pendingWeight = clampNumber(input.pendingWeightGrams, 0, CALC_LIMITS.maxWeightGrams)
  const purgeWeight = clampNumber(input.purgeWeightGrams, 0, CALC_LIMITS.maxWeightGrams)

  const pendingMaterialCost = (pendingWeight / 1000) * clampNumber(input.pendingCostPerKg, 0, CALC_LIMITS.maxCostPerKg)
  const purgeCost = (purgeWeight / 1000) * clampNumber(input.purgeCostPerKg, 0, CALC_LIMITS.maxCostPerKg)

  const totalWeightGrams = cartWeight + pendingWeight + purgeWeight
  const totalMaterialCost = cartCost + pendingMaterialCost + purgeCost

  const energyCost =
    (clampNumber(input.watts, 0, CALC_LIMITS.maxWatts) / 1000) *
    totalHours *
    clampNumber(input.kwhRate, 0, CALC_LIMITS.maxKwhRate)
  const safeLifespan = clampNumber(input.printerLifespan, 0, CALC_LIMITS.maxLifespanHours)
  const depreciationPerHour =
    safeLifespan > 0 ? clampNumber(input.printerCost, 0, CALC_LIMITS.maxPrinterCost) / safeLifespan : 0
  const depreciationCost = depreciationPerHour * totalHours
  const laborCost =
    clampNumber(input.laborRate, 0, CALC_LIMITS.maxLaborRate) *
    (clampNumber(input.laborMinutes, 0, CALC_LIMITS.maxLaborMinutes) / 60)
  const hardwareCost = clampNumber(input.hardwareCost, 0, CALC_LIMITS.maxHardwareCost)

  const subtotalCost = totalMaterialCost + energyCost + depreciationCost + laborCost + hardwareCost
  const wasteCost = subtotalCost * (clampNumber(input.wastePercent, 0, CALC_LIMITS.maxWastePercent) / 100)
  const unitCost = subtotalCost + wasteCost
  const totalCost = unitCost * qty
  const urgency = clampNumber(input.urgencyMultiplier ?? 1, 1, 5)
  const taxPct = clampNumber(input.taxPercent ?? 0, 0, CALC_LIMITS.maxTaxPercent)
  const feePct = clampNumber(input.platformFeePercent ?? 0, 0, CALC_LIMITS.maxPlatformFeePercent)
  const combinedFeeRate = Math.min(0.85, (taxPct + feePct) / 100)
  const minOrder = clampNumber(input.minOrderPrice ?? 0, 0, CALC_LIMITS.maxMinOrderPrice)
  const roundingStep = clampNumber(input.priceRounding ?? 0, 0, 1000)

  const pricingMode = input.pricingMode ?? "markup"
  let priceBeforeDiscount = 0

  if (pricingMode === "manual_price") {
    priceBeforeDiscount = clampNumber(input.manualSellPrice ?? 0, 0, CALC_LIMITS.maxManualPrice)
  } else {
    const baseTotalSell =
      pricingMode === "target_profit"
        ? totalCost + clampNumber(input.targetProfit ?? 0, 0, CALC_LIMITS.maxTargetProfit)
        : (unitCost + unitCost * (clampNumber(input.markupPercent, 0, CALC_LIMITS.maxMarkupPercent) / 100)) *
          qty *
          urgency

    const priceWithFees = combinedFeeRate > 0 ? baseTotalSell / (1 - combinedFeeRate) : baseTotalSell
    const afterMinOrder = priceWithFees > 0 && minOrder > 0 ? Math.max(priceWithFees, minOrder) : priceWithFees
    priceBeforeDiscount =
      roundingStep > 0 && afterMinOrder > 0
        ? Math.ceil(afterMinOrder / roundingStep) * roundingStep
        : afterMinOrder
  }

  const discountMode = input.discountMode ?? "none"
  const rawDiscountVal = clampNumber(input.discountValue ?? 0, 0, CALC_LIMITS.maxManualPrice)
  let discountAmount = 0
  if (discountMode === "percent") {
    discountAmount = priceBeforeDiscount * (clampNumber(rawDiscountVal, 0, 100) / 100)
  } else if (discountMode === "fixed") {
    discountAmount = Math.min(priceBeforeDiscount, rawDiscountVal)
  }

  const totalSellPrice = Math.max(0, priceBeforeDiscount - discountAmount)
  const taxAndFeeCost = totalSellPrice * combinedFeeRate
  const totalProfit = totalSellPrice - totalCost - taxAndFeeCost
  const unitSellPrice = totalSellPrice / qty
  const unitProfit = totalProfit / qty
  const marginPercent = totalSellPrice > 0 ? (totalProfit / totalSellPrice) * 100 : 0
  const effectiveMarkupPercent = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0

  return {
    totalHours,
    totalWeightGrams: totalWeightGrams * qty,
    pendingMaterialCost,
    purgeCost,
    totalMaterialCost: totalMaterialCost * qty,
    energyCost: energyCost * qty,
    depreciationPerHour,
    depreciationCost: depreciationCost * qty,
    laborCost: laborCost * qty,
    hardwareCost: hardwareCost * qty,
    subtotalCost: subtotalCost * qty,
    wasteCost: wasteCost * qty,
    taxAndFeeCost,
    discountAmount,
    priceBeforeDiscount,
    effectiveMarkupPercent,
    unitCost,
    unitProfit,
    unitSellPrice,
    totalCost,
    totalProfit,
    totalSellPrice,
    marginPercent
  }
}
