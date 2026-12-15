import type { CalculationInput, CalculationResult } from "../types/calculator"

export const parseNumberInput = (input: string): number => {
  if (!input) return 0
  const normalized = input.replace(",", ".").trim()
  const parsed = Number.parseFloat(normalized)
  if (Number.isNaN(parsed) || !Number.isFinite(parsed)) return 0
  return Math.max(0, parsed)
}

export const formatCompactNumber = (value: number): string => {
  if (!Number.isFinite(value)) return "0"
  if (Math.abs(value - Math.round(value)) < 0.0001) {
    return String(Math.round(value))
  }
  return value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "")
}

export const formatMoney = (value: number, currencySymbol: string): string => {
  const safeValue = Number.isFinite(value) ? value : 0
  return `${safeValue.toFixed(2)} ${currencySymbol}`
}

export const formatDuration = (hours: number, hoursShort: string, minutesShort: string): string => {
  if (hours <= 0 || !Number.isFinite(hours)) return `0 ${minutesShort}`
  const totalMinutes = Math.round(hours * 60)
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  if (h > 0 && m > 0) return `${h}${hoursShort} ${m}${minutesShort}`
  if (h > 0) return `${h}${hoursShort}`
  return `${m}${minutesShort}`
}

export const calculatePrintCost = (input: CalculationInput): CalculationResult => {
  const qty = Math.max(1, Math.floor(input.quantity || 1))
  const totalHours = Math.max(0, input.hours) + Math.max(0, input.minutes) / 60

  const cartWeight = input.cart.reduce((acc, item) => acc + Math.max(0, item.weight), 0)
  const cartCost = input.cart.reduce((acc, item) => acc + Math.max(0, item.cost), 0)

  const pendingWeight = Math.max(0, input.pendingWeightGrams)
  const purgeWeight = Math.max(0, input.purgeWeightGrams)

  const pendingMaterialCost = (pendingWeight / 1000) * Math.max(0, input.pendingCostPerKg)
  const purgeCost = (purgeWeight / 1000) * Math.max(0, input.purgeCostPerKg)

  const totalWeightGrams = cartWeight + pendingWeight + purgeWeight
  const totalMaterialCost = cartCost + pendingMaterialCost + purgeCost

  const energyCost = (Math.max(0, input.watts) / 1000) * totalHours * Math.max(0, input.kwhRate)
  const depreciationPerHour = input.printerLifespan > 0 ? Math.max(0, input.printerCost) / input.printerLifespan : 0
  const depreciationCost = depreciationPerHour * totalHours
  const laborCost = Math.max(0, input.laborRate) * (Math.max(0, input.laborMinutes) / 60)
  const hardwareCost = Math.max(0, input.hardwareCost)

  const subtotalCost = totalMaterialCost + energyCost + depreciationCost + laborCost + hardwareCost
  const wasteCost = subtotalCost * (Math.max(0, input.wastePercent) / 100)
  const unitCost = subtotalCost + wasteCost
  const unitProfit = unitCost * (Math.max(0, input.markupPercent) / 100)
  const unitSellPrice = unitCost + unitProfit

  const totalCost = unitCost * qty
  const totalProfit = unitProfit * qty
  const totalSellPrice = unitSellPrice * qty
  const marginPercent = totalSellPrice > 0 ? (totalProfit / totalSellPrice) * 100 : 0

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
    unitCost,
    unitProfit,
    unitSellPrice,
    totalCost,
    totalProfit,
    totalSellPrice,
    marginPercent
  }
}
