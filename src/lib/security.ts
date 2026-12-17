export const MAX_SLICER_FILE_BYTES = 50 * 1024 * 1024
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
