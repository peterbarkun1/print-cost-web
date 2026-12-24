import assert from "node:assert/strict"
import test from "node:test"
import { buildContactHref, decodeClientQuote, encodeClientQuote } from "./quoteShare.ts"
import { createDemoGearStlBuffer } from "./demoStl.ts"
import { parseStlBuffer } from "./slicerParser.ts"

test("encodeClientQuote and decodeClientQuote round-trip public fields safely", () => {
  const encoded = encodeClientQuote({
    v: 1,
    lang: "ru",
    cur: "₽",
    shop: "Peter 3D Lab",
    contact: "@my_3d_print_calc_bot",
    proj: "Кронштейн камеры",
    client: "Алексей",
    type: "FDM",
    qty: 2,
    hours: 4.5,
    weight: 120,
    mats: [{ name: "PETG Black", color: "#22C58B", weight: 120 }],
    total: 2490,
    unit: 1245,
    beforeDisc: 2700,
    disc: 210,
    urgent: 1.25,
    date: "24 дек 2026"
  })

  const decoded = decodeClientQuote(encoded)
  assert.ok(decoded)
  assert.equal(decoded.lang, "ru")
  assert.equal(decoded.shop, "Peter 3D Lab")
  assert.equal(decoded.proj, "Кронштейн камеры")
  assert.equal(decoded.total, 2490)
  assert.equal(decoded.disc, 210)
  assert.equal(decoded.mats.length, 1)
  assert.equal(decoded.mats[0].color, "#22C58B")
})

test("decodeClientQuote rejects tampered or invalid payloads", () => {
  assert.equal(decodeClientQuote("not-valid-base64!!!"), null)
  assert.equal(decodeClientQuote("e30"), null)
})

test("buildContactHref resolves Telegram handles, emails, URLs, and blocks javascript:", () => {
  assert.equal(buildContactHref("@my_3d_print_calc_bot"), "https://t.me/my_3d_print_calc_bot")
  assert.equal(buildContactHref("test@example.com"), "mailto:test@example.com")
  assert.equal(buildContactHref("https://3dcostprofit.com"), "https://3dcostprofit.com")
  assert.equal(buildContactHref("javascript:alert(1)"), null)
})

test("createDemoGearStlBuffer produces a valid binary STL parsed by parseStlBuffer", () => {
  const buf = createDemoGearStlBuffer()
  const parsed = parseStlBuffer(buf, "demo-gear.stl", 20, "FDM")
  assert.equal(parsed.format, "stl")
  assert.ok(parsed.volumeCm3 && parsed.volumeCm3 > 10)
  assert.ok(parsed.weightGrams && parsed.weightGrams > 5)
  assert.ok(parsed.stlMesh && parsed.stlMesh.triangleCount > 100)
})
