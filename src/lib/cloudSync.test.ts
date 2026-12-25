import test from "node:test"
import assert from "node:assert/strict"
import {
  isRemoteNewerThan,
  mergeByLastWrite,
  mergeSettingsByLastWrite
} from "./cloudSyncMerge.ts"
import type { Filament, WorkshopSettings } from "../types/calculator.ts"

const makeFilament = (overrides: Partial<Filament> & { id: string }): Filament => ({
  name: "PLA Black",
  materialType: "PLA",
  cost: 55,
  type: "FDM",
  color: "#1F2937",
  spoolWeightGrams: 1000,
  remainingGrams: 1000,
  ...overrides
})

const makeSettings = (overrides: Partial<WorkshopSettings> = {}): WorkshopSettings => ({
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
  showWatermark: true,
  ...overrides
})

test("mergeByLastWrite keeps newer Web edit when cloud (phone) has older price", () => {
  const local = [makeFilament({ id: "fil-1", cost: 75, updatedAt: 2000 })]
  const cloud = [makeFilament({ id: "fil-1", cost: 55, updatedAt: 1000 })]

  const merged = mergeByLastWrite(local, cloud, { ignoreLocalStarters: true })
  assert.equal(merged.length, 1)
  assert.equal(merged[0].cost, 75)
})

test("mergeByLastWrite keeps newer phone edit when Web has older price", () => {
  const local = [makeFilament({ id: "fil-1", cost: 55, updatedAt: 1000 })]
  const cloud = [makeFilament({ id: "fil-1", cost: 82, updatedAt: 3000 })]

  const merged = mergeByLastWrite(local, cloud, { ignoreLocalStarters: true })
  assert.equal(merged.length, 1)
  assert.equal(merged[0].cost, 82)
})

test("mergeByLastWrite combines independent edits to different spools and ignores local starter presets", () => {
  const local = [
    makeFilament({ id: "starter-pla-black", cost: 55, updatedAt: 5000 }),
    makeFilament({ id: "fil-web", cost: 70, updatedAt: 4000 }),
    makeFilament({ id: "fil-shared", cost: 68, updatedAt: 4500 })
  ]
  const cloud = [
    makeFilament({ id: "fil-phone", cost: 90, updatedAt: 4200 }),
    makeFilament({ id: "fil-shared", cost: 60, updatedAt: 3000 })
  ]

  const merged = mergeByLastWrite(local, cloud, { ignoreLocalStarters: true })
  assert.equal(merged.some((f) => f.id === "starter-pla-black"), false)
  assert.equal(merged.find((f) => f.id === "fil-web")?.cost, 70)
  assert.equal(merged.find((f) => f.id === "fil-phone")?.cost, 90)
  assert.equal(merged.find((f) => f.id === "fil-shared")?.cost, 68)
})

test("mergeSettingsByLastWrite picks whichever device updated settings more recently", () => {
  const webSettings = makeSettings({ currencySymbol: "₽", electricityRate: 7.5, updatedAt: 5000 })
  const phoneSettings = makeSettings({ currencySymbol: "Br", electricityRate: 0.25, updatedAt: 2000 })

  const merged = mergeSettingsByLastWrite(webSettings, phoneSettings, false)
  assert.equal(merged.currencySymbol, "₽")
  assert.equal(merged.electricityRate, 7.5)

  const mergedPhoneNewer = mergeSettingsByLastWrite(
    makeSettings({ currencySymbol: "Br", updatedAt: 1000 }),
    makeSettings({ currencySymbol: "€", updatedAt: 6000 }),
    false
  )
  assert.equal(mergedPhoneNewer.currencySymbol, "€")
})

test("isRemoteNewerThan detects newer ISO timestamps reliably", () => {
  assert.equal(
    isRemoteNewerThan("2026-12-25T08:00:05.000Z", "2026-12-25T08:00:00.000Z"),
    true
  )
  assert.equal(
    isRemoteNewerThan("2026-12-25T08:00:00.000Z", "2026-12-25T08:00:00.000Z"),
    false
  )
  assert.equal(
    isRemoteNewerThan("2026-12-25T07:59:59.000Z", "2026-12-25T08:00:00.000Z"),
    false
  )
})
