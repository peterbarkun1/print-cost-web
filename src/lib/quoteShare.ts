import type { LanguageCode, PrintType } from "../types/calculator"

const sanitizeHexColor = (value: string): string => {
  const trimmed = value.trim()
  if (/^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(trimmed)) return trimmed
  return "#22C58B"
}

export interface SharedQuoteMaterial {
  name: string
  color: string
  weight: number
}

// Public client-safe quote snapshot.
// Never includes internal costPrice, markupPercent, or profit figures.
export interface SharedClientQuote {
  v: 1
  lang: LanguageCode
  cur: string
  shop?: string
  contact?: string
  proj?: string
  client?: string
  type: PrintType
  qty: number
  hours: number
  weight: number
  mats: SharedQuoteMaterial[]
  total: number
  unit?: number
  beforeDisc?: number
  disc?: number
  urgent?: number
  date: string
}

const VALID_LANGS: ReadonlySet<LanguageCode> = new Set(["ru", "be", "en", "pl", "de", "es", "zh"])
const MAX_ENCODED_LEN = 3200

const clampText = (val: unknown, maxLen: number): string | undefined => {
  if (typeof val !== "string") return undefined
  const trimmed = val.trim().slice(0, maxLen)
  return trimmed.length > 0 ? trimmed : undefined
}

const clampPositive = (val: unknown, max: number): number => {
  const num = typeof val === "number" ? val : Number(val)
  if (!Number.isFinite(num) || num < 0) return 0
  return Math.min(num, max)
}

const toBase64Url = (bytes: Uint8Array): string => {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes).toString("base64url")
  }
  let binary = ""
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

const fromBase64Url = (encoded: string): Uint8Array | null => {
  if (!encoded || encoded.length > MAX_ENCODED_LEN) return null
  if (!/^[A-Za-z0-9_-]+$/.test(encoded)) return null
  try {
    if (typeof Buffer !== "undefined") {
      return new Uint8Array(Buffer.from(encoded, "base64url"))
    }
    const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/")
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4)
    const binary = atob(padded)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }
    return bytes
  } catch {
    return null
  }
}

export const encodeClientQuote = (quote: SharedClientQuote): string => {
  const compact: Record<string, unknown> = {
    v: 1,
    lang: quote.lang,
    cur: quote.cur.slice(0, 6),
    type: quote.type,
    qty: Math.max(1, Math.round(quote.qty)),
    hours: Number(quote.hours.toFixed(2)),
    weight: Number(quote.weight.toFixed(1)),
    mats: quote.mats.slice(0, 8).map((m) => ({
      name: m.name.slice(0, 50),
      color: sanitizeHexColor(m.color),
      weight: Number(m.weight.toFixed(1))
    })),
    total: Number(quote.total.toFixed(2)),
    date: quote.date.slice(0, 32)
  }

  if (quote.shop) compact.shop = quote.shop.slice(0, 60)
  if (quote.contact) compact.contact = quote.contact.slice(0, 90)
  if (quote.proj) compact.proj = quote.proj.slice(0, 80)
  if (quote.client) compact.client = quote.client.slice(0, 60)
  if (quote.unit !== undefined && quote.qty > 1) compact.unit = Number(quote.unit.toFixed(2))
  if (quote.beforeDisc !== undefined && quote.disc && quote.disc > 0) {
    compact.beforeDisc = Number(quote.beforeDisc.toFixed(2))
    compact.disc = Number(quote.disc.toFixed(2))
  }
  if (quote.urgent !== undefined && quote.urgent > 1) compact.urgent = quote.urgent

  const bytes = new TextEncoder().encode(JSON.stringify(compact))
  return toBase64Url(bytes)
}

export const decodeClientQuote = (encoded: string): SharedClientQuote | null => {
  const bytes = fromBase64Url(encoded)
  if (!bytes) return null

  let parsed: unknown
  try {
    parsed = JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return null
  }

  if (!parsed || typeof parsed !== "object") return null
  const raw = parsed as Record<string, unknown>
  if (raw.v !== 1) return null

  const lang = typeof raw.lang === "string" && VALID_LANGS.has(raw.lang as LanguageCode)
    ? (raw.lang as LanguageCode)
    : "en"
  const cur = clampText(raw.cur, 6) ?? "$"
  const type: PrintType = raw.type === "SLA" ? "SLA" : "FDM"
  const qty = Math.max(1, Math.min(100000, Math.round(clampPositive(raw.qty, 100000) || 1)))
  const hours = clampPositive(raw.hours, 100000)
  const weight = clampPositive(raw.weight, 10000000)
  const total = clampPositive(raw.total, 100000000)
  const date = clampText(raw.date, 32) ?? ""

  const rawMats = Array.isArray(raw.mats) ? raw.mats.slice(0, 8) : []
  const mats: SharedQuoteMaterial[] = rawMats
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((m) => ({
      name: clampText(m.name, 50) ?? "Filament",
      color: sanitizeHexColor(typeof m.color === "string" ? m.color : "#22C58B"),
      weight: clampPositive(m.weight, 10000000)
    }))

  const disc = clampPositive(raw.disc, 100000000)
  const beforeDisc = clampPositive(raw.beforeDisc, 100000000)
  const unit = clampPositive(raw.unit, 100000000)
  const urgent = clampPositive(raw.urgent, 10)

  return {
    v: 1,
    lang,
    cur,
    shop: clampText(raw.shop, 60),
    contact: clampText(raw.contact, 90),
    proj: clampText(raw.proj, 80),
    client: clampText(raw.client, 60),
    type,
    qty,
    hours,
    weight,
    mats,
    total,
    unit: unit > 0 ? unit : undefined,
    beforeDisc: disc > 0 && beforeDisc > 0 ? beforeDisc : undefined,
    disc: disc > 0 ? disc : undefined,
    urgent: urgent > 1 ? urgent : undefined,
    date
  }
}

export const buildContactHref = (contact: string): string | null => {
  const trimmed = contact.trim()
  if (!trimmed) return null
  if (/^@[a-zA-Z0-9_]{3,32}$/.test(trimmed)) {
    return `https://t.me/${trimmed.slice(1)}`
  }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return `mailto:${trimmed}`
  }
  if (/^https?:\/\/[^\s]+$/i.test(trimmed)) {
    return trimmed
  }
  if (/^\+?[0-9\s\-()]{7,20}$/.test(trimmed)) {
    return `tel:${trimmed.replace(/[\s()-]/g, "")}`
  }
  return null
}
