"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  ArrowDown,
  Award,
  Calculator,
  ChevronDown,
  ExternalLink,
  Gift,
  History,
  Laptop,
  Mail,
  Moon,
  Package,
  Plus,
  Printer as PrinterIcon,
  Settings,
  Share2,
  SlidersHorizontal,
  Smartphone,
  Sun,
  User,
  X
} from "lucide-react"
import type {
  DiscountMode,
  Filament,
  FounderSpotsStatus,
  HistoryItem,
  LanguageCode,
  MaterialEntry,
  OrderStatus,
  PricingMode,
  Printer,
  PrintType,
  SlicerParseResult,
  UserEntitlement,
  WorkshopSettings
} from "@/types/calculator"
import {
  createStarterFilaments,
  createStarterPrinters,
  DEFAULT_SETTINGS,
  detectDefaultCurrency,
  getCurrencyPreset
} from "@/lib/presets"
import { estimateFromStlVolume } from "@/lib/slicerParser"
import {
  CALC_LIMITS,
  calculatePrintCost,
  clampNumber,
  formatCompactNumber,
  formatMoney,
  parseNumberInput,
  sanitizeNumericInput
} from "@/lib/calculations"
import { getStrings } from "@/lib/i18n"
import { getUiExtrasStrings } from "@/lib/uiExtrasI18n"
import { encodeClientQuote } from "@/lib/quoteShare"
import { shareQuoteViaTelegram, triggerTelegramHaptic } from "@/components/TelegramMiniAppBridge"
import { getSeoCalculatorPath } from "@/lib/seoLocales"
import { buildFounderLifetimeBadge, buildFounderPromoBadge } from "@/lib/badges"
import { sanitizeImportedWorkspace } from "@/lib/security"
import { BadgePopover } from "@/components/BadgePopover"
import {
  buildFullReceipt,
  buildShortReceipt,
  copyQuotePngToClipboard,
  exportQuotePdf,
  exportQuotePng
} from "@/lib/quoteExporter"
import { useLocalStorage } from "@/hooks/useLocalStorage"
import { SlicerDropzone } from "@/components/SlicerDropzone"
import { SummarySidebar } from "@/components/SummarySidebar"
import { RollingMoney } from "@/components/RollingMoney"
import { MaterialSwatchIcon } from "@/components/MaterialSwatchIcon"
import { CustomSelect } from "@/components/CustomSelect"
import type { SelectOption } from "@/components/CustomSelect"
import { SeoFaqSection } from "@/components/SeoFaqSection"
import { ChangelogSection } from "@/components/ChangelogSection"
import { UndoToast } from "@/components/UndoToast"
import type { ToastPayload } from "@/components/UndoToast"
import { trackEvent } from "@/lib/analytics"
import { FilamentsView } from "@/components/FilamentsView"
import { PrintersView } from "@/components/PrintersView"
import { HistoryView } from "@/components/HistoryView"
import { SettingsModal } from "@/components/SettingsModal"
import { AuthModal } from "@/components/AuthModal"
import type { CloudSyncState } from "@/components/AuthModal"
import { getSupabaseClient } from "@/lib/supabaseClient"
import {
  deleteCloudAccount,
  fetchFounderSpotsStatus,
  isRemoteNewerThan,
  mergeByLastWrite,
  mergeSettingsByLastWrite,
  pullCloudWorkspace,
  pullUserEntitlement,
  pushCloudWorkspace
} from "@/lib/cloudSync"

const URL_LANG_SET = new Set<LanguageCode>(["ru", "be", "en", "pl", "de", "es", "zh", "fr", "pt", "it"])
const URL_CURRENCY_MAP: Record<string, string> = {
  USD: "$",
  "$": "$",
  EUR: "€",
  "€": "€",
  GBP: "£",
  "£": "£",
  CAD: "C$",
  "C$": "C$",
  BRL: "R$",
  "R$": "R$",
  INR: "₹",
  "₹": "₹",
  PLN: "zł",
  "zł": "zł",
  RUB: "₽",
  "₽": "₽",
  BYN: "Br",
  Br: "Br",
  KZT: "₸",
  "₸": "₸",
  UAH: "₴",
  "₴": "₴",
  CNY: "¥",
  "¥": "¥"
}

type ActiveTab = "calculator" | "materials" | "printers" | "history"

const DRAFT_STORAGE_KEY = "pcc_draft_v1"

const MARKUP_PRESETS = [50, 100, 150, 200, 300]
const TAX_PRESETS = [0, 6, 10, 20]
const DISCOUNT_PERCENT_PRESETS = [5, 10, 15, 20]

const HomePage = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>("calculator")
  const [showSettings, setShowSettings] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const [toast, setToast] = useState<ToastPayload | null>(null)

  const [settings, setSettings, isSettingsHydrated] = useLocalStorage<WorkshopSettings>("pcc_settings_v1", DEFAULT_SETTINGS)
  const [filaments, setFilaments, isFilamentsHydrated] = useLocalStorage<Filament[]>("pcc_filaments_v1", createStarterFilaments())
  const [printers, setPrinters, isPrintersHydrated] = useLocalStorage<Printer[]>("pcc_printers_v1", createStarterPrinters())
  const [history, setHistory, isHistoryHydrated] = useLocalStorage<HistoryItem[]>("pcc_history_v1", [])

  // Cross-platform Cloud Sync state
  const [cloudUserId, setCloudUserId] = useState<string | null>(null)
  const [cloudUserEmail, setCloudUserEmail] = useState<string | null>(null)
  const [cloudSyncState, setCloudSyncState] = useState<CloudSyncState>("local")
  const [userEntitlement, setUserEntitlement] = useState<UserEntitlement | null>(null)
  const [founderSpots, setFounderSpots] = useState<FounderSpotsStatus | null>(null)
  const hasPulledInitialCloud = useRef(false)
  const isApplyingRemoteRef = useRef(false)
  const lastRemoteUpdatedAtRef = useRef<string | null>(null)

  // Calculator state
  const [printType, setPrintType] = useState<PrintType>("FDM")
  const [parsedFile, setParsedFile] = useState<SlicerParseResult | null>(null)
  const [projectName, setProjectName] = useState("")
  const [clientName, setClientName] = useState("")
  const [quantityInput, setQuantityInput] = useState("1")
  const [parallelPrintersInput, setParallelPrintersInput] = useState("1")

  const [selectedFilamentId, setSelectedFilamentId] = useState<string>("custom")
  const [customCostPerKg, setCustomCostPerKg] = useState("55")
  const [weightInput, setWeightInput] = useState("")
  const [cart, setCart] = useState<MaterialEntry[]>([])

  const [hoursInput, setHoursInput] = useState("")
  const [minutesInput, setMinutesInput] = useState("")
  const [selectedPrinterId, setSelectedPrinterId] = useState<string>("custom")
  const [customWatts, setCustomWatts] = useState("150")
  const [customPrinterCost, setCustomPrinterCost] = useState("1400")
  const [customLifespan, setCustomLifespan] = useState("3000")

  // Progressive disclosure add-ons
  const [showOrderDetails, setShowOrderDetails] = useState(false)
  const [showExtrasSection, setShowExtrasSection] = useState(false)
  const [showAms, setShowAms] = useState(false)
  const [showLabor, setShowLabor] = useState(false)
  const [showHardware, setShowHardware] = useState(false)
  const [showWaste, setShowWaste] = useState(true)
  const [showFees, setShowFees] = useState(false)
  const [showUrgency, setShowUrgency] = useState(false)

  const [purgeWeightInput, setPurgeWeightInput] = useState("")
  const [laborMinutesInput, setLaborMinutesInput] = useState("")
  const [hardwareCostInput, setHardwareCostInput] = useState("")
  const [wastePercentInput, setWastePercentInput] = useState(String(DEFAULT_SETTINGS.defaultWastePercent))
  const [taxPercentInput, setTaxPercentInput] = useState("")
  const [platformFeeInput, setPlatformFeeInput] = useState("")
  const [urgencyMultiplier, setUrgencyMultiplier] = useState(1)
  const [markupInput, setMarkupInput] = useState(String(DEFAULT_SETTINGS.defaultMarkupPercent))
  const [pricingMode, setPricingMode] = useState<PricingMode>("markup")
  const [manualPriceInput, setManualPriceInput] = useState("")
  const [targetProfitInput, setTargetProfitInput] = useState("")
  const [discountMode, setDiscountMode] = useState<DiscountMode>("none")
  const [discountInput, setDiscountInput] = useState("")

  const str = useMemo(() => getStrings(settings.language), [settings.language])
  const extrasStr = useMemo(() => getUiExtrasStrings(settings.language), [settings.language])
  const activeExtrasCount = [showAms, showLabor, showHardware, showWaste, showFees, showUrgency].filter(Boolean).length

  // Auto-detect currency, realistic starter prices, restore last draft, and apply SEO deep-link presets
  const hasCheckedLocaleDefaults = useRef(false)
  const hasLoadedDraftRef = useRef(false)
  useEffect(() => {
    if (!isSettingsHydrated || hasCheckedLocaleDefaults.current) return
    hasCheckedLocaleDefaults.current = true

    const params = new URLSearchParams(window.location.search)
    const rawType = params.get("type")?.toUpperCase()
    const urlType: PrintType | null = rawType === "SLA" ? "SLA" : rawType === "FDM" ? "FDM" : null
    const rawLang = params.get("lang")?.toLowerCase() as LanguageCode | undefined
    const urlLang = rawLang && URL_LANG_SET.has(rawLang) ? rawLang : null
    const rawCurrency = params.get("currency")
    const urlCurrency = rawCurrency ? (URL_CURRENCY_MAP[rawCurrency] ?? URL_CURRENCY_MAP[rawCurrency.toUpperCase()] ?? null) : null

    const effectiveType = urlType ?? printType
    if (urlType) {
      setPrintType(urlType)
    }

    const hasSavedSettings = window.localStorage.getItem("pcc_settings_v1") !== null
    let activeCurrency = settings.currencySymbol

    if (!hasSavedSettings) {
      const targetCurrency = urlCurrency ?? detectDefaultCurrency()
      const targetLang = urlLang ?? DEFAULT_SETTINGS.language
      activeCurrency = targetCurrency
      const preset = getCurrencyPreset(targetCurrency)
      if (targetCurrency !== DEFAULT_SETTINGS.currencySymbol || targetLang !== DEFAULT_SETTINGS.language) {
        setSettings({
          ...DEFAULT_SETTINGS,
          language: targetLang,
          currencySymbol: targetCurrency,
          electricityRate: preset.kwhRate,
          laborRate: preset.laborRate
        })
        setFilaments(createStarterFilaments(targetCurrency))
        setPrinters(createStarterPrinters(targetCurrency))
      }
      setCustomCostPerKg(String(effectiveType === "SLA" ? preset.slaPrice : preset.fdmPrice))
      setCustomPrinterCost(String(effectiveType === "SLA" ? preset.slaPrinterCost : preset.fdmPrinterCost))
    } else if (!cloudUserId && (urlLang || urlCurrency)) {
      const targetCurrency = urlCurrency ?? settings.currencySymbol
      const targetLang = urlLang ?? settings.language
      activeCurrency = targetCurrency
      const newPreset = getCurrencyPreset(targetCurrency)
      if (targetCurrency !== settings.currencySymbol) {
        const oldPreset = getCurrencyPreset(settings.currencySymbol)
        setSettings({
          ...settings,
          language: targetLang,
          currencySymbol: targetCurrency,
          electricityRate:
            settings.electricityRate === oldPreset.kwhRate ? newPreset.kwhRate : settings.electricityRate,
          laborRate: settings.laborRate === oldPreset.laborRate ? newPreset.laborRate : settings.laborRate
        })
        setFilaments((prev) =>
          prev.map((f) => {
            if (f.id === "starter-pla-black" || f.id === "starter-pla-white") return { ...f, cost: newPreset.fdmPrice }
            if (f.id === "starter-petg-emerald") return { ...f, cost: newPreset.petgPrice }
            if (f.id === "starter-sla-grey") return { ...f, cost: newPreset.slaPrice }
            return f
          })
        )
        setPrinters((prev) =>
          prev.map((p) => {
            if (p.id === "starter-bambu-a1") return { ...p, cost: newPreset.fdmPrinterCost }
            if (p.id === "starter-elegoo-mars-5") return { ...p, cost: newPreset.slaPrinterCost }
            return p
          })
        )
      } else if (targetLang !== settings.language) {
        setSettings({ ...settings, language: targetLang })
      }
      setCustomCostPerKg(String(effectiveType === "SLA" ? newPreset.slaPrice : newPreset.fdmPrice))
      setCustomPrinterCost(String(effectiveType === "SLA" ? newPreset.slaPrinterCost : newPreset.fdmPrinterCost))
    } else {
      const p = getCurrencyPreset(activeCurrency)
      setCustomCostPerKg(String(effectiveType === "SLA" ? p.slaPrice : p.fdmPrice))
      setCustomPrinterCost(String(effectiveType === "SLA" ? p.slaPrinterCost : p.fdmPrinterCost))
    }

    const wattsParam = Number.parseFloat(params.get("watts") ?? "")
    const printerCostParam = Number.parseFloat(params.get("printerCost") ?? "")
    const lifespanParam = Number.parseFloat(params.get("lifespan") ?? "")
    const feeParam = Number.parseFloat(params.get("fee") ?? "")
    const weightParam = Number.parseFloat(params.get("weight") ?? "")
    const hoursParam = Number.parseFloat(params.get("hours") ?? "")
    const minutesParam = Number.parseFloat(params.get("minutes") ?? "")
    const markupParam = Number.parseFloat(params.get("markup") ?? "")
    const hasSeoDeepLink =
      Boolean(urlType) ||
      (Number.isFinite(wattsParam) && wattsParam > 0) ||
      (Number.isFinite(printerCostParam) && printerCostParam >= 0) ||
      (Number.isFinite(lifespanParam) && lifespanParam > 0) ||
      (Number.isFinite(feeParam) && feeParam > 0) ||
      (Number.isFinite(weightParam) && weightParam > 0) ||
      (Number.isFinite(hoursParam) && hoursParam >= 0) ||
      (Number.isFinite(minutesParam) && minutesParam >= 0) ||
      params.get("ams") === "1"

    // Restore last calculator draft if no SEO deep-link preset overrides it
    if (!hasSeoDeepLink) {
      try {
        const rawDraft = window.localStorage.getItem(DRAFT_STORAGE_KEY)
        if (rawDraft) {
          const d = JSON.parse(rawDraft) as Record<string, unknown>
          if (d && typeof d === "object") {
            if (d.printType === "FDM" || d.printType === "SLA") setPrintType(d.printType)
            if (typeof d.projectName === "string") setProjectName(d.projectName)
            if (typeof d.clientName === "string") setClientName(d.clientName)
            if (typeof d.quantityInput === "string") setQuantityInput(d.quantityInput)
            if (typeof d.parallelPrintersInput === "string") setParallelPrintersInput(d.parallelPrintersInput)
            if (typeof d.selectedFilamentId === "string") setSelectedFilamentId(d.selectedFilamentId)
            if (typeof d.customCostPerKg === "string" && d.customCostPerKg) setCustomCostPerKg(d.customCostPerKg)
            if (typeof d.weightInput === "string") setWeightInput(d.weightInput)
            if (Array.isArray(d.cart)) setCart(d.cart as MaterialEntry[])
            if (typeof d.hoursInput === "string") setHoursInput(d.hoursInput)
            if (typeof d.minutesInput === "string") setMinutesInput(d.minutesInput)
            if (typeof d.selectedPrinterId === "string") setSelectedPrinterId(d.selectedPrinterId)
            if (typeof d.customWatts === "string" && d.customWatts) setCustomWatts(d.customWatts)
            if (typeof d.customPrinterCost === "string" && d.customPrinterCost) setCustomPrinterCost(d.customPrinterCost)
            if (typeof d.customLifespan === "string" && d.customLifespan) setCustomLifespan(d.customLifespan)
            if (typeof d.showAms === "boolean") setShowAms(d.showAms)
            if (typeof d.showLabor === "boolean") setShowLabor(d.showLabor)
            if (typeof d.showHardware === "boolean") setShowHardware(d.showHardware)
            if (typeof d.showWaste === "boolean") setShowWaste(d.showWaste)
            if (typeof d.showFees === "boolean") setShowFees(d.showFees)
            if (typeof d.showUrgency === "boolean") setShowUrgency(d.showUrgency)
            if (typeof d.purgeWeightInput === "string") setPurgeWeightInput(d.purgeWeightInput)
            if (typeof d.laborMinutesInput === "string") setLaborMinutesInput(d.laborMinutesInput)
            if (typeof d.hardwareCostInput === "string") setHardwareCostInput(d.hardwareCostInput)
            if (typeof d.wastePercentInput === "string") setWastePercentInput(d.wastePercentInput)
            if (typeof d.taxPercentInput === "string") setTaxPercentInput(d.taxPercentInput)
            if (typeof d.platformFeeInput === "string") setPlatformFeeInput(d.platformFeeInput)
            if (typeof d.urgencyMultiplier === "number" && Number.isFinite(d.urgencyMultiplier)) {
              setUrgencyMultiplier(d.urgencyMultiplier)
            }
            if (typeof d.markupInput === "string" && d.markupInput !== "") setMarkupInput(d.markupInput)
            if (d.pricingMode === "markup" || d.pricingMode === "manual_price" || d.pricingMode === "target_profit") {
              setPricingMode(d.pricingMode)
            }
            if (typeof d.manualPriceInput === "string") setManualPriceInput(d.manualPriceInput)
            if (typeof d.targetProfitInput === "string") setTargetProfitInput(d.targetProfitInput)
            if (d.discountMode === "none" || d.discountMode === "percent" || d.discountMode === "fixed") {
              setDiscountMode(d.discountMode)
            }
            if (typeof d.discountInput === "string") setDiscountInput(d.discountInput)

            const hasDetails =
              Boolean(typeof d.projectName === "string" && d.projectName.trim()) ||
              Boolean(typeof d.clientName === "string" && d.clientName.trim()) ||
              (typeof d.quantityInput === "string" && parseNumberInput(d.quantityInput) > 1)
            if (hasDetails) setShowOrderDetails(true)

            const hasExtraActive =
              Boolean(d.showAms) ||
              Boolean(d.showLabor) ||
              Boolean(d.showHardware) ||
              Boolean(d.showFees) ||
              Boolean(d.showUrgency)
            if (hasExtraActive) setShowExtrasSection(true)
          }
        }
      } catch {
        // Ignore corrupted draft JSON
      }
    }

    if (Number.isFinite(wattsParam) && wattsParam > 0) {
      setSelectedPrinterId("custom")
      setCustomWatts(String(clampNumber(wattsParam, 1, CALC_LIMITS.maxWatts)))
    }
    if (Number.isFinite(printerCostParam) && printerCostParam >= 0) {
      setSelectedPrinterId("custom")
      setCustomPrinterCost(String(clampNumber(printerCostParam, 0, CALC_LIMITS.maxPrinterCost)))
    }
    if (Number.isFinite(lifespanParam) && lifespanParam > 0) {
      setSelectedPrinterId("custom")
      setCustomLifespan(String(clampNumber(lifespanParam, 1, CALC_LIMITS.maxLifespanHours)))
    }
    if (Number.isFinite(feeParam) && feeParam > 0) {
      setShowFees(true)
      setShowExtrasSection(true)
      setPlatformFeeInput(String(clampNumber(feeParam, 0, CALC_LIMITS.maxPlatformFeePercent)))
    }
    if (params.get("ams") === "1") {
      setShowAms(true)
      setShowExtrasSection(true)
    }
    if (Number.isFinite(weightParam) && weightParam > 0) {
      setWeightInput(String(clampNumber(weightParam, 0.1, CALC_LIMITS.maxWeightGrams)))
    }
    if (Number.isFinite(hoursParam) && hoursParam >= 0) {
      setHoursInput(String(Math.floor(clampNumber(hoursParam, 0, CALC_LIMITS.maxHours))))
    }
    if (Number.isFinite(minutesParam) && minutesParam >= 0) {
      setMinutesInput(String(Math.floor(clampNumber(minutesParam, 0, CALC_LIMITS.maxMinutes))))
    }
    if (Number.isFinite(markupParam) && markupParam >= 0) {
      setMarkupInput(String(clampNumber(markupParam, 0, CALC_LIMITS.maxMarkupPercent)))
    }

    hasLoadedDraftRef.current = true
  }, [cloudUserId, isSettingsHydrated, printType, setFilaments, setPrinters, setSettings, settings])

  // Auto-save calculator draft to localStorage so refreshes preserve the user's current work
  useEffect(() => {
    if (!hasLoadedDraftRef.current) return
    const timer = window.setTimeout(() => {
      try {
        const draft = {
          printType,
          projectName,
          clientName,
          quantityInput,
          parallelPrintersInput,
          selectedFilamentId,
          customCostPerKg,
          weightInput,
          cart,
          hoursInput,
          minutesInput,
          selectedPrinterId,
          customWatts,
          customPrinterCost,
          customLifespan,
          showAms,
          showLabor,
          showHardware,
          showWaste,
          showFees,
          showUrgency,
          purgeWeightInput,
          laborMinutesInput,
          hardwareCostInput,
          wastePercentInput,
          taxPercentInput,
          platformFeeInput,
          urgencyMultiplier,
          markupInput,
          pricingMode,
          manualPriceInput,
          targetProfitInput,
          discountMode,
          discountInput
        }
        window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft))
      } catch {
        // Ignore storage quota errors
      }
    }, 250)
    return () => window.clearTimeout(timer)
  }, [
    printType,
    projectName,
    clientName,
    quantityInput,
    parallelPrintersInput,
    selectedFilamentId,
    customCostPerKg,
    weightInput,
    cart,
    hoursInput,
    minutesInput,
    selectedPrinterId,
    customWatts,
    customPrinterCost,
    customLifespan,
    showAms,
    showLabor,
    showHardware,
    showWaste,
    showFees,
    showUrgency,
    purgeWeightInput,
    laborMinutesInput,
    hardwareCostInput,
    wastePercentInput,
    taxPercentInput,
    platformFeeInput,
    urgencyMultiplier,
    markupInput,
    pricingMode,
    manualPriceInput,
    targetProfitInput,
    discountMode,
    discountInput
  ])

  const handleSettingsChange = (next: WorkshopSettings) => {
    const now = Date.now()
    if (next.currencySymbol !== settings.currencySymbol) {
      const oldPreset = getCurrencyPreset(settings.currencySymbol)
      const newPreset = getCurrencyPreset(next.currencySymbol)
      const updatedSettings: WorkshopSettings = {
        ...next,
        electricityRate:
          next.electricityRate === oldPreset.kwhRate ? newPreset.kwhRate : next.electricityRate,
        laborRate: next.laborRate === oldPreset.laborRate ? newPreset.laborRate : next.laborRate,
        updatedAt: now
      }
      setSettings(updatedSettings)
      setCustomCostPerKg(String(printType === "SLA" ? newPreset.slaPrice : newPreset.fdmPrice))
      setCustomPrinterCost(String(printType === "SLA" ? newPreset.slaPrinterCost : newPreset.fdmPrinterCost))
      setFilaments((prev) =>
        prev.map((f) => {
          if (f.id === "starter-pla-black" || f.id === "starter-pla-white") {
            return { ...f, cost: newPreset.fdmPrice, updatedAt: now }
          }
          if (f.id === "starter-petg-emerald") return { ...f, cost: newPreset.petgPrice, updatedAt: now }
          if (f.id === "starter-sla-grey") return { ...f, cost: newPreset.slaPrice, updatedAt: now }
          return f
        })
      )
      setPrinters((prev) =>
        prev.map((p) => {
          if (p.id === "starter-bambu-a1") return { ...p, cost: newPreset.fdmPrinterCost, updatedAt: now }
          if (p.id === "starter-elegoo-mars-5") return { ...p, cost: newPreset.slaPrinterCost, updatedAt: now }
          return p
        })
      )
      return
    }
    setSettings({ ...next, updatedAt: now })
  }

  const handlePrintTypeChange = (nextType: PrintType) => {
    setPrintType(nextType)
    setSelectedFilamentId("custom")
    setSelectedPrinterId("custom")
    const preset = getCurrencyPreset(settings.currencySymbol)
    setCustomCostPerKg(String(nextType === "SLA" ? preset.slaPrice : preset.fdmPrice))
    setCustomPrinterCost(String(nextType === "SLA" ? preset.slaPrinterCost : preset.fdmPrinterCost))
    setCustomWatts(nextType === "SLA" ? "72" : "150")
    setCustomLifespan(nextType === "SLA" ? "2000" : "3000")

    if (parsedFile?.isEstimated && parsedFile.volumeCm3 !== undefined) {
      const est = estimateFromStlVolume(
        parsedFile.volumeCm3,
        nextType === "SLA" ? 100 : 20,
        nextType,
        parsedFile.dimensionsMm?.z
      )
      setParsedFile({
        ...parsedFile,
        weightGrams: est.weightGrams,
        hours: est.hours,
        minutes: est.minutes
      })
      setWeightInput(String(est.weightGrams))
      setHoursInput(String(est.hours))
      setMinutesInput(String(est.minutes))
    }
  }

  useEffect(() => {
    const root = document.documentElement
    if (settings.isDarkTheme) {
      root.classList.add("dark")
    } else {
      root.classList.remove("dark")
    }
    root.lang = settings.language
  }, [settings.isDarkTheme, settings.language])

  const triggerToast = useCallback((msg: string) => {
    setToast({ id: Date.now(), message: msg, durationMs: 2600 })
  }, [])

  const triggerUndoToast = useCallback(
    (itemName: string, onUndo: () => void) => {
      setToast({
        id: Date.now(),
        message: `${str.deletedToastPrefix}: ${itemName}`,
        undoLabel: str.undoBtn,
        onUndo,
        durationMs: 5000
      })
    },
    [str.deletedToastPrefix, str.undoBtn]
  )

  const handleDismissToast = useCallback((id: number) => {
    setToast((prev) => (prev?.id === id ? null : prev))
  }, [])

  const handleDeleteFilament = (item: Filament) => {
    const idx = filaments.findIndex((f) => f.id === item.id)
    setFilaments((prev) => prev.filter((f) => f.id !== item.id))
    if (selectedFilamentId === item.id) setSelectedFilamentId("custom")
    triggerUndoToast(item.name, () => {
      setFilaments((prev) => {
        if (prev.some((f) => f.id === item.id)) return prev
        const next = [...prev]
        next.splice(Math.max(0, Math.min(idx, next.length)), 0, item)
        return next
      })
    })
  }

  const handleDeletePrinter = (item: Printer) => {
    const idx = printers.findIndex((p) => p.id === item.id)
    setPrinters((prev) => prev.filter((p) => p.id !== item.id))
    if (selectedPrinterId === item.id) setSelectedPrinterId("custom")
    triggerUndoToast(item.name, () => {
      setPrinters((prev) => {
        if (prev.some((p) => p.id === item.id)) return prev
        const next = [...prev]
        next.splice(Math.max(0, Math.min(idx, next.length)), 0, item)
        return next
      })
    })
  }

  const handleDeleteOrder = (item: HistoryItem) => {
    const idx = history.findIndex((h) => h.id === item.id)
    setHistory((prev) => prev.filter((h) => h.id !== item.id))
    triggerUndoToast(item.name, () => {
      setHistory((prev) => {
        if (prev.some((h) => h.id === item.id)) return prev
        const next = [...prev]
        next.splice(Math.max(0, Math.min(idx, next.length)), 0, item)
        return next
      })
    })
  }

  const isLocalHydrated =
    isSettingsHydrated && isFilamentsHydrated && isPrintersHydrated && isHistoryHydrated

  const handleSyncWithCloud = useCallback(
    async (userId: string, mergeLocal = true) => {
      setCloudSyncState("syncing")
      const remote = await pullCloudWorkspace(userId)
      if (remote) {
        if (!mergeLocal && !isRemoteNewerThan(remote.updatedAt, lastRemoteUpdatedAtRef.current)) {
          setCloudSyncState("synced")
          return
        }

        const nextFilaments = mergeLocal
          ? mergeByLastWrite(filaments, remote.filaments, { ignoreLocalStarters: true, preferLocalOnTie: false })
          : remote.filaments
        const nextPrinters = mergeLocal
          ? mergeByLastWrite(printers, remote.printers, { ignoreLocalStarters: true, preferLocalOnTie: false })
          : remote.printers
        const nextHistory = (
          mergeLocal
            ? mergeByLastWrite(history, remote.history, { preferLocalOnTie: false })
            : remote.history
        ).sort((a, b) => b.date - a.date)
        const nextSettings: WorkshopSettings = mergeLocal
          ? mergeSettingsByLastWrite(settings, remote.settings, false)
          : { ...settings, ...remote.settings }

        const hasLocalChangesToPush =
          mergeLocal &&
          (JSON.stringify(nextFilaments) !== JSON.stringify(remote.filaments) ||
            JSON.stringify(nextPrinters) !== JSON.stringify(remote.printers) ||
            JSON.stringify(nextHistory) !== JSON.stringify(remote.history) ||
            JSON.stringify(nextSettings) !== JSON.stringify({ ...settings, ...remote.settings }))

        isApplyingRemoteRef.current = true
        lastRemoteUpdatedAtRef.current = remote.updatedAt ?? new Date().toISOString()

        if (nextSettings.currencySymbol !== settings.currencySymbol) {
          const oldPreset = getCurrencyPreset(settings.currencySymbol)
          const newPreset = getCurrencyPreset(nextSettings.currencySymbol)
          const currentCustomCost = parseNumberInput(customCostPerKg)
          if (
            selectedFilamentId === "custom" &&
            (currentCustomCost === oldPreset.fdmPrice ||
              currentCustomCost === oldPreset.slaPrice ||
              currentCustomCost === 55)
          ) {
            setCustomCostPerKg(String(printType === "SLA" ? newPreset.slaPrice : newPreset.fdmPrice))
          }
          const currentPrinterCost = parseNumberInput(customPrinterCost)
          if (
            selectedPrinterId === "custom" &&
            (currentPrinterCost === oldPreset.fdmPrinterCost ||
              currentPrinterCost === oldPreset.slaPrinterCost ||
              currentPrinterCost === 1400)
          ) {
            setCustomPrinterCost(String(printType === "SLA" ? newPreset.slaPrinterCost : newPreset.fdmPrinterCost))
          }
        }

        setSettings(nextSettings)
        setFilaments(nextFilaments)
        setPrinters(nextPrinters)
        setHistory(nextHistory)

        if (hasLocalChangesToPush) {
          const pushedIso = new Date().toISOString()
          const ok = await pushCloudWorkspace(
            userId,
            {
              settings: nextSettings,
              filaments: nextFilaments,
              printers: nextPrinters,
              history: nextHistory
            },
            pushedIso
          )
          if (ok) lastRemoteUpdatedAtRef.current = pushedIso
        }
        window.setTimeout(() => {
          isApplyingRemoteRef.current = false
        }, 400)
      } else {
        const pushedIso = new Date().toISOString()
        const ok = await pushCloudWorkspace(userId, { settings, filaments, printers, history }, pushedIso)
        if (ok) lastRemoteUpdatedAtRef.current = pushedIso
      }
      hasPulledInitialCloud.current = true
      setCloudSyncState("synced")
    },
    [
      customCostPerKg,
      customPrinterCost,
      filaments,
      history,
      printType,
      printers,
      selectedFilamentId,
      selectedPrinterId,
      setFilaments,
      setHistory,
      setPrinters,
      setSettings,
      settings
    ]
  )

  useEffect(() => {
    const supabase = getSupabaseClient()
    if (!supabase) return

    void supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user
      if (user) {
        setCloudUserId(user.id)
        setCloudUserEmail(user.email ?? null)
      }
    })

    void fetchFounderSpotsStatus().then((spots) => {
      if (spots) setFounderSpots(spots)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user
      if (user) {
        setCloudUserId(user.id)
        setCloudUserEmail(user.email ?? null)
      } else {
        setCloudUserId(null)
        setCloudUserEmail(null)
        setUserEntitlement(null)
        hasPulledInitialCloud.current = false
        setCloudSyncState("local")
      }
    })

    return () => {
      sub.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!cloudUserId) return
    void pullUserEntitlement(cloudUserId).then((ent) => {
      setUserEntitlement(ent)
    })
    void fetchFounderSpotsStatus().then((spots) => {
      if (spots) setFounderSpots(spots)
    })
  }, [cloudUserId])

  useEffect(() => {
    if (!cloudUserId || !isLocalHydrated) return
    if (!hasPulledInitialCloud.current) {
      void handleSyncWithCloud(cloudUserId, true)
      return
    }
    if (isApplyingRemoteRef.current) return

    const timer = window.setTimeout(() => {
      void (async () => {
        setCloudSyncState("syncing")
        let payloadSettings = settings
        let payloadFilaments = filaments
        let payloadPrinters = printers
        let payloadHistory = history

        // Pull-before-push: if another device (e.g. Android) wrote newer data since our last sync,
        // merge by per-item updatedAt so newer edits from both devices are preserved.
        const remote = await pullCloudWorkspace(cloudUserId)
        if (remote && isRemoteNewerThan(remote.updatedAt, lastRemoteUpdatedAtRef.current)) {
          payloadFilaments = mergeByLastWrite(filaments, remote.filaments, {
            ignoreLocalStarters: true,
            preferLocalOnTie: true
          })
          payloadPrinters = mergeByLastWrite(printers, remote.printers, {
            ignoreLocalStarters: true,
            preferLocalOnTie: true
          })
          payloadHistory = mergeByLastWrite(history, remote.history, {
            preferLocalOnTie: true
          }).sort((a, b) => b.date - a.date)
          payloadSettings = mergeSettingsByLastWrite(settings, remote.settings, true)

          isApplyingRemoteRef.current = true
          setSettings(payloadSettings)
          setFilaments(payloadFilaments)
          setPrinters(payloadPrinters)
          setHistory(payloadHistory)
          window.setTimeout(() => {
            isApplyingRemoteRef.current = false
          }, 400)
        }

        const nowIso = new Date().toISOString()
        const ok = await pushCloudWorkspace(
          cloudUserId,
          {
            settings: payloadSettings,
            filaments: payloadFilaments,
            printers: payloadPrinters,
            history: payloadHistory
          },
          nowIso
        )
        if (ok) lastRemoteUpdatedAtRef.current = nowIso
        setCloudSyncState(ok ? "synced" : "local")
      })()
    }, 1200)

    return () => window.clearTimeout(timer)
  }, [
    cloudUserId,
    isLocalHydrated,
    settings,
    filaments,
    printers,
    history,
    handleSyncWithCloud,
    setSettings,
    setFilaments,
    setPrinters,
    setHistory
  ])

  // Auto-pull latest cloud changes when returning to tab or receiving Realtime update from Android
  useEffect(() => {
    if (!cloudUserId || !isLocalHydrated) return
    const supabase = getSupabaseClient()

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible" && hasPulledInitialCloud.current) {
        void handleSyncWithCloud(cloudUserId, false)
      }
    }

    window.addEventListener("focus", handleVisibilityOrFocus)
    document.addEventListener("visibilitychange", handleVisibilityOrFocus)

    const channel = supabase
      ?.channel(`workspace-sync-${cloudUserId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "user_workspaces",
          filter: `user_id=eq.${cloudUserId}`
        },
        () => {
          if (hasPulledInitialCloud.current) {
            void handleSyncWithCloud(cloudUserId, false)
          }
        }
      )
      .subscribe()

    return () => {
      window.removeEventListener("focus", handleVisibilityOrFocus)
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus)
      if (channel && supabase) {
        void supabase.removeChannel(channel)
      }
    }
  }, [cloudUserId, isLocalHydrated, handleSyncWithCloud])

  const handleSignIn = async (email: string, password: string): Promise<string | null> => {
    const supabase = getSupabaseClient()
    if (!supabase) return "Cloud sync not configured"
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return error.message
    triggerToast(str.cloudSignedInToast)
    return null
  }

  const handleSignUp = async (email: string, password: string): Promise<string | null> => {
    const supabase = getSupabaseClient()
    if (!supabase) return "Cloud sync not configured"
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin }
    })
    if (error) return error.message
    if (data.session) {
      triggerToast(str.cloudSignedInToast)
    } else {
      triggerToast(str.cloudCheckEmailToast)
    }
    return null
  }

  const handleGoogleSignIn = async (): Promise<string | null> => {
    const supabase = getSupabaseClient()
    if (!supabase) return "Cloud sync not configured"
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin }
    })
    if (error) return error.message
    return null
  }

  const handleSignOut = async () => {
    const supabase = getSupabaseClient()
    if (!supabase) return
    await supabase.auth.signOut()
  }

  const handleDeleteAccount = async (): Promise<string | null> => {
    const res = await deleteCloudAccount()
    if (!res.ok) return res.error ?? "Failed to delete account"
    setCloudUserId(null)
    setCloudUserEmail(null)
    setUserEntitlement(null)
    setCloudSyncState("local")
    hasPulledInitialCloud.current = false
    return null
  }

  const filteredFilaments = useMemo(
    () => filaments.filter((f) => f.type === printType),
    [filaments, printType]
  )

  const filteredPrinters = useMemo(
    () => printers.filter((p) => p.type === printType),
    [printers, printType]
  )

  const activeFilament = useMemo(
    () => filteredFilaments.find((f) => f.id === selectedFilamentId) ?? null,
    [filteredFilaments, selectedFilamentId]
  )

  const activePrinter = useMemo(
    () => filteredPrinters.find((p) => p.id === selectedPrinterId) ?? null,
    [filteredPrinters, selectedPrinterId]
  )

  const effectiveCostPerKg = activeFilament ? activeFilament.cost : parseNumberInput(customCostPerKg)
  const effectiveWatts = activePrinter ? activePrinter.power : parseNumberInput(customWatts)
  const effectivePrinterCost = activePrinter ? activePrinter.cost : parseNumberInput(customPrinterCost)
  const effectiveLifespan = activePrinter ? activePrinter.lifespan : parseNumberInput(customLifespan)

  const quantity = Math.floor(
    clampNumber(parseNumberInput(quantityInput) || 1, 1, CALC_LIMITS.maxQuantity)
  )
  const parallelPrinters = Math.min(
    quantity,
    Math.floor(clampNumber(parseNumberInput(parallelPrintersInput) || 1, 1, CALC_LIMITS.maxParallelPrinters))
  )
  const wastePercent = showWaste ? parseNumberInput(wastePercentInput) : 0
  const markupPercent = parseNumberInput(markupInput)
  const effectiveTaxPercent = showFees
    ? parseNumberInput(taxPercentInput)
    : (settings.defaultTaxPercent ?? 0)
  const effectivePlatformFeePercent = showFees
    ? parseNumberInput(platformFeeInput)
    : (settings.defaultPlatformFeePercent ?? 0)
  const effectiveUrgency = showUrgency ? urgencyMultiplier : 1

  const calc = useMemo(
    () =>
      calculatePrintCost({
        cart,
        pendingWeightGrams: parseNumberInput(weightInput),
        pendingCostPerKg: effectiveCostPerKg,
        purgeWeightGrams: showAms ? parseNumberInput(purgeWeightInput) : 0,
        purgeCostPerKg: effectiveCostPerKg,
        hours: parseNumberInput(hoursInput),
        minutes: parseNumberInput(minutesInput),
        watts: effectiveWatts,
        kwhRate: settings.electricityRate,
        printerCost: effectivePrinterCost,
        printerLifespan: effectiveLifespan,
        laborRate: settings.laborRate,
        laborMinutes: showLabor ? parseNumberInput(laborMinutesInput) : 0,
        hardwareCost: showHardware ? parseNumberInput(hardwareCostInput) : 0,
        wastePercent,
        markupPercent,
        pricingMode,
        manualSellPrice: parseNumberInput(manualPriceInput),
        targetProfit: parseNumberInput(targetProfitInput),
        discountMode,
        discountValue: parseNumberInput(discountInput),
        quantity,
        taxPercent: effectiveTaxPercent,
        platformFeePercent: effectivePlatformFeePercent,
        urgencyMultiplier: effectiveUrgency,
        minOrderPrice: settings.minOrderPrice ?? 0,
        priceRounding: settings.priceRounding ?? 0
      }),
    [
      cart,
      weightInput,
      effectiveCostPerKg,
      showAms,
      purgeWeightInput,
      hoursInput,
      minutesInput,
      effectiveWatts,
      settings.electricityRate,
      effectivePrinterCost,
      effectiveLifespan,
      settings.laborRate,
      showLabor,
      laborMinutesInput,
      showHardware,
      hardwareCostInput,
      wastePercent,
      markupPercent,
      pricingMode,
      manualPriceInput,
      targetProfitInput,
      discountMode,
      discountInput,
      quantity,
      effectiveTaxPercent,
      effectivePlatformFeePercent,
      effectiveUrgency,
      settings.minOrderPrice,
      settings.priceRounding
    ]
  )

  const getEffectiveCart = (): MaterialEntry[] => {
    const pendingWeight = parseNumberInput(weightInput)
    if (pendingWeight <= 0) return cart

    const label = activeFilament
      ? `${activeFilament.name} (${activeFilament.materialType})`
      : `${printType} ${str.customMat}`

    const pendingEntry: MaterialEntry = {
      id: "pending",
      filamentId: activeFilament?.id,
      info: label,
      weight: pendingWeight,
      cost: (pendingWeight / 1000) * effectiveCostPerKg,
      color: activeFilament?.color ?? "#10B981",
      type: activeFilament?.type ?? printType
    }
    return [...cart, pendingEntry]
  }

  const handleParsedFile = (result: SlicerParseResult) => {
    setParsedFile(result)
    trackEvent("slicer_file_uploaded", { format: result.format })
    if (!projectName.trim()) {
      setProjectName(result.fileName.replace(/\.(stl|3mf|gcode|gco|g)$/i, ""))
    }
    if (result.weightGrams !== undefined) {
      setWeightInput(String(result.weightGrams))
    }
    if (result.purgeGrams !== undefined && result.purgeGrams > 0) {
      setShowAms(true)
      setPurgeWeightInput(String(result.purgeGrams))
    }
    if (result.hours !== undefined) setHoursInput(String(result.hours))
    if (result.minutes !== undefined) setMinutesInput(String(result.minutes))

    if (result.materialType) {
      const matched = filteredFilaments.find(
        (f) => f.materialType.toLowerCase() === result.materialType?.toLowerCase()
      )
      if (matched) setSelectedFilamentId(matched.id)
    }
  }

  const handleAddToCart = () => {
    const w = parseNumberInput(weightInput)
    if (w <= 0) return
    const label = activeFilament
      ? `${activeFilament.name} (${activeFilament.materialType})`
      : `${printType} ${str.customMat}`

    const entry: MaterialEntry = {
      id: crypto.randomUUID(),
      filamentId: activeFilament?.id,
      info: label,
      weight: w,
      cost: (w / 1000) * effectiveCostPerKg,
      color: activeFilament?.color ?? "#10B981",
      type: activeFilament?.type ?? printType
    }
    setCart((prev) => [...prev, entry])
    setWeightInput("")
  }

  const handleRemoveCartItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id))
  }

  const handleReset = () => {
    setParsedFile(null)
    setProjectName("")
    setClientName("")
    setQuantityInput("1")
    setParallelPrintersInput("1")
    setWeightInput("")
    setCart([])
    setHoursInput("")
    setMinutesInput("")
    setPurgeWeightInput("")
    setLaborMinutesInput("")
    setHardwareCostInput("")
    setPricingMode("markup")
    setManualPriceInput("")
    setTargetProfitInput("")
    setDiscountMode("none")
    setDiscountInput("")
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY)
    } catch {
      // Ignore storage error
    }
  }

  const handleSaveOrder = () => {
    const effectiveCart = getEffectiveCart()
    const item: HistoryItem = {
      id: crypto.randomUUID(),
      name: projectName.trim() || `${printType} #${history.length + 1}`,
      clientName: clientName.trim(),
      status: "quote",
      quantity,
      cart: effectiveCart,
      totalWeight: calc.totalWeightGrams,
      hours: calc.totalHours,
      totalMatCost: calc.totalMaterialCost,
      electricityCost: calc.energyCost,
      depreciationCost: calc.depreciationCost,
      laborCost: calc.laborCost,
      hardwareCost: calc.hardwareCost,
      wasteCost: calc.wasteCost,
      wastePercent,
      totalCost: calc.totalCost,
      markup: Number(calc.effectiveMarkupPercent.toFixed(1)),
      profit: calc.totalProfit,
      sellPrice: calc.totalSellPrice,
      date: Date.now(),
      type: printType,
      previewDataUrl: parsedFile?.previewDataUrl,
      calcSnapshot: {
        selectedFilamentId,
        customCostPerKg,
        weightInput,
        hoursInput,
        minutesInput,
        selectedPrinterId,
        customWatts,
        customPrinterCost,
        customLifespan,
        parallelPrinters,
        purgeWeight: showAms ? purgeWeightInput : "",
        laborMinutes: showLabor ? laborMinutesInput : "",
        hardwareCost: showHardware ? hardwareCostInput : "",
        taxPercent: showFees ? taxPercentInput : "",
        platformFeePercent: showFees ? platformFeeInput : "",
        urgencyMultiplier: showUrgency ? urgencyMultiplier : 1,
        markupInput,
        pricingMode,
        manualPrice: manualPriceInput,
        targetProfit: targetProfitInput,
        discountMode,
        discountValue: discountInput
      }
    }
    setHistory((prev) => [item, ...prev])
    triggerTelegramHaptic("success")
    trackEvent("order_saved", { type: printType, quantity })
    triggerToast(str.savedToast)
  }

  const triggerQuoteSaveToast = (msg: string) => {
    setToast({
      id: Date.now(),
      message: msg,
      undoLabel: str.saveToOrdersCta,
      onUndo: handleSaveOrder,
      variant: "save",
      durationMs: 4500
    })
  }

  const handleSendToPc = async () => {
    const shareUrl = "https://3dcostprofit.com"
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({
          title: str.appName,
          text: str.appSubtitle,
          url: shareUrl
        })
        return
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return
    }
    try {
      await navigator.clipboard.writeText(shareUrl)
      triggerToast(str.linkCopiedToast)
    } catch {
      // Ignore clipboard restriction
    }
  }

  const handleCopyShort = async () => {
    const text = buildShortReceipt({
      str,
      settings,
      projectName,
      clientName,
      quantity,
      type: printType,
      cart: getEffectiveCart(),
      calc,
      wastePercent,
      markupPercent: calc.effectiveMarkupPercent
    })
    await navigator.clipboard.writeText(text)
    trackEvent("quote_copied_text", { mode: "short" })
    triggerQuoteSaveToast(str.copiedToast)
  }

  const handleCopyFull = async () => {
    const text = buildFullReceipt({
      str,
      settings,
      projectName,
      clientName,
      quantity,
      type: printType,
      cart: getEffectiveCart(),
      calc,
      wastePercent,
      markupPercent: calc.effectiveMarkupPercent
    })
    await navigator.clipboard.writeText(text)
    trackEvent("quote_copied_text", { mode: "full" })
    triggerQuoteSaveToast(str.copiedToast)
  }

  const handleCopyPng = async () => {
    await copyQuotePngToClipboard({
      str,
      settings,
      projectName,
      clientName,
      quantity,
      type: printType,
      cart: getEffectiveCart(),
      calc,
      wastePercent,
      markupPercent: calc.effectiveMarkupPercent,
      previewDataUrl: parsedFile?.previewDataUrl
    })
    trackEvent("quote_copied_png")
    triggerQuoteSaveToast(str.copiedToast)
  }

  const handleCopyQuoteLink = async () => {
    const effectiveCart = getEffectiveCart()
    const wallClockHours = (calc.totalHours * quantity) / Math.max(1, parallelPrinters)
    const dateLocale =
      settings.language === "zh" ? "zh-CN" : settings.language === "en" ? "en-US" : "ru-RU"
    const dateStr = new Date().toLocaleDateString(dateLocale, {
      day: "2-digit",
      month: "short",
      year: "numeric"
    })

    const encoded = encodeClientQuote({
      v: 1,
      lang: settings.language,
      cur: settings.currencySymbol,
      shop: (settings.workshopName ?? "").trim() || undefined,
      contact: (settings.workshopContacts ?? "").trim() || undefined,
      proj: projectName.trim() || undefined,
      client: clientName.trim() || undefined,
      type: printType,
      qty: quantity,
      hours: wallClockHours,
      weight: calc.totalWeightGrams,
      mats: effectiveCart.map((m) => ({
        name: m.info,
        color: m.color,
        weight: m.weight * quantity
      })),
      total: calc.totalSellPrice,
      unit: quantity > 1 ? calc.unitSellPrice : undefined,
      beforeDisc: calc.discountAmount > 0 ? calc.priceBeforeDiscount : undefined,
      disc: calc.discountAmount > 0 ? calc.discountAmount : undefined,
      urgent: urgencyMultiplier > 1 ? urgencyMultiplier : undefined,
      date: dateStr
    })

    const origin = typeof window !== "undefined" ? window.location.origin : "https://3dcostprofit.com"
    const url = `${origin}/quote?d=${encoded}`

    let copied = false
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(url)
        copied = true
      }
    } catch {
      copied = false
    }

    if (!copied && typeof document !== "undefined") {
      try {
        const textarea = document.createElement("textarea")
        textarea.value = url
        textarea.setAttribute("readonly", "")
        textarea.style.position = "fixed"
        textarea.style.opacity = "0"
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand("copy")
        document.body.removeChild(textarea)
      } catch {
        // Ignore fallback error
      }
    }

    triggerTelegramHaptic("success")
    trackEvent("quote_link_copied")

    const tgShareText = `${projectName.trim() || extrasStr.quotePageTitle} — ${formatMoney(calc.totalSellPrice, settings.currencySymbol)}`
    shareQuoteViaTelegram(url, tgShareText)

    triggerQuoteSaveToast(extrasStr.shareQuoteLinkCopied)
  }

  const handleExportPng = () => {
    void exportQuotePng({
      str,
      settings,
      projectName,
      clientName,
      quantity,
      type: printType,
      cart: getEffectiveCart(),
      calc,
      wastePercent,
      markupPercent: calc.effectiveMarkupPercent,
      previewDataUrl: parsedFile?.previewDataUrl
    })
    triggerQuoteSaveToast(str.shareCardPngBtn)
  }

  const handleExportPdf = () => {
    trackEvent("quote_exported_pdf")
    exportQuotePdf({
      str,
      settings,
      projectName,
      clientName,
      quantity,
      type: printType,
      cart: getEffectiveCart(),
      calc,
      wastePercent,
      markupPercent: calc.effectiveMarkupPercent,
      previewDataUrl: parsedFile?.previewDataUrl
    })
    triggerQuoteSaveToast(str.exportPdfBtn)
  }

  const handleOrderStatusChange = (id: string, status: OrderStatus) => {
    const now = Date.now()
    setHistory((prev) => prev.map((item) => (item.id === id ? { ...item, status, updatedAt: now } : item)))
  }

  const handleDeductSpool = (order: HistoryItem) => {
    if (order.spoolDeducted) return
    const now = Date.now()
    setFilaments((prev) =>
      prev.map((spool) => {
        const usedForSpool = order.cart
          .filter((entry) => entry.filamentId === spool.id)
          .reduce((acc, entry) => acc + entry.weight * order.quantity, 0)
        if (usedForSpool <= 0) return spool
        return {
          ...spool,
          remainingGrams: Math.max(0, Number((spool.remainingGrams - usedForSpool).toFixed(1))),
          updatedAt: now
        }
      })
    )
    setHistory((prev) =>
      prev.map((item) => (item.id === order.id ? { ...item, spoolDeducted: true, updatedAt: now } : item))
    )
  }

  const handleLoadHistoryItem = (item: HistoryItem) => {
    const snap = item.calcSnapshot
    const itemQty = Math.max(1, item.quantity || 1)

    setPrintType(item.type)
    setParsedFile(null)
    setProjectName(item.name)
    setClientName(item.clientName)
    setQuantityInput(String(itemQty))
    setParallelPrintersInput(String(snap?.parallelPrinters ?? 1))
    setShowOrderDetails(true)

    // Restore materials: single material goes directly into primary fields without rounding loss
    if (item.cart.length === 1) {
      const single = item.cart[0]
      const targetFilamentId = snap?.selectedFilamentId ?? single.filamentId
      const inferredCostPerKg = single.weight > 0 ? (single.cost / single.weight) * 1000 : null
      const matchingSpool = targetFilamentId
        ? filaments.find((f) => f.id === targetFilamentId && f.type === item.type)
        : undefined
      const spoolPriceMatchesOrder =
        matchingSpool &&
        (inferredCostPerKg === null || Math.abs(matchingSpool.cost - inferredCostPerKg) < 0.05)

      if (spoolPriceMatchesOrder) {
        setSelectedFilamentId(matchingSpool.id)
      } else {
        setSelectedFilamentId("custom")
        if (inferredCostPerKg !== null) {
          setCustomCostPerKg(String(Number(inferredCostPerKg.toFixed(2))))
        } else if (snap?.customCostPerKg) {
          setCustomCostPerKg(snap.customCostPerKg)
        }
      }
      setWeightInput(snap?.weightInput ?? String(Number(single.weight.toFixed(4))))
      setCart([])
    } else if (item.cart.length > 1) {
      setCart(item.cart)
      setWeightInput("")
    } else {
      setCart([])
      const unitWeight = item.totalWeight / itemQty
      setWeightInput(snap?.weightInput ?? (unitWeight > 0 ? String(Number(unitWeight.toFixed(4))) : ""))
    }

    // Restore print time
    if (snap?.hoursInput !== undefined || snap?.minutesInput !== undefined) {
      setHoursInput(snap.hoursInput ?? "0")
      setMinutesInput(snap.minutesInput ?? "0")
    } else {
      const totalMins = Math.round(item.hours * 60)
      setHoursInput(String(Math.floor(totalMins / 60)))
      setMinutesInput(String(totalMins % 60))
    }

    // Restore printer (exact snapshot, or match/infer from saved electricity & depreciation for legacy orders)
    if (snap?.selectedPrinterId) {
      const matchingPrinter = printers.find((p) => p.id === snap.selectedPrinterId && p.type === item.type)
      setSelectedPrinterId(matchingPrinter ? matchingPrinter.id : "custom")
      if (snap.customWatts) setCustomWatts(snap.customWatts)
      if (snap.customPrinterCost) setCustomPrinterCost(snap.customPrinterCost)
      if (snap.customLifespan) setCustomLifespan(snap.customLifespan)
    } else {
      const unitElec = item.electricityCost / itemQty
      const unitDep = item.depreciationCost / itemQty
      const matchedLegacyPrinter = item.hours > 0
        ? printers.find((p) => {
            if (p.type !== item.type) return false
            const expectedElec = (p.power / 1000) * item.hours * settings.electricityRate
            const expectedDep = p.lifespan > 0 ? (p.cost / p.lifespan) * item.hours : 0
            return Math.abs(expectedElec - unitElec) < 0.05 && Math.abs(expectedDep - unitDep) < 0.05
          })
        : undefined

      if (matchedLegacyPrinter) {
        setSelectedPrinterId(matchedLegacyPrinter.id)
      } else {
        setSelectedPrinterId("custom")
        if (item.hours > 0) {
          if (settings.electricityRate > 0 && unitElec >= 0) {
            const inferredWatts = (unitElec / (item.hours * settings.electricityRate)) * 1000
            setCustomWatts(String(Number(inferredWatts.toFixed(2))))
          }
          const lifespan = parseNumberInput(customLifespan) || 3000
          if (unitDep >= 0) {
            const inferredPrinterCost = (unitDep / item.hours) * lifespan
            setCustomPrinterCost(String(Number(inferredPrinterCost.toFixed(2))))
          }
        }
      }
    }

    // Restore add-ons (with smart fallback for legacy orders saved before calcSnapshot)
    const amsVal = snap?.purgeWeight ?? ""
    const hasAms = parseNumberInput(amsVal) > 0
    setShowAms(hasAms)
    setPurgeWeightInput(hasAms ? amsVal : "")

    let laborVal = snap?.laborMinutes ?? ""
    if (!laborVal && item.laborCost > 0 && settings.laborRate > 0) {
      const unitLaborCost = item.laborCost / itemQty
      const inferredMins = Math.round((unitLaborCost / settings.laborRate) * 60)
      if (inferredMins > 0) laborVal = String(inferredMins)
    }
    const hasLabor = parseNumberInput(laborVal) > 0
    setShowLabor(hasLabor)
    setLaborMinutesInput(hasLabor ? laborVal : "")

    let hardwareVal = snap?.hardwareCost ?? ""
    if (!hardwareVal && item.hardwareCost > 0) {
      const unitHardware = item.hardwareCost / itemQty
      hardwareVal = String(Number(unitHardware.toFixed(2)))
    }
    const hasHardware = parseNumberInput(hardwareVal) > 0
    setShowHardware(hasHardware)
    setHardwareCostInput(hasHardware ? hardwareVal : "")

    const hasWaste = (item.wastePercent ?? 0) > 0
    setShowWaste(hasWaste)
    setWastePercentInput(String(item.wastePercent ?? 0))

    const taxVal = snap?.taxPercent ?? ""
    const feeVal = snap?.platformFeePercent ?? ""
    const hasFees = parseNumberInput(taxVal) > 0 || parseNumberInput(feeVal) > 0
    setShowFees(hasFees)
    setTaxPercentInput(taxVal)
    setPlatformFeeInput(feeVal)

    const urgMult = snap?.urgencyMultiplier ?? 1
    const hasUrgency = urgMult > 1
    setShowUrgency(hasUrgency)
    setUrgencyMultiplier(urgMult)

    setShowExtrasSection(hasAms || hasLabor || hasHardware || hasFees || hasUrgency)

    // Restore pricing mode, exact markup & discount
    const mode = snap?.pricingMode ?? "markup"
    setPricingMode(mode)
    if (snap?.markupInput !== undefined && snap.markupInput !== "") {
      setMarkupInput(snap.markupInput)
    } else if (item.totalCost > 0 && item.sellPrice > 0) {
      const inferredMarkup = ((item.sellPrice - item.totalCost) / item.totalCost) * 100
      const savedMarkup = Number.isFinite(item.markup) ? item.markup : inferredMarkup
      const useInferred = Math.abs(savedMarkup - inferredMarkup) > 1.5
      setMarkupInput(String(Number((useInferred ? inferredMarkup : savedMarkup).toFixed(2))))
    } else {
      setMarkupInput(String(item.markup ?? settings.defaultMarkupPercent))
    }
    setManualPriceInput(snap?.manualPrice ?? "")
    setTargetProfitInput(snap?.targetProfit ?? "")
    const discMode = snap?.discountMode ?? "none"
    setDiscountMode(discMode)
    setDiscountInput(discMode === "none" ? "" : (snap?.discountValue ?? ""))

    setActiveTab("calculator")
    triggerToast(extrasStr.orderRepeatedToast)
  }

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings,
      filaments,
      printers,
      history
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `3d-cost-profit-backup-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleImportBackup = async (file: File) => {
    try {
      const sanitized = sanitizeImportedWorkspace(JSON.parse(await file.text()), settings)
      if (!sanitized) {
        triggerToast(str.importErrorToast)
        return
      }
      if (sanitized.settings) setSettings(sanitized.settings)
      if (sanitized.filaments) setFilaments(sanitized.filaments)
      if (sanitized.printers) setPrinters(sanitized.printers)
      if (sanitized.history) setHistory(sanitized.history)
      triggerToast(str.importSuccessToast)
    } catch {
      triggerToast(str.importErrorToast)
    }
  }

  const materialSelectOptions: SelectOption[] = useMemo(
    () => [
      {
        value: "custom",
        label: str.customMat,
        icon: <MaterialSwatchIcon type={printType} color="#10B981" size="sm" />
      },
      ...filteredFilaments.map((f) => {
        const rem = Math.max(0, f.remainingGrams ?? f.spoolWeightGrams ?? 1000)
        return {
          value: f.id,
          label: `${f.name} (${f.materialType})`,
          sublabel: `${f.brand ? `${f.brand} · ` : ""}${formatMoney(f.cost, settings.currencySymbol)} · ${formatCompactNumber(rem)} ${str.gramsShort}`,
          group: f.materialType,
          searchText: `${f.name} ${f.brand ?? ""} ${f.materialType}`,
          icon: <MaterialSwatchIcon type={f.type} color={f.color} size="sm" />
        }
      })
    ],
    [filteredFilaments, printType, settings.currencySymbol, str.customMat, str.gramsShort]
  )

  const printerSelectOptions: SelectOption[] = useMemo(
    () => [
      { value: "custom", label: str.customPrinter },
      ...filteredPrinters.map((p) => ({
        value: p.id,
        label: p.name,
        sublabel: `${p.power}${str.wattsShort} · ${formatMoney(p.cost, settings.currencySymbol)}`
      }))
    ],
    [filteredPrinters, settings.currencySymbol, str.customPrinter, str.wattsShort]
  )

  const tabs: { id: ActiveTab; label: string; icon: typeof Calculator }[] = [
    { id: "calculator", label: str.tabCalc, icon: Calculator },
    { id: "materials", label: str.tabMaterials, icon: Package },
    { id: "printers", label: str.tabPrinters, icon: PrinterIcon },
    { id: "history", label: str.tabHistory, icon: History }
  ]

  const navTabRefs = useRef<Partial<Record<ActiveTab, HTMLButtonElement | null>>>({})
  const [navIndicator, setNavIndicator] = useState<{ left: number; width: number } | null>(null)
  const summaryRef = useRef<HTMLDivElement | null>(null)
  const [isSummaryVisible, setIsSummaryVisible] = useState(false)

  useEffect(() => {
    if (activeTab !== "calculator") return
    const node = summaryRef.current
    if (!node || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(
      (entries) => {
        setIsSummaryVisible(entries[0]?.isIntersecting ?? false)
      },
      { threshold: 0.12 }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [activeTab])
  const [isDraggingMarkup, setIsDraggingMarkup] = useState(false)
  const [markupTilt, setMarkupTilt] = useState(0)
  const prevMarkupRef = useRef(markupPercent)
  const tiltTimerRef = useRef<number | null>(null)

  const handleMarkupSliderChange = (nextVal: string) => {
    const nextNum = parseNumberInput(nextVal)
    const delta = nextNum - prevMarkupRef.current
    prevMarkupRef.current = nextNum
    setMarkupInput(nextVal)
    const clampedTilt = Math.max(-14, Math.min(14, delta * 0.6))
    setMarkupTilt(clampedTilt)
    if (tiltTimerRef.current) window.clearTimeout(tiltTimerRef.current)
    tiltTimerRef.current = window.setTimeout(() => setMarkupTilt(0), 180)
  }

  useEffect(() => {
    const updateNavIndicator = () => {
      const btn = navTabRefs.current[activeTab]
      if (!btn) return
      setNavIndicator({ left: btn.offsetLeft, width: btn.offsetWidth })
    }
    updateNavIndicator()
    window.addEventListener("resize", updateNavIndicator)
    return () => window.removeEventListener("resize", updateNavIndicator)
  }, [activeTab, settings.language])

  return (
    <div className="min-h-screen overflow-x-clip pb-24 md:pb-16">
      {/* Top Navigation */}
      <header className="glass-card sticky top-0 z-30 rounded-none border-x-0 border-t-0">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("calculator")}
            aria-label={str.tabCalc}
            className="flex min-w-0 cursor-pointer items-center gap-2.5 text-left transition hover:opacity-90 sm:gap-3"
          >
            <img
              src="/logo.jpg"
              alt="3D Cost & Profit"
              className="h-9 w-9 shrink-0 rounded-xl object-cover shadow-xs sm:h-10 sm:w-10"
            />
            <div className="min-w-0">
              <h1 className="truncate text-sm font-extrabold leading-tight text-[#101B18] sm:text-base dark:text-[#F2F6F5]">
                {settings.workshopName || str.appName}
              </h1>
              <p className="hidden truncate text-xs text-[#5D6F6A] sm:block dark:text-[#93A3AE]">
                {str.appSubtitle}
              </p>
            </div>
          </button>

          {/* Desktop Center Navigation (spring-sliding pill) */}
          <nav
            className="relative hidden shrink-0 items-center gap-1 rounded-xl bg-[#ECF2F0] p-1 md:flex dark:bg-[#151B20]"
            aria-label="Main"
          >
            {navIndicator && (
              <span
                aria-hidden="true"
                style={{
                  width: navIndicator.width,
                  transform: `translateX(${navIndicator.left - 4}px)`
                }}
                className="pointer-events-none absolute bottom-1 top-1 left-1 rounded-lg bg-white shadow-xs transition-all duration-300 ease-[cubic-bezier(0.34,1.45,0.64,1)] dark:bg-[#212A32]"
              />
            )}
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    navTabRefs.current[tab.id] = el
                  }}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative z-10 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-200 ${
                    isActive
                      ? "text-[#0E8A63] dark:text-[#22C58B]"
                      : "text-[#5D6F6A] hover:text-[#101B18] dark:text-[#93A3AE] dark:hover:text-[#F2F6F5]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
            <div
              className={`relative grid grid-cols-2 rounded-xl border border-[#DFE8E5] bg-[#F3F6F5] p-0.5 transition-opacity dark:border-[#242E36] dark:bg-[#151B20] ${
                activeTab === "calculator" ? "opacity-100" : "pointer-events-none hidden opacity-0 md:grid"
              }`}
              aria-hidden={activeTab !== "calculator"}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-0.5 top-0.5 left-0.5 w-[calc(50%-2px)] rounded-lg bg-[#0E8A63] transition-transform duration-300 ease-[cubic-bezier(0.34,1.45,0.64,1)] dark:bg-[#22C58B] ${
                  printType === "SLA" ? "translate-x-full" : "translate-x-0"
                }`}
              />
              {(["FDM", "SLA"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  tabIndex={activeTab === "calculator" ? 0 : -1}
                  onClick={() => handlePrintTypeChange(t)}
                  className={`relative z-10 rounded-lg px-2 py-1 text-[11px] font-bold transition-colors duration-200 sm:px-2.5 sm:text-xs ${
                    printType === t
                      ? "text-white dark:text-[#0D1114]"
                      : "text-[#5D6F6A] dark:text-[#93A3AE]"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {!cloudUserEmail && founderSpots && founderSpots.remaining > 0 && (
              <div className="hidden lg:inline-flex">
                <BadgePopover
                  align="right"
                  onClick={() => setShowAuth(true)}
                  badge={buildFounderPromoBadge(str, founderSpots.remaining, founderSpots.total)}
                >
                  <button
                    type="button"
                    onClick={() => setShowAuth(true)}
                    aria-label={str.founderPromoTitle}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#0E8A63]/35 bg-[#D9F3E8]/80 px-2.5 py-1.5 text-[11px] font-extrabold text-[#0E8A63] transition hover:border-[#0E8A63] dark:border-[#22C58B]/35 dark:bg-[#103327] dark:text-[#22C58B]"
                  >
                    <Gift className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {founderSpots.remaining}/{founderSpots.total} Pro
                    </span>
                  </button>
                </BadgePopover>
              </div>
            )}

            {cloudUserEmail && userEntitlement?.plan === "founder_lifetime" && (
              <div className="hidden lg:inline-flex">
                <BadgePopover
                  align="right"
                  onClick={() => setShowAuth(true)}
                  badge={buildFounderLifetimeBadge(str, userEntitlement.founderNumber)}
                >
                  <button
                    type="button"
                    onClick={() => setShowAuth(true)}
                    aria-label={str.founderBadgeLabel.replace("{num}", String(userEntitlement.founderNumber ?? "1"))}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#0E8A63]/35 bg-[#D9F3E8]/80 px-2.5 py-1.5 text-[11px] font-extrabold text-[#0E8A63] transition hover:border-[#0E8A63] dark:border-[#22C58B]/35 dark:bg-[#103327] dark:text-[#22C58B]"
                  >
                    <Award className="h-3.5 w-3.5 shrink-0" />
                    <span>#{userEntitlement.founderNumber ?? 1} Pro</span>
                  </button>
                </BadgePopover>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowAuth(true)}
              aria-label={cloudUserEmail ? cloudUserEmail : str.cloudTabSignIn}
              title={cloudUserEmail ? `${cloudUserEmail} (${str.cloudStatusSynced})` : str.cloudTabSignIn}
              className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DFE8E5] bg-white text-[#5D6F6A] transition hover:border-[#0E8A63] hover:text-[#101B18] dark:border-[#242E36] dark:bg-[#151B20] dark:text-[#93A3AE] dark:hover:border-[#22C58B] dark:hover:text-[#F2F6F5]"
            >
              <User className={`h-4 w-4 ${cloudUserEmail ? "text-[#0E8A63] dark:text-[#22C58B]" : ""}`} />
              {cloudUserEmail && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#0E8A63] ring-2 ring-white dark:bg-[#22C58B] dark:ring-[#151B20]" />
              )}
              {!cloudUserEmail && founderSpots && founderSpots.remaining > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white lg:hidden dark:ring-[#151B20]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettings({ ...settings, isDarkTheme: !settings.isDarkTheme })}
              aria-label={str.darkThemeLabel}
              className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DFE8E5] bg-white text-[#5D6F6A] transition hover:text-[#101B18] active:scale-95 dark:border-[#242E36] dark:bg-[#151B20] dark:text-[#93A3AE] dark:hover:text-[#F2F6F5]"
            >
              <Sun
                className={`absolute h-4 w-4 transition-all duration-300 ease-[cubic-bezier(0.34,1.45,0.64,1)] ${
                  settings.isDarkTheme ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"
                }`}
              />
              <Moon
                className={`absolute h-4 w-4 transition-all duration-300 ease-[cubic-bezier(0.34,1.45,0.64,1)] ${
                  settings.isDarkTheme ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              aria-label={str.settingsTitle}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DFE8E5] bg-white text-[#5D6F6A] transition hover:text-[#101B18] dark:border-[#242E36] dark:bg-[#151B20] dark:text-[#93A3AE] dark:hover:text-[#F2F6F5]"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-6">
        {activeTab === "calculator" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7 xl:col-span-8">
              <SlicerDropzone
                str={str}
                language={settings.language}
                parsedFile={parsedFile}
                printType={printType}
                modelColor={activeFilament?.color ?? "#22C58B"}
                onParsed={(result) => {
                  handleParsedFile(result)
                  setShowOrderDetails(true)
                  if (result.purgeGrams && result.purgeGrams > 0) {
                    setShowExtrasSection(true)
                  }
                }}
                onPreviewSnapshot={(dataUrl) =>
                  setParsedFile((prev) => (prev ? { ...prev, previewDataUrl: dataUrl } : prev))
                }
                onClear={() => setParsedFile(null)}
              />

              {/* Mobile-only quick share to PC */}
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#DFE8E5] bg-white/80 px-3.5 py-2.5 lg:hidden dark:border-[#242E36] dark:bg-[#151B20]/80">
                <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                  <Laptop className="h-4 w-4 shrink-0 text-[#0E8A63] dark:text-[#22C58B]" />
                  <span className="truncate">{str.sendToPcTitle}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void handleSendToPc()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#D9F3E8] px-3 py-1.5 text-xs font-bold text-[#0E8A63] transition active:scale-95 dark:bg-[#103327] dark:text-[#22C58B]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>{str.sendToPcBtn}</span>
                </button>
              </div>

              {/* Project & Client info (collapsible to keep first screen clean) */}
              <section className="glass-card rounded-2xl px-4 py-3 transition-colors hover:border-[#0E8A63]/35 sm:px-5 dark:hover:border-[#22C58B]/35">
                <button
                  type="button"
                  onClick={() => setShowOrderDetails((v) => !v)}
                  aria-expanded={showOrderDetails}
                  className="flex w-full items-center justify-between gap-2 text-left"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="text-xs font-bold text-[#101B18] dark:text-[#F2F6F5]">
                      {extrasStr.orderDetailsToggle}
                    </span>
                    <span className="truncate text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
                      {projectName.trim() || clientName.trim() || quantity > 1
                        ? [
                            projectName.trim(),
                            clientName.trim(),
                            quantity > 1 ? `×${quantity}` : ""
                          ]
                            .filter(Boolean)
                            .join(" · ")
                        : extrasStr.orderDetailsSummaryEmpty}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#5D6F6A] transition-transform duration-200 dark:text-[#93A3AE] ${
                      showOrderDetails ? "rotate-180 text-[#0E8A63] dark:text-[#22C58B]" : ""
                    }`}
                  />
                </button>

                {showOrderDetails && (
                  <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[#DFE8E5] pt-3 sm:grid-cols-12 dark:border-[#242E36]">
                    <div className={quantity > 1 ? "col-span-2 sm:col-span-5" : "col-span-2 sm:col-span-6"}>
                      <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                        {str.projectNameLabel}
                      </label>
                      <input
                        type="text"
                        maxLength={80}
                        value={projectName}
                        onChange={(e) => setProjectName(e.target.value)}
                        placeholder={str.projectNamePlaceholder}
                        className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
                      />
                    </div>
                    <div className={`ym-hide-content ${quantity > 1 ? "col-span-2 sm:col-span-3" : "col-span-1 sm:col-span-4"}`}>
                      <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                        {str.clientNameLabel}
                      </label>
                      <input
                        type="text"
                        maxLength={60}
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder={str.clientNamePlaceholder}
                        className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
                      />
                    </div>
                    {quantity > 1 && (
                      <div className="col-span-1 sm:col-span-2">
                        <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                          {str.parallelPrintersLabel}
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={3}
                          value={parallelPrintersInput}
                          onChange={(e) =>
                            setParallelPrintersInput(
                              sanitizeNumericInput(e.target.value, CALC_LIMITS.maxParallelPrinters, false)
                            )
                          }
                          className="w-full rounded-xl border border-[#0E8A63]/50 bg-[#F3F6F5] px-3 py-2 text-sm font-semibold outline-none focus:border-[#0E8A63] dark:border-[#22C58B]/50 dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
                        />
                      </div>
                    )}
                    <div className="col-span-1 sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                        {str.quantityLabel}
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={quantityInput}
                        onChange={(e) => setQuantityInput(sanitizeNumericInput(e.target.value, CALC_LIMITS.maxQuantity, false))}
                        className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm font-semibold outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* Unified Material + Print Time & Printer Card */}
              <section className="glass-card rounded-2xl p-4 transition-colors hover:border-[#0E8A63]/35 sm:p-5 dark:hover:border-[#22C58B]/35">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-[#101B18] dark:text-[#F2F6F5]">
                    <Package className="h-4 w-4 text-[#0E8A63] dark:text-[#22C58B]" />
                    <span>{str.materialGroup}</span>
                  </h2>
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#D9F3E8] px-2.5 py-1 text-xs font-semibold text-[#0E8A63] transition hover:opacity-90 dark:bg-[#103327] dark:text-[#22C58B]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {str.addAnotherMaterial}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                      {str.selectMat}
                    </label>
                    <CustomSelect
                      value={selectedFilamentId}
                      options={materialSelectOptions}
                      onChange={setSelectedFilamentId}
                      ariaLabel={str.selectMat}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                      {str.pricePerUnit} ({settings.currencySymbol})
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      maxLength={10}
                      disabled={Boolean(activeFilament)}
                      value={activeFilament ? String(activeFilament.cost) : customCostPerKg}
                      onChange={(e) => setCustomCostPerKg(sanitizeNumericInput(e.target.value, CALC_LIMITS.maxCostPerKg))}
                      className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none disabled:opacity-60 focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                      {str.weight}
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      maxLength={9}
                      value={weightInput}
                      onChange={(e) => setWeightInput(sanitizeNumericInput(e.target.value, CALC_LIMITS.maxWeightGrams))}
                      placeholder="0"
                      className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm font-semibold outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
                    />
                  </div>
                </div>

                {cart.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-[#DFE8E5] pt-3 dark:border-[#242E36]">
                    <div className="text-xs font-semibold text-[#5D6F6A] dark:text-[#93A3AE]">
                      {str.addedMaterialsLabel}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {cart.map((entry) => (
                        <span
                          key={entry.id}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#DFE8E5] bg-[#F3F6F5] px-3 py-1.5 text-xs font-medium dark:border-[#323E48] dark:bg-[#1C242B]"
                        >
                          <MaterialSwatchIcon type={entry.type ?? printType} color={entry.color} size="sm" />
                          <span>
                            {entry.info}: <strong>{formatCompactNumber(entry.weight)}{str.gramsShort}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveCartItem(entry.id)}
                            aria-label="Remove material"
                            className="text-[#5D6F6A] hover:text-[#DC2626] dark:text-[#93A3AE] dark:hover:text-[#F87171]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-4 border-t border-[#DFE8E5] pt-4 dark:border-[#242E36]">
                  <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#101B18] dark:text-[#F2F6F5]">
                    <PrinterIcon className="h-4 w-4 text-[#0E8A63] dark:text-[#22C58B]" />
                    <span>{str.orderParamsTitle}</span>
                  </h2>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-12">
                    <div className="col-span-1 sm:col-span-3">
                      <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                        {str.printTime} ({str.hoursShort})
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={5}
                        value={hoursInput}
                        onChange={(e) => setHoursInput(sanitizeNumericInput(e.target.value, CALC_LIMITS.maxHours, false))}
                        placeholder="0"
                        className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm font-semibold outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
                      />
                    </div>
                    <div className="col-span-1 sm:col-span-3">
                      <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                        {str.printTime} ({str.minutesShort})
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={minutesInput}
                        onChange={(e) => setMinutesInput(sanitizeNumericInput(e.target.value, CALC_LIMITS.maxMinutes, false))}
                        placeholder="0"
                        className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm font-semibold outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-6">
                      <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                        {str.selectPrinter}
                      </label>
                      <CustomSelect
                        value={selectedPrinterId}
                        options={printerSelectOptions}
                        onChange={setSelectedPrinterId}
                        ariaLabel={str.selectPrinter}
                      />
                    </div>
                  </div>

                  {!activePrinter && (
                    <div className="mt-3 grid grid-cols-3 gap-2.5 border-t border-[#DFE8E5] pt-3 sm:gap-3 dark:border-[#242E36]">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                          {str.power}
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          maxLength={7}
                          value={customWatts}
                          onChange={(e) => setCustomWatts(sanitizeNumericInput(e.target.value, CALC_LIMITS.maxWatts))}
                          className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                          {str.printerPrice} ({settings.currencySymbol})
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          maxLength={10}
                          value={customPrinterCost}
                          onChange={(e) =>
                            setCustomPrinterCost(sanitizeNumericInput(e.target.value, CALC_LIMITS.maxPrinterCost))
                          }
                          className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                          {str.lifespan}
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          maxLength={7}
                          value={customLifespan}
                          onChange={(e) =>
                            setCustomLifespan(sanitizeNumericInput(e.target.value, CALC_LIMITS.maxLifespanHours))
                          }
                          className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* Add-ons (Collapsible Progressive Disclosure) */}
              <section className="glass-card rounded-2xl px-4 py-3.5 transition-colors hover:border-[#0E8A63]/35 sm:px-5 dark:hover:border-[#22C58B]/35">
                <button
                  type="button"
                  onClick={() => setShowExtrasSection((v) => !v)}
                  aria-expanded={showExtrasSection}
                  className="flex w-full items-center justify-between gap-2 text-left"
                >
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-[#0E8A63] dark:text-[#22C58B]" />
                    <h2 className="text-sm font-bold text-[#101B18] dark:text-[#F2F6F5]">{str.extrasTitle}</h2>
                    {activeExtrasCount > 0 && (
                      <span className="rounded-full bg-[#D9F3E8] px-2 py-0.5 text-[11px] font-bold text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
                        {activeExtrasCount} {extrasStr.extrasActiveCount}
                      </span>
                    )}
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#5D6F6A] transition-transform duration-200 dark:text-[#93A3AE] ${
                      showExtrasSection ? "rotate-180 text-[#0E8A63] dark:text-[#22C58B]" : ""
                    }`}
                  />
                </button>

                {showExtrasSection && (
                  <div className="mt-3.5 border-t border-[#DFE8E5] pt-3.5 dark:border-[#242E36]">
                    <div className="flex flex-wrap gap-2">
                  {[
                    { key: "ams", label: str.chipAms, active: showAms, toggle: () => setShowAms((v) => !v) },
                    { key: "labor", label: str.chipLabor, active: showLabor, toggle: () => setShowLabor((v) => !v) },
                    { key: "hw", label: str.chipHardware, active: showHardware, toggle: () => setShowHardware((v) => !v) },
                    { key: "waste", label: str.chipWaste, active: showWaste, toggle: () => setShowWaste((v) => !v) },
                    {
                      key: "fees",
                      label: str.chipFees,
                      active: showFees,
                      toggle: () => {
                        setShowFees((v) => {
                          if (!v) {
                            if (!taxPercentInput && (settings.defaultTaxPercent ?? 0) > 0) {
                              setTaxPercentInput(String(settings.defaultTaxPercent))
                            }
                            if (!platformFeeInput && (settings.defaultPlatformFeePercent ?? 0) > 0) {
                              setPlatformFeeInput(String(settings.defaultPlatformFeePercent))
                            }
                          }
                          return !v
                        })
                      }
                    },
                    {
                      key: "urgency",
                      label: str.chipUrgency,
                      active: showUrgency,
                      toggle: () => {
                        setShowUrgency((v) => {
                          if (!v && urgencyMultiplier === 1) setUrgencyMultiplier(1.25)
                          return !v
                        })
                      }
                    }
                  ].map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      onClick={chip.toggle}
                      className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                        chip.active
                          ? "bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                          : "border border-[#C8D6D1] bg-[#F3F6F5] text-[#5D6F6A] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#93A3AE]"
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                {(showAms || showLabor || showHardware || showWaste || showFees || showUrgency) && (
                  <div className="mt-4 grid items-end gap-3 sm:grid-cols-2">
                    {showAms && (
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                          {str.purgeLabel}
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          maxLength={9}
                          value={purgeWeightInput}
                          onChange={(e) =>
                            setPurgeWeightInput(sanitizeNumericInput(e.target.value, CALC_LIMITS.maxWeightGrams))
                          }
                          placeholder="0"
                          className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                        />
                      </div>
                    )}
                    {showLabor && (
                      <div>
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <label className="block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                            {str.laborMinutesLabel}
                          </label>
                          <button
                            type="button"
                            onClick={() => setShowSettings(true)}
                            title={str.settingsTitle}
                            className="cursor-pointer rounded-md px-1 text-[11px] font-semibold leading-none text-[#0E8A63] underline decoration-dotted underline-offset-2 transition hover:bg-[#D9F3E8]/60 dark:text-[#22C58B] dark:hover:bg-[#103327]"
                          >
                            {formatMoney(settings.laborRate, settings.currencySymbol)}{str.perHourShort}
                          </button>
                        </div>
                        <input
                          type="text"
                          inputMode="decimal"
                          maxLength={6}
                          value={laborMinutesInput}
                          onChange={(e) =>
                            setLaborMinutesInput(sanitizeNumericInput(e.target.value, CALC_LIMITS.maxLaborMinutes))
                          }
                          placeholder="15"
                          className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                        />
                      </div>
                    )}
                    {showHardware && (
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                          {str.hardwareLabel} ({settings.currencySymbol})
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          maxLength={10}
                          value={hardwareCostInput}
                          onChange={(e) =>
                            setHardwareCostInput(sanitizeNumericInput(e.target.value, CALC_LIMITS.maxHardwareCost))
                          }
                          placeholder="0"
                          className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                        />
                      </div>
                    )}
                    {showWaste && (
                      <div>
                        <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                          {str.wasteLabel}
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          maxLength={5}
                          value={wastePercentInput}
                          onChange={(e) =>
                            setWastePercentInput(sanitizeNumericInput(e.target.value, CALC_LIMITS.maxWastePercent))
                          }
                          placeholder="5"
                          className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                        />
                      </div>
                    )}
                    {showFees && (
                      <>
                        <div>
                          <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                            {str.taxPercentLabel}
                          </label>
                          <input
                            type="text"
                            inputMode="decimal"
                            maxLength={5}
                            value={taxPercentInput}
                            onChange={(e) =>
                              setTaxPercentInput(sanitizeNumericInput(e.target.value, CALC_LIMITS.maxTaxPercent))
                            }
                            placeholder="6"
                            className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                          />
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {TAX_PRESETS.map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setTaxPercentInput(String(preset))}
                                className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold transition active:scale-95 ${
                                  parseNumberInput(taxPercentInput) === preset && taxPercentInput !== ""
                                    ? "bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                                    : "border border-[#C8D6D1] bg-[#F3F6F5] text-[#5D6F6A] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#93A3AE]"
                                }`}
                              >
                                {preset}%
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                            {str.platformFeePercentLabel}
                          </label>
                          <input
                            type="text"
                            inputMode="decimal"
                            maxLength={5}
                            value={platformFeeInput}
                            onChange={(e) =>
                              setPlatformFeeInput(
                                sanitizeNumericInput(e.target.value, CALC_LIMITS.maxPlatformFeePercent)
                              )
                            }
                            placeholder="0"
                            className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                          />
                        </div>
                      </>
                    )}
                    {showUrgency && (
                      <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                          {str.urgencyLabel}
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {[1, 1.25, 1.5, 2].map((mult) => (
                            <button
                              key={mult}
                              type="button"
                              onClick={() => setUrgencyMultiplier(mult)}
                              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                                urgencyMultiplier === mult
                                  ? "bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                                  : "border border-[#C8D6D1] bg-[#F3F6F5] text-[#5D6F6A] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#93A3AE]"
                              }`}
                            >
                              ×{mult}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                  </div>
                )}
              </section>

              {/* Pricing & Discount Card */}
              <section className="glass-card rounded-2xl p-5 transition-colors hover:border-[#0E8A63]/35 dark:hover:border-[#22C58B]/35">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-[#101B18] dark:text-[#F2F6F5]">{str.markupTitle}</h2>
                  <div
                    role="tablist"
                    aria-label={str.markupTitle}
                    className="grid w-full grid-cols-3 rounded-xl border border-[#DFE8E5] bg-[#F3F6F5] p-0.5 sm:w-auto dark:border-[#242E36] dark:bg-[#1C242B]"
                  >
                    {(
                      [
                        { id: "markup", label: str.pricingModeMarkup },
                        { id: "manual_price", label: str.pricingModeManual },
                        { id: "target_profit", label: str.pricingModeTargetProfit }
                      ] as const
                    ).map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        role="tab"
                        aria-selected={pricingMode === mode.id}
                        onClick={() => {
                          if (mode.id === "manual_price" && !manualPriceInput && calc.priceBeforeDiscount > 0) {
                            setManualPriceInput(String(Number(calc.priceBeforeDiscount.toFixed(2))))
                          }
                          if (mode.id === "target_profit" && !targetProfitInput && calc.totalProfit > 0) {
                            setTargetProfitInput(String(Number(calc.totalProfit.toFixed(2))))
                          }
                          setPricingMode(mode.id)
                        }}
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition sm:text-xs ${
                          pricingMode === mode.id
                            ? "bg-[#0E8A63] text-white shadow-xs dark:bg-[#22C58B] dark:text-[#0D1114]"
                            : "text-[#5D6F6A] hover:text-[#101B18] dark:text-[#93A3AE] dark:hover:text-[#F2F6F5]"
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>

                {pricingMode === "markup" && (
                  <>
                    <div className="mb-2 flex items-center justify-end gap-1.5">
                      <input
                        type="text"
                        inputMode="decimal"
                        maxLength={6}
                        value={markupInput}
                        onChange={(e) => setMarkupInput(sanitizeNumericInput(e.target.value, CALC_LIMITS.maxMarkupPercent))}
                        aria-label={str.markupTitle}
                        className="w-20 rounded-lg border border-[#C8D6D1] bg-[#F3F6F5] px-2.5 py-1 text-right text-sm font-bold text-[#0E8A63] outline-none dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#22C58B]"
                      />
                      <span className="text-sm font-bold text-[#5D6F6A] dark:text-[#93A3AE]">%</span>
                    </div>

                    <div className="relative pt-1">
                      <div
                        aria-hidden="true"
                        style={{
                          left: `${(Math.min(400, markupPercent) / 400) * 100}%`,
                          transform: `translateX(-50%) rotate(${markupTilt}deg) scale(${isDraggingMarkup ? 1 : 0.75})`
                        }}
                        className={`pointer-events-none absolute -top-7 rounded-lg bg-[#0E8A63] px-2 py-0.5 text-[11px] font-bold text-white shadow-md transition-all duration-150 ease-out dark:bg-[#22C58B] dark:text-[#0D1114] ${
                          isDraggingMarkup ? "opacity-100" : "opacity-0"
                        }`}
                      >
                        +{Math.round(markupPercent)}%
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={400}
                        step={5}
                        value={Math.min(400, markupPercent)}
                        onPointerDown={() => setIsDraggingMarkup(true)}
                        onPointerUp={() => {
                          setIsDraggingMarkup(false)
                          setMarkupTilt(0)
                        }}
                        onPointerCancel={() => {
                          setIsDraggingMarkup(false)
                          setMarkupTilt(0)
                        }}
                        onBlur={() => {
                          setIsDraggingMarkup(false)
                          setMarkupTilt(0)
                        }}
                        onChange={(e) => handleMarkupSliderChange(e.target.value)}
                        aria-label={str.markupTitle}
                        className="emerald-slider w-full cursor-pointer"
                      />
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {MARKUP_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setMarkupInput(String(preset))}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                            markupPercent === preset
                              ? "bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                              : "border border-[#C8D6D1] bg-[#F3F6F5] text-[#5D6F6A] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#93A3AE]"
                          }`}
                        >
                          +{preset}%
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {pricingMode === "manual_price" && (
                  <div className="mt-1">
                    <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                      {str.manualPriceLabel} ({settings.currencySymbol})
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      maxLength={12}
                      value={manualPriceInput}
                      onChange={(e) =>
                        setManualPriceInput(sanitizeNumericInput(e.target.value, CALC_LIMITS.maxManualPrice))
                      }
                      placeholder="0"
                      className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2.5 text-base font-bold text-[#0E8A63] outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#22C58B] dark:focus:border-[#22C58B]"
                    />
                  </div>
                )}

                {pricingMode === "target_profit" && (
                  <div className="mt-1">
                    <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                      {str.targetProfitLabel} ({settings.currencySymbol})
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      maxLength={12}
                      value={targetProfitInput}
                      onChange={(e) =>
                        setTargetProfitInput(sanitizeNumericInput(e.target.value, CALC_LIMITS.maxTargetProfit))
                      }
                      placeholder="0"
                      className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2.5 text-base font-bold text-[#0E8A63] outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#22C58B] dark:focus:border-[#22C58B]"
                    />
                  </div>
                )}

                {/* Discount row */}
                <div className="mt-4 border-t border-[#DFE8E5] pt-3.5 dark:border-[#242E36]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#5D6F6A] dark:text-[#93A3AE]">
                      {str.discountLabel}
                    </span>
                    <div className="grid grid-cols-3 rounded-xl border border-[#DFE8E5] bg-[#F3F6F5] p-0.5 dark:border-[#242E36] dark:bg-[#1C242B]">
                      {(
                        [
                          { id: "none", label: str.discountNone },
                          { id: "percent", label: str.discountPercent },
                          { id: "fixed", label: `${str.discountFixed} (${settings.currencySymbol})` }
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setDiscountMode(opt.id)
                            if (opt.id === "none") setDiscountInput("")
                          }}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                            discountMode === opt.id
                              ? "bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                              : "text-[#5D6F6A] hover:text-[#101B18] dark:text-[#93A3AE] dark:hover:text-[#F2F6F5]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {discountMode !== "none" && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <div className="relative flex-1 min-w-[140px]">
                        <input
                          type="text"
                          inputMode="decimal"
                          maxLength={10}
                          value={discountInput}
                          onChange={(e) =>
                            setDiscountInput(
                              sanitizeNumericInput(
                                e.target.value,
                                discountMode === "percent" ? 100 : CALC_LIMITS.maxManualPrice
                              )
                            )
                          }
                          placeholder={discountMode === "percent" ? "10" : "0"}
                          aria-label={str.discountLabel}
                          className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-1.5 pr-9 text-sm font-semibold outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
                        />
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#5D6F6A] dark:text-[#93A3AE]">
                          {discountMode === "percent" ? "%" : settings.currencySymbol}
                        </span>
                      </div>
                      {discountMode === "percent" && (
                        <div className="flex flex-wrap gap-1.5">
                          {DISCOUNT_PERCENT_PRESETS.map((pct) => (
                            <button
                              key={pct}
                              type="button"
                              onClick={() => setDiscountInput(String(pct))}
                              className={`rounded-lg px-2 py-1 text-xs font-semibold transition active:scale-95 ${
                                parseNumberInput(discountInput) === pct
                                  ? "bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                                  : "border border-[#C8D6D1] bg-[#F3F6F5] text-[#5D6F6A] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#93A3AE]"
                              }`}
                            >
                              -{pct}%
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* Right Sticky Summary */}
            <div ref={summaryRef} className="scroll-mt-20 space-y-4 lg:sticky lg:top-20 lg:col-span-5 lg:self-start xl:col-span-4">
              <SummarySidebar
                str={str}
                settings={settings}
                projectName={projectName}
                clientName={clientName}
                quantity={quantity}
                parallelPrinters={parallelPrinters}
                type={printType}
                cart={getEffectiveCart()}
                calc={calc}
                wastePercent={wastePercent}
                markupPercent={calc.effectiveMarkupPercent}
                previewDataUrl={parsedFile?.previewDataUrl}
                onSaveOrder={handleSaveOrder}
                onReset={handleReset}
                onCopyShort={() => void handleCopyShort()}
                onCopyFull={() => void handleCopyFull()}
                onCopyPng={() => void handleCopyPng()}
                onCopyQuoteLink={() => void handleCopyQuoteLink()}
                onExportPng={handleExportPng}
                onExportPdf={handleExportPdf}
              />
            </div>
          </div>
        )}

        {activeTab === "materials" && (
          <FilamentsView
            str={str}
            currencySymbol={settings.currencySymbol}
            filaments={filaments}
            onChange={setFilaments}
            onDeleteItem={handleDeleteFilament}
          />
        )}

        {activeTab === "printers" && (
          <PrintersView
            str={str}
            currencySymbol={settings.currencySymbol}
            printers={printers}
            onChange={setPrinters}
            onDeleteItem={handleDeletePrinter}
          />
        )}

        {activeTab === "history" && (
          <HistoryView
            str={str}
            language={settings.language}
            currencySymbol={settings.currencySymbol}
            history={history}
            onStatusChange={handleOrderStatusChange}
            onDeductSpool={handleDeductSpool}
            onLoad={handleLoadHistoryItem}
            onDelete={handleDeleteOrder}
          />
        )}
      </main>

      {activeTab === "calculator" && (
        <div className="mx-auto mt-10 grid max-w-6xl gap-6 px-4 lg:grid-cols-12">
          <div className="lg:col-span-7 xl:col-span-8">
            <SeoFaqSection language={settings.language} />
          </div>
          <div className="lg:col-span-5 xl:col-span-4">
            <ChangelogSection language={settings.language} />
          </div>
        </div>
      )}

      {/* Ecosystem & Developer Footer */}
      <footer className="mx-auto mt-12 max-w-6xl border-t border-[#DFE8E5] px-4 pt-6 dark:border-[#242E36]">
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
          <div className="flex items-center gap-2.5">
            <img src="/logo.jpg" alt="3D Cost & Profit" className="h-7 w-7 rounded-lg object-cover" />
            <span>
              <strong className="text-[#101B18] dark:text-[#F2F6F5]">3D Cost &amp; Profit</strong> · Petr&apos;s Barkun Workshop
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://play.google.com/store/apps/developer?id=Petr%27s+Barkun+Workshop"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#0E8A63] hover:underline dark:text-[#22C58B]"
            >
              <Smartphone className="h-3.5 w-3.5" />
              {str.androidAppLabel}
            </a>
            <a
              href="https://appgallery.huawei.com/app/C120517551"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Huawei AppGallery"
              className="inline-flex items-center gap-1 rounded-lg border border-[#CF0A2C]/30 bg-[#CF0A2C]/10 px-2 py-0.5 font-semibold text-[#CF0A2C] transition hover:border-[#CF0A2C] hover:bg-[#CF0A2C]/15 dark:text-[#FB7185]"
            >
              AppGallery <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="https://www.printables.com/app/BRXJXNn-3d-cost-profit-free-3d-print-cost-calculator-stl-3"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-[#FA6831]/30 bg-[#FA6831]/10 px-2 py-0.5 font-semibold text-[#EA580C] transition hover:border-[#FA6831] hover:bg-[#FA6831]/15 dark:text-[#FB923C]"
            >
              Printables Apps <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="https://t.me/my_3d_print_calc_bot"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Telegram Bot @my_3d_print_calc_bot"
              className="inline-flex items-center gap-1 rounded-lg border border-[#229ED9]/30 bg-[#229ED9]/10 px-2 py-0.5 font-semibold text-[#0284C7] transition hover:border-[#229ED9] hover:bg-[#229ED9]/15 dark:text-[#38BDF8]"
            >
              Telegram Bot <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="https://github.com/peterbarkun1"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#101B18] dark:hover:text-[#F2F6F5]"
            >
              GitHub <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="https://linkedin.com/in/peterbarkun"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#101B18] dark:hover:text-[#F2F6F5]"
            >
              LinkedIn <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="https://behance.net/peterbarkun"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-[#101B18] dark:hover:text-[#F2F6F5]"
            >
              Behance <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="mailto:peterbarkun1@gmail.com"
              className="inline-flex items-center gap-1 hover:text-[#101B18] dark:hover:text-[#F2F6F5]"
            >
              <Mail className="h-3 w-3" /> peterbarkun1@gmail.com
            </a>
            <Link
              href={getSeoCalculatorPath(settings.language)}
              className="font-semibold text-[#0E8A63] hover:underline dark:text-[#22C58B]"
            >
              {str.footerCalculatorsLabel}
            </Link>
            <Link
              href="/partners"
              className="font-semibold text-[#0E8A63] hover:underline dark:text-[#22C58B]"
            >
              {str.footerPartnersLabel}
            </Link>
            <Link href="/privacy" className="hover:text-[#101B18] hover:underline dark:hover:text-[#F2F6F5]">
              Privacy
            </Link>
          </div>
        </div>
      </footer>

      {/* Floating Mobile Price Bar (visible on mobile until main summary card is in view) */}
      {activeTab === "calculator" && (
        <div
          className={`fixed inset-x-3 bottom-[calc(4.65rem+env(safe-area-inset-bottom))] z-30 transition-all duration-250 ease-out md:bottom-4 lg:hidden ${
            isSummaryVisible
              ? "pointer-events-none translate-y-4 opacity-0"
              : "translate-y-0 opacity-100"
          }`}
        >
          <button
            type="button"
            onClick={() => summaryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
            aria-label={str.sellPrice}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#0E8A63]/30 bg-[#0E8A63]/95 px-4 py-2.5 text-left text-white shadow-lg backdrop-blur-md transition active:scale-[0.98] dark:border-[#22C58B]/40 dark:bg-[#10B981]/95 dark:text-[#0D1114]"
          >
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                {str.sellPrice} · {str.profit} +{formatMoney(calc.totalProfit, settings.currencySymbol)}
              </div>
              <div className="text-lg font-extrabold leading-tight">
                <RollingMoney value={calc.totalSellPrice} currencySymbol={settings.currencySymbol} />
              </div>
            </div>
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-black/15">
              <ArrowDown className="h-4 w-4" />
            </span>
          </button>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (Android Material 3 style) */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DFE8E5] bg-white/95 px-2 pt-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden dark:border-[#242E36] dark:bg-[#151B20]/95"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className="flex flex-col items-center justify-center gap-0.5 py-1"
              >
                <span
                  className={`relative flex h-8 w-14 items-center justify-center rounded-full transition-colors ${
                    isActive
                      ? "bg-[#D9F3E8] text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]"
                      : "text-[#5D6F6A] dark:text-[#93A3AE]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span
                  className={`max-w-full truncate text-[11px] font-semibold ${
                    isActive
                      ? "text-[#0E8A63] dark:text-[#22C58B]"
                      : "text-[#5D6F6A] dark:text-[#93A3AE]"
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            )
          })}
        </div>
      </nav>

      {showAuth && (
        <AuthModal
          str={str}
          cloudUserEmail={cloudUserEmail}
          cloudSyncState={cloudSyncState}
          userEntitlement={userEntitlement}
          founderSpots={founderSpots}
          onSignIn={handleSignIn}
          onSignUp={handleSignUp}
          onGoogleSignIn={handleGoogleSignIn}
          onSignOut={handleSignOut}
          onDeleteAccount={handleDeleteAccount}
          onSyncNow={async () => {
            if (cloudUserId) await handleSyncWithCloud(cloudUserId, false)
          }}
          onClose={() => setShowAuth(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          str={str}
          settings={settings}
          onChange={handleSettingsChange}
          onClose={() => setShowSettings(false)}
          onExportBackup={handleExportBackup}
          onImportBackup={(file) => void handleImportBackup(file)}
        />
      )}

      <UndoToast toast={toast} onDismiss={handleDismissToast} />
    </div>
  )
}

export default HomePage
