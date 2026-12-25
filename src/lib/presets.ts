import type { Filament, Printer, PrinterPreset, WorkshopSettings } from "../types/calculator"

export const POPULAR_PRINTER_PRESETS: PrinterPreset[] = [
  { name: "Bambu Lab A1", power: 150, costUsd: 399, lifespan: 3000, type: "FDM" },
  { name: "Bambu Lab P1S", power: 250, costUsd: 699, lifespan: 4000, type: "FDM" },
  { name: "Creality Ender-3 V3", power: 220, costUsd: 220, lifespan: 2500, type: "FDM" },
  { name: "Prusa MK4S", power: 180, costUsd: 799, lifespan: 5000, type: "FDM" },
  { name: "Elegoo Mars 5 Ultra", power: 72, costUsd: 270, lifespan: 2000, type: "SLA" },
  { name: "Anycubic Photon Mono", power: 65, costUsd: 250, lifespan: 2000, type: "SLA" }
]

export const FILAMENT_PRESET_COLORS: string[] = [
  "#1F2937",
  "#FFFFFF",
  "#FF6B2C",
  "#EF4444",
  "#F59E0B",
  "#EAB308",
  "#10B981",
  "#22C55E",
  "#06B6D4",
  "#3B82F6",
  "#6366F1",
  "#8B5CF6",
  "#EC4899",
  "#78716C",
  "#94A3B8",
  "#92400E"
]

export const FDM_MATERIAL_TYPES: string[] = [
  "PLA",
  "PLA+",
  "PETG",
  "ABS",
  "ASA",
  "TPU",
  "PA (Nylon)",
  "PC",
  "PLA-CF",
  "PETG-CF",
  "PVA",
  "HIPS"
]

export const SLA_MATERIAL_TYPES: string[] = [
  "Standard Resin",
  "ABS-Like Resin",
  "Tough Resin",
  "Water-Washable",
  "Flexible Resin",
  "8K High-Detail",
  "Castable Resin"
]

export const POPULAR_MATERIAL_BRANDS: string[] = [
  "Bambu Lab",
  "eSUN",
  "SUNLU",
  "Polymaker",
  "Elegoo",
  "Anycubic",
  "Creality",
  "Prusament",
  "Phrozen",
  "Siraya Tech",
  "REC",
  "BestFilament",
  "FDPlast",
  "Harz Labs",
  "Devil Design",
  "Fiberlogy"
]

export const CURRENCY_OPTIONS: { symbol: string; label: string }[] = [
  { symbol: "Br", label: "BYN (Br)" },
  { symbol: "₽", label: "RUB (₽)" },
  { symbol: "$", label: "USD ($)" },
  { symbol: "€", label: "EUR (€)" },
  { symbol: "£", label: "GBP (£)" },
  { symbol: "C$", label: "CAD (C$)" },
  { symbol: "R$", label: "BRL (R$)" },
  { symbol: "₹", label: "INR (₹)" },
  { symbol: "zł", label: "PLN (zł)" },
  { symbol: "¥", label: "CNY (¥)" },
  { symbol: "₸", label: "KZT (₸)" },
  { symbol: "₴", label: "UAH (₴)" }
]

export interface CurrencyPreset {
  fdmPrice: number
  petgPrice: number
  slaPrice: number
  kwhRate: number
  laborRate: number
  fdmPrinterCost: number
  slaPrinterCost: number
}

export const CURRENCY_PRESETS: Record<string, CurrencyPreset> = {
  Br: { fdmPrice: 55, petgPrice: 65, slaPrice: 95, kwhRate: 0.25, laborRate: 20, fdmPrinterCost: 1400, slaPrinterCost: 950 },
  "₽": { fdmPrice: 1600, petgPrice: 1900, slaPrice: 2800, kwhRate: 6, laborRate: 600, fdmPrinterCost: 45000, slaPrinterCost: 30000 },
  $: { fdmPrice: 20, petgPrice: 24, slaPrice: 32, kwhRate: 0.16, laborRate: 20, fdmPrinterCost: 400, slaPrinterCost: 270 },
  "€": { fdmPrice: 20, petgPrice: 24, slaPrice: 30, kwhRate: 0.3, laborRate: 22, fdmPrinterCost: 399, slaPrinterCost: 270 },
  "£": { fdmPrice: 17, petgPrice: 20, slaPrice: 26, kwhRate: 0.28, laborRate: 18, fdmPrinterCost: 339, slaPrinterCost: 230 },
  "C$": { fdmPrice: 26, petgPrice: 32, slaPrice: 44, kwhRate: 0.14, laborRate: 25, fdmPrinterCost: 549, slaPrinterCost: 370 },
  "R$": { fdmPrice: 110, petgPrice: 130, slaPrice: 180, kwhRate: 0.9, laborRate: 60, fdmPrinterCost: 2600, slaPrinterCost: 1800 },
  "₹": { fdmPrice: 1200, petgPrice: 1500, slaPrice: 2400, kwhRate: 8, laborRate: 500, fdmPrinterCost: 35000, slaPrinterCost: 24000 },
  zł: { fdmPrice: 75, petgPrice: 90, slaPrice: 120, kwhRate: 1.1, laborRate: 60, fdmPrinterCost: 1600, slaPrinterCost: 1100 },
  "¥": { fdmPrice: 79, petgPrice: 89, slaPrice: 145, kwhRate: 0.6, laborRate: 50, fdmPrinterCost: 2200, slaPrinterCost: 1500 },
  "₸": { fdmPrice: 9500, petgPrice: 11500, slaPrice: 16000, kwhRate: 30, laborRate: 3000, fdmPrinterCost: 220000, slaPrinterCost: 150000 },
  "₴": { fdmPrice: 750, petgPrice: 900, slaPrice: 1300, kwhRate: 4.3, laborRate: 250, fdmPrinterCost: 18000, slaPrinterCost: 12000 }
}

export const getCurrencyPreset = (symbol: string): CurrencyPreset =>
  CURRENCY_PRESETS[symbol] ?? CURRENCY_PRESETS.Br

export const detectDefaultCurrency = (): string => {
  if (typeof Intl === "undefined") return "Br"
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""
    if (tz === "Europe/Minsk") return "Br"
    if (
      tz === "Europe/Moscow" ||
      tz === "Europe/Kaliningrad" ||
      tz === "Europe/Samara" ||
      tz === "Europe/Volgograd" ||
      tz === "Asia/Yekaterinburg" ||
      tz === "Asia/Omsk" ||
      tz === "Asia/Novosibirsk" ||
      tz === "Asia/Krasnoyarsk" ||
      tz === "Asia/Irkutsk" ||
      tz === "Asia/Vladivostok"
    ) {
      return "₽"
    }
    if (tz === "Europe/London") return "£"
    if (tz === "Europe/Warsaw") return "zł"
    if (tz === "Europe/Kyiv" || tz === "Europe/Kiev") return "₴"
    if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta") return "₹"
    if (tz.startsWith("Asia/Almaty") || tz.startsWith("Asia/Aqtau") || tz.startsWith("Asia/Qyzylorda")) return "₸"
    if (tz === "Asia/Shanghai" || tz === "Asia/Chongqing" || tz === "Asia/Hong_Kong") return "¥"
    if (
      tz === "America/Sao_Paulo" ||
      tz === "America/Fortaleza" ||
      tz === "America/Recife" ||
      tz === "America/Bahia" ||
      tz === "America/Manaus" ||
      tz === "America/Belem" ||
      tz === "America/Cuiaba" ||
      tz === "America/Campo_Grande" ||
      tz === "America/Porto_Velho" ||
      tz === "America/Boa_Vista" ||
      tz === "America/Rio_Branco"
    ) {
      return "R$"
    }
    if (
      tz === "America/Toronto" ||
      tz === "America/Vancouver" ||
      tz === "America/Montreal" ||
      tz === "America/Edmonton" ||
      tz === "America/Winnipeg" ||
      tz === "America/Halifax" ||
      tz === "America/St_Johns" ||
      tz === "America/Regina"
    ) {
      return "C$"
    }
    if (tz.startsWith("America/")) return "$"
    if (tz.startsWith("Europe/")) return "€"
  } catch {
    // Fallback below
  }
  return "Br"
}

export const createStarterFilaments = (currencySymbol = "Br"): Filament[] => {
  const p = getCurrencyPreset(currencySymbol)
  return [
    {
      id: "starter-pla-black",
      name: "Matte Black",
      materialType: "PLA",
      cost: p.fdmPrice,
      type: "FDM",
      color: "#1F2937",
      spoolWeightGrams: 1000,
      remainingGrams: 850
    },
    {
      id: "starter-pla-white",
      name: "Pure White",
      materialType: "PLA",
      cost: p.fdmPrice,
      type: "FDM",
      color: "#FFFFFF",
      spoolWeightGrams: 1000,
      remainingGrams: 1000
    },
    {
      id: "starter-petg-emerald",
      name: "Emerald Green",
      materialType: "PETG",
      cost: p.petgPrice,
      type: "FDM",
      color: "#10B981",
      spoolWeightGrams: 1000,
      remainingGrams: 620
    },
    {
      id: "starter-sla-grey",
      name: "Standard Grey",
      materialType: "Resin",
      cost: p.slaPrice,
      type: "SLA",
      color: "#94A3B8",
      spoolWeightGrams: 1000,
      remainingGrams: 750
    }
  ]
}

export const createStarterPrinters = (currencySymbol = "Br"): Printer[] => {
  const p = getCurrencyPreset(currencySymbol)
  return [
    {
      id: "starter-bambu-a1",
      name: "Bambu Lab A1",
      power: 150,
      cost: p.fdmPrinterCost,
      lifespan: 3000,
      type: "FDM"
    },
    {
      id: "starter-elegoo-mars-5",
      name: "Elegoo Mars 5",
      power: 72,
      cost: p.slaPrinterCost,
      lifespan: 2000,
      type: "SLA"
    }
  ]
}

export const DEFAULT_SETTINGS: WorkshopSettings = {
  language: "ru",
  currencySymbol: "Br",
  isDarkTheme: true,
  electricityRate: 0.25,
  laborRate: 20,
  defaultWastePercent: 5,
  defaultMarkupPercent: 100,
  defaultTaxPercent: 0,
  defaultPlatformFeePercent: 0,
  minOrderPrice: 0,
  priceRounding: 0,
  workshopName: "",
  workshopContacts: "",
  workshopLogoDataUrl: "",
  showWatermark: true
}
