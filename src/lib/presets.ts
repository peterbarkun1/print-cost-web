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
  { symbol: "zł", label: "PLN (zł)" },
  { symbol: "¥", label: "CNY (¥)" },
  { symbol: "₸", label: "KZT (₸)" },
  { symbol: "₴", label: "UAH (₴)" }
]

export const createStarterFilaments = (): Filament[] => [
  {
    id: "starter-pla-black",
    name: "Matte Black",
    materialType: "PLA",
    cost: 55,
    type: "FDM",
    color: "#1F2937",
    spoolWeightGrams: 1000,
    remainingGrams: 850
  },
  {
    id: "starter-pla-white",
    name: "Pure White",
    materialType: "PLA",
    cost: 55,
    type: "FDM",
    color: "#FFFFFF",
    spoolWeightGrams: 1000,
    remainingGrams: 1000
  },
  {
    id: "starter-petg-emerald",
    name: "Emerald Green",
    materialType: "PETG",
    cost: 65,
    type: "FDM",
    color: "#10B981",
    spoolWeightGrams: 1000,
    remainingGrams: 620
  },
  {
    id: "starter-sla-grey",
    name: "Standard Grey",
    materialType: "Resin",
    cost: 95,
    type: "SLA",
    color: "#94A3B8",
    spoolWeightGrams: 1000,
    remainingGrams: 750
  }
]

export const createStarterPrinters = (): Printer[] => [
  {
    id: "starter-bambu-a1",
    name: "Bambu Lab A1",
    power: 150,
    cost: 1400,
    lifespan: 3000,
    type: "FDM"
  },
  {
    id: "starter-elegoo-mars-5",
    name: "Elegoo Mars 5",
    power: 72,
    cost: 950,
    lifespan: 2000,
    type: "SLA"
  }
]

export const DEFAULT_SETTINGS: WorkshopSettings = {
  language: "ru",
  currencySymbol: "Br",
  isDarkTheme: true,
  electricityRate: 0.25,
  laborRate: 20,
  defaultWastePercent: 5,
  defaultMarkupPercent: 100,
  workshopName: "",
  workshopContacts: "",
  workshopLogoDataUrl: "",
  showWatermark: true
}
