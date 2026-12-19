import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  CALC_LIMITS,
  calculatePrintCost,
  formatCompactNumber,
  formatMoney,
  parseNumberInput,
  sanitizeNumericInput
} from "./calculations.ts"

describe("calculatePrintCost (parity with Android CalculationUnitTest)", () => {
  it("parses dot and comma decimals safely", () => {
    assert.equal(parseNumberInput("15.5"), 15.5)
    assert.equal(parseNumberInput("15,5"), 15.5)
    assert.equal(parseNumberInput("abc"), 0)
    assert.equal(parseNumberInput(""), 0)
  })

  it("formats compact numbers", () => {
    assert.equal(formatCompactNumber(20), "20")
    assert.equal(formatCompactNumber(20.5), "20.5")
  })

  it("matches Android CalculationUnitTest exact numbers", () => {
    const res = calculatePrintCost({
      cart: [],
      pendingWeightGrams: 100,
      pendingCostPerKg: 20,
      purgeWeightGrams: 25,
      purgeCostPerKg: 20,
      hours: 10,
      minutes: 0,
      watts: 300,
      kwhRate: 0.5,
      printerCost: 2000,
      printerLifespan: 2000,
      laborRate: 20,
      laborMinutes: 30,
      hardwareCost: 5,
      wastePercent: 10,
      markupPercent: 100,
      quantity: 1
    })

    assert.ok(Math.abs(res.pendingMaterialCost - 2.0) < 0.001)
    assert.ok(Math.abs(res.purgeCost - 0.5) < 0.001)
    assert.ok(Math.abs(res.totalMaterialCost - 2.5) < 0.001)
    assert.ok(Math.abs(res.totalWeightGrams - 125) < 0.001)
    assert.ok(Math.abs(res.energyCost - 1.5) < 0.001)
    assert.ok(Math.abs(res.depreciationCost - 10.0) < 0.001)
    assert.ok(Math.abs(res.laborCost - 10.0) < 0.001)
    assert.ok(Math.abs(res.hardwareCost - 5.0) < 0.001)
    assert.ok(Math.abs(res.subtotalCost - 29.0) < 0.001)
    assert.ok(Math.abs(res.wasteCost - 2.9) < 0.001)
    assert.ok(Math.abs(res.totalCost - 31.9) < 0.001)
    assert.ok(Math.abs(res.totalProfit - 31.9) < 0.001)
    assert.ok(Math.abs(res.totalSellPrice - 63.8) < 0.001)
  })

  it("scales totals cleanly by batch quantity", () => {
    const res = calculatePrintCost({
      cart: [{ id: "1", info: "PLA Matte Black", weight: 50, cost: 2.75, color: "#1F2937" }],
      pendingWeightGrams: 0,
      pendingCostPerKg: 0,
      purgeWeightGrams: 0,
      purgeCostPerKg: 0,
      hours: 2,
      minutes: 0,
      watts: 150,
      kwhRate: 0.25,
      printerCost: 1000,
      printerLifespan: 2000,
      laborRate: 0,
      laborMinutes: 0,
      hardwareCost: 0,
      wastePercent: 0,
      markupPercent: 100,
      quantity: 4
    })

    assert.equal(res.totalWeightGrams, 200)
    assert.ok(Math.abs(res.totalSellPrice - res.unitSellPrice * 4) < 0.001)
  })

  it("clamps extreme fuzz values and prevents scientific notation overflow", () => {
    assert.equal(parseNumberInput("5e29"), 0)
    assert.equal(sanitizeNumericInput("500000000000000000000000000000", CALC_LIMITS.maxQuantity, false), "100000")
    assert.equal(sanitizeNumericInput("12e30", CALC_LIMITS.maxWeightGrams, true), "1230")

    const res = calculatePrintCost({
      cart: [],
      pendingWeightGrams: 5e43,
      pendingCostPerKg: 1e30,
      purgeWeightGrams: Infinity,
      purgeCostPerKg: NaN,
      hours: 1e34,
      minutes: 999999999,
      watts: 1e20,
      kwhRate: 1e10,
      printerCost: 1e25,
      printerLifespan: 1,
      laborRate: 1e20,
      laborMinutes: 1e20,
      hardwareCost: 1e20,
      wastePercent: 999999,
      markupPercent: 999999,
      quantity: 5e29
    })

    assert.ok(Number.isFinite(res.totalSellPrice))
    assert.ok(!formatMoney(res.totalSellPrice, "Br").includes("e+"))
    assert.ok(!formatCompactNumber(res.totalWeightGrams).includes("e+"))
  })

  it("applies urgency, tax/platform fee gross-up, min order, and ceiling rounding", () => {
    const res = calculatePrintCost({
      cart: [],
      pendingWeightGrams: 100,
      pendingCostPerKg: 1000,
      purgeWeightGrams: 0,
      purgeCostPerKg: 0,
      hours: 1,
      minutes: 0,
      watts: 0,
      kwhRate: 0,
      printerCost: 0,
      printerLifespan: 1000,
      laborRate: 0,
      laborMinutes: 0,
      hardwareCost: 0,
      wastePercent: 0,
      markupPercent: 100,
      quantity: 1,
      urgencyMultiplier: 1.5,
      taxPercent: 6,
      platformFeePercent: 14,
      minOrderPrice: 500,
      priceRounding: 50
    })

    // unitCost = 100, markup 100% -> 200, urgency x1.5 -> 300, gross-up 20% fee -> 375, minOrder 500 -> 500
    assert.equal(res.totalSellPrice, 500)
    assert.equal(res.taxAndFeeCost, 100)
    assert.equal(res.totalProfit, 300)
  })

  it("supports manual_price, target_profit, and percent/fixed discounts", () => {
    const manualRes = calculatePrintCost({
      cart: [],
      pendingWeightGrams: 100,
      pendingCostPerKg: 1000,
      purgeWeightGrams: 0,
      purgeCostPerKg: 0,
      hours: 1,
      minutes: 0,
      watts: 0,
      kwhRate: 0,
      printerCost: 0,
      printerLifespan: 1000,
      laborRate: 0,
      laborMinutes: 0,
      hardwareCost: 0,
      wastePercent: 0,
      markupPercent: 100,
      pricingMode: "manual_price",
      manualSellPrice: 250,
      discountMode: "percent",
      discountValue: 10,
      quantity: 1
    })

    // manualSellPrice 250 - 10% (25) = 225, cost = 100, profit = 125
    assert.equal(manualRes.priceBeforeDiscount, 250)
    assert.equal(manualRes.discountAmount, 25)
    assert.equal(manualRes.totalSellPrice, 225)
    assert.equal(manualRes.totalProfit, 125)
    assert.equal(manualRes.effectiveMarkupPercent, 125)

    const targetRes = calculatePrintCost({
      cart: [],
      pendingWeightGrams: 100,
      pendingCostPerKg: 1000,
      purgeWeightGrams: 0,
      purgeCostPerKg: 0,
      hours: 1,
      minutes: 0,
      watts: 0,
      kwhRate: 0,
      printerCost: 0,
      printerLifespan: 1000,
      laborRate: 0,
      laborMinutes: 0,
      hardwareCost: 0,
      wastePercent: 0,
      markupPercent: 0,
      pricingMode: "target_profit",
      targetProfit: 100,
      taxPercent: 20,
      quantity: 1
    })

    // cost 100 + targetProfit 100 = 200; gross-up 20% tax -> 250 sell price, 50 tax, 100 exact net profit
    assert.equal(targetRes.totalSellPrice, 250)
    assert.equal(targetRes.taxAndFeeCost, 50)
    assert.equal(targetRes.totalProfit, 100)
  })
})
