import assert from "node:assert/strict"
import test from "node:test"
import { escapeHtml, sanitizeCssColor, sanitizeImageDataUrl } from "./security.ts"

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
