import type {
  Filament,
  HistoryItem,
  LanguageCode,
  MaterialEntry,
  OrderStatus,
  Printer,
  PrintType,
  WorkshopSettings
} from "../types/calculator.ts"

export const MAX_SLICER_FILE_BYTES = 150 * 1024 * 1024
export const MAX_LOGO_FILE_BYTES = 2 * 1024 * 1024
export const MAX_BACKUP_FILE_BYTES = 5 * 1024 * 1024

export const ALLOWED_LOGO_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp"
])

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}

export const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] ?? char)

const SAFE_RASTER_DATA_URL_RE = /^data:image\/(?:png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i

export const sanitizeImageDataUrl = (url?: string): string => {
  if (!url) return ""
  const normalized = url.trim().replace(/\s+/g, "")
  if (!SAFE_RASTER_DATA_URL_RE.test(normalized)) return ""
  return normalized
}

const SAFE_HEX_COLOR_RE = /^#[0-9a-fA-F]{3,8}$/

export const sanitizeCssColor = (color?: string, fallback = "#0e8a63"): string => {
  if (!color) return fallback
  const trimmed = color.trim()
  if (!SAFE_HEX_COLOR_RE.test(trimmed)) return fallback
  return trimmed
}

const VALID_LANGUAGES = new Set<LanguageCode>(["ru", "be", "en", "pl", "de", "es", "zh", "fr", "pt", "it"])
const VALID_STATUSES = new Set<OrderStatus>(["quote", "printing", "ready", "paid"])

const clampSafeNumber = (val: unknown, min: number, max: number, fallback: number): number => {
  if (typeof val !== "number" || !Number.isFinite(val)) return fallback
  return Math.min(max, Math.max(min, val))
}

const safeText = (val: unknown, maxLen: number, fallback = ""): string => {
  if (typeof val !== "string") return fallback
  return val.slice(0, maxLen)
}

const safePrintType = (val: unknown): PrintType => (val === "SLA" ? "SLA" : "FDM")

export interface SanitizedWorkspaceBackup {
  settings?: WorkshopSettings
  filaments?: Filament[]
  printers?: Printer[]
  history?: HistoryItem[]
}

export const sanitizeImportedWorkspace = (
  raw: unknown,
  fallbackSettings: WorkshopSettings
): SanitizedWorkspaceBackup | null => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null
  const record = raw as Record<string, unknown>
  const out: SanitizedWorkspaceBackup = {}

  if (record.settings && typeof record.settings === "object" && !Array.isArray(record.settings)) {
    const s = record.settings as Record<string, unknown>
    const lang = typeof s.language === "string" && VALID_LANGUAGES.has(s.language as LanguageCode)
      ? (s.language as LanguageCode)
      : fallbackSettings.language

    out.settings = {
      language: lang,
      currencySymbol: safeText(s.currencySymbol, 8, fallbackSettings.currencySymbol) || fallbackSettings.currencySymbol,
      isDarkTheme: typeof s.isDarkTheme === "boolean" ? s.isDarkTheme : fallbackSettings.isDarkTheme,
      electricityRate: clampSafeNumber(s.electricityRate, 0, 10_000, fallbackSettings.electricityRate),
      laborRate: clampSafeNumber(s.laborRate, 0, 1_000_000, fallbackSettings.laborRate),
      defaultWastePercent: clampSafeNumber(s.defaultWastePercent, 0, 500, fallbackSettings.defaultWastePercent),
      defaultMarkupPercent: clampSafeNumber(s.defaultMarkupPercent, 0, 10_000, fallbackSettings.defaultMarkupPercent),
      defaultTaxPercent: clampSafeNumber(s.defaultTaxPercent, 0, 60, fallbackSettings.defaultTaxPercent ?? 0),
      defaultPlatformFeePercent: clampSafeNumber(
        s.defaultPlatformFeePercent,
        0,
        70,
        fallbackSettings.defaultPlatformFeePercent ?? 0
      ),
      minOrderPrice: clampSafeNumber(s.minOrderPrice, 0, 1_000_000, fallbackSettings.minOrderPrice ?? 0),
      priceRounding: clampSafeNumber(s.priceRounding, 0, 10_000, fallbackSettings.priceRounding ?? 0),
      workshopName: safeText(s.workshopName, 60, ""),
      workshopContacts: safeText(s.workshopContacts, 100, ""),
      workshopLogoDataUrl: typeof s.workshopLogoDataUrl === "string" ? sanitizeImageDataUrl(s.workshopLogoDataUrl) : "",
      showWatermark: typeof s.showWatermark === "boolean" ? s.showWatermark : true
    }
  }

  if (Array.isArray(record.filaments)) {
    out.filaments = record.filaments
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object" && !Array.isArray(item)))
      .slice(0, 300)
      .map((f, idx) => {
        const spoolG = clampSafeNumber(f.spoolWeightGrams, 1, 100_000, 1000)
        return {
          id: safeText(f.id, 80, `imported-fil-${idx}`) || `imported-fil-${idx}`,
          name: safeText(f.name, 80, "Filament") || "Filament",
          brand: typeof f.brand === "string" ? safeText(f.brand, 60) : undefined,
          materialType: safeText(f.materialType, 40, "PLA") || "PLA",
          cost: clampSafeNumber(f.cost, 0, 1_000_000, 0),
          type: safePrintType(f.type),
          color: sanitizeCssColor(typeof f.color === "string" ? f.color : undefined, "#1F2937"),
          spoolWeightGrams: spoolG,
          remainingGrams: clampSafeNumber(f.remainingGrams, 0, 100_000, spoolG)
        }
      })
  }

  if (Array.isArray(record.printers)) {
    out.printers = record.printers
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object" && !Array.isArray(item)))
      .slice(0, 100)
      .map((p, idx) => ({
        id: safeText(p.id, 80, `imported-prn-${idx}`) || `imported-prn-${idx}`,
        name: safeText(p.name, 80, "Printer") || "Printer",
        power: clampSafeNumber(p.power, 0, 50_000, 150),
        cost: clampSafeNumber(p.cost, 0, 10_000_000, 0),
        lifespan: clampSafeNumber(p.lifespan, 1, 100_000, 3000),
        type: safePrintType(p.type)
      }))
  }

  if (Array.isArray(record.history)) {
    out.history = record.history
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object" && !Array.isArray(item)))
      .slice(0, 1000)
      .map((h, idx) => {
        const rawCart = Array.isArray(h.cart) ? h.cart : []
        const safeCart: MaterialEntry[] = rawCart
          .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === "object"))
          .slice(0, 30)
          .map((m, mIdx) => ({
            id: safeText(m.id, 80, `mat-${mIdx}`) || `mat-${mIdx}`,
            filamentId: typeof m.filamentId === "string" ? safeText(m.filamentId, 80) : undefined,
            info: safeText(m.info, 120, "Material"),
            weight: clampSafeNumber(m.weight, 0, 100_000, 0),
            cost: clampSafeNumber(m.cost, 0, 10_000_000, 0),
            color: sanitizeCssColor(typeof m.color === "string" ? m.color : undefined, "#10B981"),
            type: m.type === "SLA" || m.type === "FDM" ? m.type : undefined
          }))

        const status = typeof h.status === "string" && VALID_STATUSES.has(h.status as OrderStatus)
          ? (h.status as OrderStatus)
          : "quote"
        const preview = typeof h.previewDataUrl === "string" ? sanitizeImageDataUrl(h.previewDataUrl) : ""

        return {
          id: safeText(h.id, 80, `imported-ord-${idx}`) || `imported-ord-${idx}`,
          name: safeText(h.name, 120, "Order") || "Order",
          clientName: safeText(h.clientName, 100, ""),
          status,
          quantity: Math.round(clampSafeNumber(h.quantity, 1, 100_000, 1)),
          cart: safeCart,
          totalWeight: clampSafeNumber(h.totalWeight, 0, 1_000_000, 0),
          hours: clampSafeNumber(h.hours, 0, 100_000, 0),
          totalMatCost: clampSafeNumber(h.totalMatCost, 0, 100_000_000, 0),
          electricityCost: clampSafeNumber(h.electricityCost, 0, 100_000_000, 0),
          depreciationCost: clampSafeNumber(h.depreciationCost, 0, 100_000_000, 0),
          laborCost: clampSafeNumber(h.laborCost, 0, 100_000_000, 0),
          hardwareCost: clampSafeNumber(h.hardwareCost, 0, 100_000_000, 0),
          wasteCost: clampSafeNumber(h.wasteCost, 0, 100_000_000, 0),
          wastePercent: clampSafeNumber(h.wastePercent, 0, 500, 5),
          totalCost: clampSafeNumber(h.totalCost, 0, 100_000_000, 0),
          markup: clampSafeNumber(h.markup, -100, 10_000, 100),
          profit: clampSafeNumber(h.profit, -100_000_000, 100_000_000, 0),
          sellPrice: clampSafeNumber(h.sellPrice, 0, 100_000_000, 0),
          date: clampSafeNumber(h.date, 0, 9_999_999_999_999, Date.now()),
          type: safePrintType(h.type),
          previewDataUrl: preview || undefined,
          spoolDeducted: typeof h.spoolDeducted === "boolean" ? h.spoolDeducted : undefined
        }
      })
  }

  if (!out.settings && !out.filaments && !out.printers && !out.history) return null
  return out
}
