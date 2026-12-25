export type PrintType = "FDM" | "SLA"

export type LanguageCode = "ru" | "be" | "en" | "pl" | "de" | "es" | "zh" | "fr" | "pt" | "it"

export type OrderStatus = "quote" | "printing" | "ready" | "paid"

export type PricingMode = "markup" | "manual_price" | "target_profit"

export type DiscountMode = "none" | "percent" | "fixed"

export type UserPlanCode = "free" | "founder_lifetime" | "maker_pro" | "shop_pro"

export interface UserEntitlement {
  plan: UserPlanCode
  founderNumber: number | null
  status: string
}

export interface FounderSpotsStatus {
  total: number
  claimed: number
  remaining: number
}

export interface Filament {
  id: string
  name: string
  brand?: string
  materialType: string
  cost: number
  type: PrintType
  color: string
  spoolWeightGrams: number
  remainingGrams: number
  updatedAt?: number
}

export interface Printer {
  id: string
  name: string
  power: number
  cost: number
  lifespan: number
  type: PrintType
  updatedAt?: number
}

export interface MaterialEntry {
  id: string
  filamentId?: string
  info: string
  weight: number
  cost: number
  color: string
  type?: PrintType
}

export interface PrinterPreset {
  name: string
  power: number
  costUsd: number
  lifespan: number
  type: PrintType
}

export interface WorkshopSettings {
  language: LanguageCode
  currencySymbol: string
  isDarkTheme: boolean
  electricityRate: number
  laborRate: number
  defaultWastePercent: number
  defaultMarkupPercent: number
  defaultTaxPercent?: number
  defaultPlatformFeePercent?: number
  minOrderPrice?: number
  priceRounding?: number
  workshopName: string
  workshopContacts: string
  workshopLogoDataUrl: string
  showWatermark: boolean
  updatedAt?: number
}

export interface CalculationInput {
  cart: MaterialEntry[]
  pendingWeightGrams: number
  pendingCostPerKg: number
  purgeWeightGrams: number
  purgeCostPerKg: number
  hours: number
  minutes: number
  watts: number
  kwhRate: number
  printerCost: number
  printerLifespan: number
  laborRate: number
  laborMinutes: number
  hardwareCost: number
  wastePercent: number
  markupPercent: number
  pricingMode?: PricingMode
  manualSellPrice?: number
  targetProfit?: number
  discountMode?: DiscountMode
  discountValue?: number
  quantity: number
  taxPercent?: number
  platformFeePercent?: number
  urgencyMultiplier?: number
  minOrderPrice?: number
  priceRounding?: number
}

export interface CalculationResult {
  totalHours: number
  totalWeightGrams: number
  pendingMaterialCost: number
  purgeCost: number
  totalMaterialCost: number
  energyCost: number
  depreciationPerHour: number
  depreciationCost: number
  laborCost: number
  hardwareCost: number
  subtotalCost: number
  wasteCost: number
  taxAndFeeCost: number
  discountAmount: number
  priceBeforeDiscount: number
  effectiveMarkupPercent: number
  unitCost: number
  unitProfit: number
  unitSellPrice: number
  totalCost: number
  totalProfit: number
  totalSellPrice: number
  marginPercent: number
}

export interface OrderCalcSnapshot {
  selectedFilamentId?: string
  customCostPerKg?: string
  weightInput?: string
  hoursInput?: string
  minutesInput?: string
  selectedPrinterId?: string
  customWatts?: string
  customPrinterCost?: string
  customLifespan?: string
  parallelPrinters?: number
  purgeWeight?: string
  laborMinutes?: string
  hardwareCost?: string
  taxPercent?: string
  platformFeePercent?: string
  urgencyMultiplier?: number
  markupInput?: string
  pricingMode?: PricingMode
  manualPrice?: string
  targetProfit?: string
  discountMode?: DiscountMode
  discountValue?: string
}

export interface HistoryItem {
  id: string
  name: string
  clientName: string
  status: OrderStatus
  quantity: number
  cart: MaterialEntry[]
  totalWeight: number
  hours: number
  totalMatCost: number
  electricityCost: number
  depreciationCost: number
  laborCost: number
  hardwareCost: number
  wasteCost: number
  wastePercent: number
  totalCost: number
  markup: number
  profit: number
  sellPrice: number
  date: number
  type: PrintType
  previewDataUrl?: string
  spoolDeducted?: boolean
  calcSnapshot?: OrderCalcSnapshot
  updatedAt?: number
}

export interface StlMeshData {
  positions: Float32Array
  normals: Float32Array
  triangleCount: number
}

export interface SlicerParseResult {
  fileName: string
  format: "gcode" | "3mf" | "stl"
  slicerName?: string
  weightGrams?: number
  purgeGrams?: number
  hours?: number
  minutes?: number
  materialType?: string
  previewDataUrl?: string
  stlMesh?: StlMeshData
  volumeCm3?: number
  dimensionsMm?: { x: number; y: number; z: number }
  isEstimated?: boolean
}
