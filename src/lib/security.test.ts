import assert from "node:assert/strict"
import test from "node:test"
import type { WorkshopSettings } from "../types/calculator.ts"
import {
  escapeHtml,
  sanitizeCssColor,
  sanitizeImageDataUrl,
  sanitizeImportedWorkspace
} from "./security.ts"

const BASE_SETTINGS: WorkshopSettings = {
  language: "en",
  currencySymbol: "$",
  isDarkTheme: true,
  electricityRate: 0.15,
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

test("escapeHtml neutralizes script tags and attribute breakouts", () => {
  const payload = `<img src=x onerror="alert('xss')">&<script>alert(1)</script>`
  const escaped = escapeHtml(payload)
  assert.equal(
    escaped,
    "&lt;img src=x onerror=&quot;alert(&#39;xss&#39;)&quot;&gt;&amp;&lt;script&gt;alert(1)&lt;/script&gt;"
  )
})

test("sanitizeImageDataUrl allows only raster base64 data URLs and blocks SVG/JS", () => {
  const validPng = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB"
  assert.equal(sanitizeImageDataUrl(validPng), validPng)

  const svgPayload = "data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+PC9zdmc+"
  assert.equal(sanitizeImageDataUrl(svgPayload), "")

  const jsPayload = "javascript:alert(1)"
  assert.equal(sanitizeImageDataUrl(jsPayload), "")

  const externalUrl = "https://evil.example/track.png"
  assert.equal(sanitizeImageDataUrl(externalUrl), "")
})

test("sanitizeCssColor allows valid hex colors and rejects CSS injection", () => {
  assert.equal(sanitizeCssColor("#22C58B"), "#22C58B")
  assert.equal(sanitizeCssColor("#fff"), "#fff")
  assert.equal(sanitizeCssColor("red; background-image: url(javascript:alert(1))"), "#0e8a63")
})

test("sanitizeImportedWorkspace strips XSS/SVG payloads and clamps malformed backup fields", () => {
  assert.equal(sanitizeImportedWorkspace(null, BASE_SETTINGS), null)
  assert.equal(sanitizeImportedWorkspace(["not-an-object"], BASE_SETTINGS), null)

  const sanitized = sanitizeImportedWorkspace(
    {
      settings: {
        language: "evil-lang",
        currencySymbol: "$",
        electricityRate: -50,
        laborRate: 999999999,
        workshopName: "Safe Studio",
        workshopLogoDataUrl: "data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+PC9zdmc+"
      },
      filaments: [
        {
          id: "fil-1",
          name: "PLA Black",
          materialType: "PLA",
          cost: 22,
          type: "FDM",
          color: "red; background:url(javascript:1)",
          spoolWeightGrams: 1000,
          remainingGrams: 800
        }
      ],
      history: [
        {
          id: "ord-1",
          name: "Bracket",
          clientName: "Alice",
          status: "paid",
          quantity: 2,
          cart: [],
          previewDataUrl: "https://tracker.evil.example/pixel.png"
        }
      ]
    },
    BASE_SETTINGS
  )

  assert.ok(sanitized?.settings)
  assert.equal(sanitized.settings.language, "en")
  assert.equal(sanitized.settings.electricityRate, 0)
  assert.equal(sanitized.settings.laborRate, 1_000_000)
  assert.equal(sanitized.settings.workshopLogoDataUrl, "")
  assert.equal(sanitized.filaments?.[0]?.color, "#1F2937")
  assert.equal(sanitized.history?.[0]?.previewDataUrl, undefined)
})
