import type { CalculationResult, MaterialEntry, PrintType, WorkshopSettings } from "../types/calculator"
import type { AppStrings } from "./i18n"
import { formatCompactNumber, formatDuration, formatMoney } from "./calculations"
import { escapeHtml, sanitizeCssColor, sanitizeImageDataUrl } from "./security"

interface QuoteExportParams {
  str: AppStrings
  settings: WorkshopSettings
  projectName: string
  clientName: string
  quantity: number
  type: PrintType
  cart: MaterialEntry[]
  calc: CalculationResult
  wastePercent: number
  markupPercent: number
  previewDataUrl?: string
}

export const buildShortReceipt = (params: QuoteExportParams): string => {
  const { str, settings, projectName, clientName, quantity, type, cart, calc } = params
  const lines: string[] = [
    `🧾 ${settings.workshopName ? `${settings.workshopName} — ` : ""}${str.receiptHeader}`,
    "━━━━━━━━━━━━━━━"
  ]

  if (projectName.trim()) lines.push(`📦 ${str.receiptProject}: ${projectName.trim()}`)
  if (clientName.trim()) lines.push(`👤 ${str.receiptClient}: ${clientName.trim()}`)
  lines.push(`🔧 ${type}${quantity > 1 ? ` · ${str.receiptQuantity}: ${quantity}` : ""}`)
  lines.push(`⚖️ ${str.totalWeightLabel}: ${formatCompactNumber(calc.totalWeightGrams)} ${str.gramsShort}`)
  lines.push(`⏱ ${str.printTime}: ${formatDuration(calc.totalHours * quantity, str.hoursShort, str.minutesShort)}`)

  if (cart.length > 0) {
    lines.push("")
    lines.push(`${str.materialGroup}:`)
    cart.forEach((item) => {
      lines.push(`▫️ ${item.info} (${formatCompactNumber(item.weight * quantity)}${str.gramsShort})`)
    })
  }

  lines.push("━━━━━━━━━━━━━━━")
  if (calc.discountAmount > 0) {
    lines.push(`🏷️ ${str.discountLabel}: −${formatMoney(calc.discountAmount, settings.currencySymbol)}`)
  }
  lines.push(`💰 ${str.receiptToPay}: ${formatMoney(calc.totalSellPrice, settings.currencySymbol)}`)
  if (quantity > 1) {
    lines.push(`   (${formatMoney(calc.unitSellPrice, settings.currencySymbol)} ${str.perUnitLabel})`)
  }
  if (settings.workshopContacts.trim()) {
    lines.push("")
    lines.push(settings.workshopContacts.trim())
  }
  if (settings.showWatermark) {
    lines.push(`— ${str.quoteGeneratedFooter}`)
  }

  return lines.join("\n")
}

export const buildFullReceipt = (params: QuoteExportParams): string => {
  const { str, settings, projectName, clientName, quantity, type, cart, calc, wastePercent, markupPercent } = params
  const currency = settings.currencySymbol
  const lines: string[] = [
    `🧾 ${str.receiptHeader}`,
    "━━━━━━━━━━━━━━━"
  ]

  if (projectName.trim()) lines.push(`📦 ${str.receiptProject}: ${projectName.trim()}`)
  if (clientName.trim()) lines.push(`👤 ${str.receiptClient}: ${clientName.trim()}`)
  lines.push(`🔧 ${type}${quantity > 1 ? ` × ${quantity}` : ""}`)
  lines.push("")
  lines.push(`${str.materialGroup}:`)

  cart.forEach((item) => {
    lines.push(
      `▫️ ${item.info} (${formatCompactNumber(item.weight * quantity)}${str.gramsShort}): ${formatMoney(item.cost * quantity, currency)}`
    )
  })

  if (calc.purgeCost > 0) {
    lines.push(`▫️ ${str.purgeCostLabel}: ${formatMoney(calc.purgeCost * quantity, currency)}`)
  }
  lines.push(
    `▫️ ${str.electricity} (${formatDuration(calc.totalHours * quantity, str.hoursShort, str.minutesShort)}): ${formatMoney(calc.energyCost, currency)}`
  )
  lines.push(`▫️ ${str.depreciation}: ${formatMoney(calc.depreciationCost, currency)}`)
  if (calc.laborCost > 0) lines.push(`▫️ ${str.laborCostLabel}: ${formatMoney(calc.laborCost, currency)}`)
  if (calc.hardwareCost > 0) lines.push(`▫️ ${str.hardwareCostLabel}: ${formatMoney(calc.hardwareCost, currency)}`)
  lines.push(`▫️ ${str.wasteCostLabel} (${formatCompactNumber(wastePercent)}%): ${formatMoney(calc.wasteCost, currency)}`)
  lines.push("")
  lines.push(`${str.costPrice}: ${formatMoney(calc.totalCost, currency)}`)
  lines.push("━━━━━━━━━━━━━━━")
  if (calc.discountAmount > 0) {
    lines.push(`🏷️ ${str.discountLabel}: −${formatMoney(calc.discountAmount, currency)}`)
  }
  const profitSign = calc.totalProfit >= 0 ? "+" : ""
  const markupSign = markupPercent >= 0 ? "+" : ""
  lines.push(`${str.profit} (${markupSign}${formatCompactNumber(markupPercent)}%): ${profitSign}${formatMoney(calc.totalProfit, currency)}`)
  lines.push("")
  lines.push(`💰 ${str.sellPrice}: ${formatMoney(calc.totalSellPrice, currency)}`)

  return lines.join("\n")
}

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

const drawRoundedRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) => {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

const renderQuoteCanvas = async (params: QuoteExportParams): Promise<HTMLCanvasElement | null> => {
  const { str, settings, projectName, clientName, quantity, type, cart, calc, previewDataUrl } = params
  const isDark = settings.isDarkTheme
  const width = 1080
  const materialRows = cart.slice(0, 6)
  const extraPreviewHeight = previewDataUrl ? 220 : 0
  const height = 880 + materialRows.length * 72 + extraPreviewHeight

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) return null

  const bgTop = isDark ? "#0D1114" : "#F3F6F5"
  const bgBottom = isDark ? "#151B20" : "#E7EEEC"
  const cardColor = isDark ? "#181E27" : "#FFFFFF"
  const innerBoxColor = isDark ? "#212A32" : "#F1F5F4"
  const textPrimary = isDark ? "#F2F6F5" : "#101B18"
  const textSecondary = isDark ? "#93A3AE" : "#5D6F6A"
  const accentBrand = isDark ? "#22C58B" : "#0E8A63"
  const dividerColor = isDark ? "#242E36" : "#DFE8E5"

  const bgGrad = ctx.createLinearGradient(0, 0, 0, height)
  bgGrad.addColorStop(0, bgTop)
  bgGrad.addColorStop(1, bgBottom)
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, width, height)

  const cardMargin = 56
  const innerLeft = cardMargin + 56
  const innerRight = width - cardMargin - 56

  ctx.save()
  ctx.shadowColor = isDark ? "rgba(0,0,0,0.45)" : "rgba(16,27,24,0.12)"
  ctx.shadowBlur = 32
  ctx.shadowOffsetY = 12
  drawRoundedRect(ctx, cardMargin, cardMargin, width - cardMargin * 2, height - cardMargin * 2, 44)
  ctx.fillStyle = cardColor
  ctx.fill()
  ctx.restore()

  // Accent strip
  drawRoundedRect(ctx, innerLeft, cardMargin + 48, 96, 10, 5)
  ctx.fillStyle = accentBrand
  ctx.fill()

  // FDM/SLA Badge
  const badgeText = `${type} 3D${quantity > 1 ? ` ×${quantity}` : ""}`
  const badgeW = quantity > 1 ? 210 : 164
  drawRoundedRect(ctx, innerRight - badgeW, cardMargin + 42, badgeW, 56, 28)
  ctx.fillStyle = isDark ? "rgba(34,197,139,0.15)" : "rgba(14,138,99,0.12)"
  ctx.fill()
  ctx.fillStyle = accentBrand
  ctx.font = "700 26px system-ui, -apple-system, sans-serif"
  ctx.textAlign = "center"
  ctx.fillText(badgeText, innerRight - badgeW / 2, cardMargin + 79)

  // Workshop logo if uploaded
  let titleOffsetX = innerLeft
  const safeCanvasLogo = sanitizeImageDataUrl(settings.workshopLogoDataUrl)
  if (safeCanvasLogo) {
    try {
      const logoImg = await loadImage(safeCanvasLogo)
      ctx.save()
      drawRoundedRect(ctx, innerLeft, cardMargin + 86, 84, 84, 18)
      ctx.clip()
      ctx.drawImage(logoImg, innerLeft, cardMargin + 86, 84, 84)
      ctx.restore()
      titleOffsetX = innerLeft + 108
    } catch {
      // Ignore broken logo image
    }
  }

  ctx.textAlign = "left"
  ctx.fillStyle = textSecondary
  ctx.font = "700 24px system-ui, -apple-system, sans-serif"
  const subtitleHeader = (settings.workshopName || str.shareCardTitle).toUpperCase()
  ctx.fillText(subtitleHeader, titleOffsetX, cardMargin + 118)

  const titleText = projectName.trim() || str.receiptHeader
  const clippedTitle = titleText.length > 28 ? `${titleText.slice(0, 27)}…` : titleText
  ctx.fillStyle = textPrimary
  ctx.font = "800 46px system-ui, -apple-system, sans-serif"
  ctx.fillText(clippedTitle, titleOffsetX, cardMargin + 178)

  const dateLocale =
    settings.language === "zh" ? "zh-CN" : settings.language === "en" ? "en-US" : "ru-RU"
  const dateStr = new Date().toLocaleDateString(dateLocale, {
    day: "2-digit",
    month: "short",
    year: "numeric"
  })
  const metaLine = clientName.trim() ? `${dateStr}  ·  ${clientName.trim()}` : dateStr
  ctx.fillStyle = textSecondary
  ctx.font = "500 26px system-ui, -apple-system, sans-serif"
  ctx.fillText(metaLine, titleOffsetX, cardMargin + 224)

  let currentY = cardMargin + 272

  // Optional 3MF model preview banner
  const safeCanvasPreview = sanitizeImageDataUrl(previewDataUrl)
  if (safeCanvasPreview) {
    try {
      const previewImg = await loadImage(safeCanvasPreview)
      drawRoundedRect(ctx, innerLeft, currentY, innerRight - innerLeft, 190, 28)
      ctx.fillStyle = innerBoxColor
      ctx.fill()
      const aspect = previewImg.width / previewImg.height
      const drawH = 166
      const drawW = Math.min(innerRight - innerLeft - 40, drawH * aspect)
      ctx.drawImage(previewImg, innerLeft + (innerRight - innerLeft - drawW) / 2, currentY + 12, drawW, drawH)
      currentY += 214
    } catch {
      // Skip preview if unreadable
    }
  }

  // Metric pills: Weight & Time
  const pillGap = 24
  const halfWidth = (innerRight - innerLeft - pillGap) / 2

  drawRoundedRect(ctx, innerLeft, currentY, halfWidth, 128, 26)
  ctx.fillStyle = innerBoxColor
  ctx.fill()

  drawRoundedRect(ctx, innerLeft + halfWidth + pillGap, currentY, halfWidth, 128, 26)
  ctx.fillStyle = innerBoxColor
  ctx.fill()

  ctx.fillStyle = textSecondary
  ctx.font = "500 24px system-ui, -apple-system, sans-serif"
  ctx.fillText(str.totalWeightLabel, innerLeft + 30, currentY + 46)
  ctx.fillText(str.printTime, innerLeft + halfWidth + pillGap + 30, currentY + 46)

  ctx.fillStyle = textPrimary
  ctx.font = "800 38px system-ui, -apple-system, sans-serif"
  ctx.fillText(`${formatCompactNumber(calc.totalWeightGrams)} ${str.gramsShort}`, innerLeft + 30, currentY + 98)
  ctx.fillText(
    formatDuration(calc.totalHours * quantity, str.hoursShort, str.minutesShort),
    innerLeft + halfWidth + pillGap + 30,
    currentY + 98
  )

  currentY += 180

  // Materials list
  if (materialRows.length > 0) {
    ctx.fillStyle = textSecondary
    ctx.font = "700 22px system-ui, -apple-system, sans-serif"
    ctx.fillText(str.addedMaterialsLabel.toUpperCase(), innerLeft, currentY)
    currentY += 46

    materialRows.forEach((mat) => {
      ctx.beginPath()
      ctx.arc(innerLeft + 14, currentY - 10, 12, 0, Math.PI * 2)
      ctx.fillStyle = mat.color || accentBrand
      ctx.fill()
      if (mat.color.toUpperCase() === "#FFFFFF") {
        ctx.strokeStyle = dividerColor
        ctx.lineWidth = 2
        ctx.stroke()
      }

      ctx.fillStyle = textPrimary
      ctx.font = "500 30px system-ui, -apple-system, sans-serif"
      ctx.textAlign = "left"
      const label = mat.info.length > 30 ? `${mat.info.slice(0, 29)}…` : mat.info
      ctx.fillText(label, innerLeft + 44, currentY)

      ctx.fillStyle = textSecondary
      ctx.font = "700 28px system-ui, -apple-system, sans-serif"
      ctx.textAlign = "right"
      ctx.fillText(`${formatCompactNumber(mat.weight * quantity)} ${str.gramsShort}`, innerRight, currentY)
      currentY += 68
    })
  }

  // Divider + Total Price Hero Box
  const heroTop = height - cardMargin - 252
  ctx.strokeStyle = dividerColor
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(innerLeft, heroTop - 28)
  ctx.lineTo(innerRight, heroTop - 28)
  ctx.stroke()

  const heroGrad = ctx.createLinearGradient(innerLeft, heroTop, innerRight, heroTop + 156)
  heroGrad.addColorStop(0, isDark ? "#10B981" : "#0E8A63")
  heroGrad.addColorStop(1, isDark ? "#047857" : "#065F46")
  drawRoundedRect(ctx, innerLeft, heroTop, innerRight - innerLeft, 156, 30)
  ctx.fillStyle = heroGrad
  ctx.fill()

  ctx.textAlign = "left"
  ctx.fillStyle = "rgba(255,255,255,0.85)"
  ctx.font = "700 24px system-ui, -apple-system, sans-serif"
  ctx.fillText(str.receiptToPay.toUpperCase(), innerLeft + 38, heroTop + 52)

  ctx.fillStyle = "#FFFFFF"
  ctx.font = "800 58px system-ui, -apple-system, sans-serif"
  ctx.fillText(formatMoney(calc.totalSellPrice, settings.currencySymbol), innerLeft + 38, heroTop + 122)

  if (calc.discountAmount > 0) {
    ctx.textAlign = "right"
    ctx.fillStyle = "#FDE68A"
    ctx.font = "700 24px system-ui, -apple-system, sans-serif"
    ctx.fillText(
      `${str.discountLabel}: −${formatMoney(calc.discountAmount, settings.currencySymbol)}`,
      innerRight - 36,
      heroTop + 52
    )
  }

  if (quantity > 1) {
    ctx.textAlign = "right"
    ctx.fillStyle = "rgba(255,255,255,0.9)"
    ctx.font = "600 26px system-ui, -apple-system, sans-serif"
    ctx.fillText(
      `${formatMoney(calc.unitSellPrice, settings.currencySymbol)} ${str.perUnitLabel}`,
      innerRight - 36,
      heroTop + 116
    )
  }

  // Footer
  ctx.textAlign = "center"
  ctx.fillStyle = textSecondary
  ctx.font = "500 22px system-ui, -apple-system, sans-serif"
  const footerText = [
    settings.workshopContacts.trim(),
    settings.showWatermark ? str.quoteGeneratedFooter : ""
  ]
    .filter(Boolean)
    .join("  ·  ")
  if (footerText) {
    ctx.fillText(footerText, width / 2, height - cardMargin - 34)
  }

  return canvas
}

export const exportQuotePng = async (params: QuoteExportParams): Promise<void> => {
  const canvas = await renderQuoteCanvas(params)
  if (!canvas) return
  const link = document.createElement("a")
  const safeName = (params.projectName.trim() || "3d-quote").replace(/[^a-zA-Z0-9а-яА-ЯёЁ_-]+/g, "_")
  link.download = `${safeName}.png`
  link.href = canvas.toDataURL("image/png")
  link.click()
}

export const copyQuotePngToClipboard = async (params: QuoteExportParams): Promise<boolean> => {
  const canvas = await renderQuoteCanvas(params)
  if (!canvas) return false

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"))
  if (!blob) return false

  try {
    if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })])
      return true
    }
  } catch {
    // Fallback below if browser restricts clipboard image write
  }

  // Fallback: trigger PNG download so user never hits a dead end
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  const safeName = (params.projectName.trim() || "3d-quote").replace(/[^a-zA-Z0-9а-яА-ЯёЁ_-]+/g, "_")
  link.download = `${safeName}.png`
  link.href = url
  link.click()
  URL.revokeObjectURL(url)
  return false
}

export const exportQuotePdf = (params: QuoteExportParams): void => {
  const { str, settings, projectName, clientName, quantity, type, cart, calc, previewDataUrl } = params
  const printWindow = window.open("", "_blank", "width=900,height=1100")
  if (!printWindow) return

  const dateLocale =
    settings.language === "zh" ? "zh-CN" : settings.language === "en" ? "en-US" : "ru-RU"
  const dateStr = new Date().toLocaleDateString(dateLocale, {
    day: "2-digit",
    month: "long",
    year: "numeric"
  })

  const safeProjectTitle = escapeHtml(projectName || str.receiptHeader)
  const safeWorkshopName = escapeHtml(settings.workshopName || str.shareCardTitle)
  const safeClientName = escapeHtml(clientName)
  const safeContacts = escapeHtml(settings.workshopContacts || "")
  const safeType = escapeHtml(type)
  const safeLang = escapeHtml(settings.language)
  const safeDateStr = escapeHtml(dateStr)

  const rowsHtml = cart
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">
          <span style="display:inline-block;width:10px;height:10px;border-radius:999px;background:${sanitizeCssColor(item.color)};border:1px solid #cbd5e1;margin-right:8px;"></span>
          ${escapeHtml(item.info)}
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;">
          ${escapeHtml(formatCompactNumber(item.weight * quantity))} ${escapeHtml(str.gramsShort)}
        </td>
      </tr>`
    )
    .join("")

  const safeLogoUrl = sanitizeImageDataUrl(settings.workshopLogoDataUrl)
  const logoHtml = safeLogoUrl
    ? `<img src="${safeLogoUrl}" alt="Logo" style="width:56px;height:56px;object-fit:cover;border-radius:12px;" />`
    : ""

  const safePreviewUrl = sanitizeImageDataUrl(previewDataUrl)
  const previewHtml = safePreviewUrl
    ? `<div style="margin:20px 0;text-align:center;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:16px;">
         <img src="${safePreviewUrl}" alt="3D preview" style="max-height:180px;object-fit:contain;" />
       </div>`
    : ""

  const html = `<!DOCTYPE html>
<html lang="${safeLang}">
<head>
  <meta charset="utf-8" />
  <title>${safeProjectTitle}</title>
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;color:#0f172a;margin:0;padding:40px;background:#ffffff;">
  <div style="max-width:760px;margin:0 auto;">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #0e8a63;padding-bottom:20px;">
      <div style="display:flex;gap:14px;align-items:center;">
        ${logoHtml}
        <div>
          <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;color:#0e8a63;text-transform:uppercase;">
            ${safeWorkshopName}
          </div>
          <h1 style="margin:4px 0 0;font-size:26px;">${safeProjectTitle}</h1>
          ${clientName ? `<div style="margin-top:4px;color:#475569;font-size:14px;">${escapeHtml(str.receiptClient)}: ${safeClientName}</div>` : ""}
        </div>
      </div>
      <div style="text-align:right;font-size:13px;color:#475569;">
        <div style="font-weight:700;color:#0f172a;">${safeType} 3D${quantity > 1 ? ` × ${quantity}` : ""}</div>
        <div style="margin-top:4px;">${safeDateStr}</div>
      </div>
    </div>

    ${previewHtml}

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:24px 0;">
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;">
        <div style="font-size:12px;color:#64748b;">${escapeHtml(str.totalWeightLabel)}</div>
        <div style="font-size:22px;font-weight:800;margin-top:4px;">${escapeHtml(formatCompactNumber(calc.totalWeightGrams))} ${escapeHtml(str.gramsShort)}</div>
      </div>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;">
        <div style="font-size:12px;color:#64748b;">${escapeHtml(str.printTime)}</div>
        <div style="font-size:22px;font-weight:800;margin-top:4px;">${escapeHtml(formatDuration(calc.totalHours * quantity, str.hoursShort, str.minutesShort))}</div>
      </div>
    </div>

    ${cart.length > 0 ? `
    <h2 style="font-size:13px;text-transform:uppercase;letter-spacing:0.06em;color:#64748b;margin:24px 0 8px;">${escapeHtml(str.addedMaterialsLabel)}</h2>
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      <tbody>${rowsHtml}</tbody>
    </table>` : ""}

    <div style="margin-top:28px;background:#0e8a63;color:#ffffff;border-radius:16px;padding:24px 28px;display:flex;justify-content:space-between;align-items:center;">
      <div>
        <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;opacity:0.85;">${escapeHtml(str.receiptToPay)}</div>
        <div style="font-size:34px;font-weight:800;margin-top:4px;">${escapeHtml(formatMoney(calc.totalSellPrice, settings.currencySymbol))}</div>
        ${calc.discountAmount > 0 ? `<div style="font-size:13px;font-weight:600;color:#fde68a;margin-top:4px;">${escapeHtml(str.discountLabel)}: −${escapeHtml(formatMoney(calc.discountAmount, settings.currencySymbol))}</div>` : ""}
      </div>
      ${quantity > 1 ? `<div style="font-size:15px;opacity:0.9;">${escapeHtml(formatMoney(calc.unitSellPrice, settings.currencySymbol))} ${escapeHtml(str.perUnitLabel)}</div>` : ""}
    </div>

    <div style="margin-top:32px;padding-top:16px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;font-size:12px;color:#64748b;">
      <div>${safeContacts}</div>
      <div>${settings.showWatermark ? escapeHtml(str.quoteGeneratedFooter) : ""}</div>
    </div>
  </div>
  <script>window.onload = () => { window.print(); }</script>
</body>
</html>`

  printWindow.document.open()
  printWindow.document.write(html)
  printWindow.document.close()
}
