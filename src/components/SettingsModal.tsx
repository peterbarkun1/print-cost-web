"use client"

import { useEffect, useRef, useState } from "react"
import type { ChangeEvent } from "react"
import { AlertCircle, Download, ExternalLink, Mail, Smartphone, Upload, X } from "lucide-react"
import type { LanguageCode, WorkshopSettings } from "@/types/calculator"
import { LANGUAGE_OPTIONS } from "@/lib/i18n"
import type { AppStrings } from "@/lib/i18n"
import { CURRENCY_OPTIONS } from "@/lib/presets"
import { CALC_LIMITS, clampNumber, parseNumberInput } from "@/lib/calculations"
import {
  ALLOWED_LOGO_MIME_TYPES,
  MAX_BACKUP_FILE_BYTES,
  MAX_LOGO_FILE_BYTES,
  sanitizeImageDataUrl
} from "@/lib/security"
import { CustomSelect } from "@/components/CustomSelect"

interface SettingsModalProps {
  str: AppStrings
  settings: WorkshopSettings
  onChange: (next: WorkshopSettings) => void
  onClose: () => void
  onExportBackup: () => void
  onImportBackup: (file: File) => void
}

export const SettingsModal = ({
  str,
  settings,
  onChange,
  onClose,
  onExportBackup,
  onImportBackup
}: SettingsModalProps) => {
  const backupInputRef = useRef<HTMLInputElement | null>(null)
  const logoInputRef = useRef<HTMLInputElement | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    setFileError(null)

    if (!ALLOWED_LOGO_MIME_TYPES.has(file.type)) {
      setFileError(str.workshopLogoFormatError)
      return
    }
    if (file.size > MAX_LOGO_FILE_BYTES) {
      setFileError(str.workshopLogoSizeError)
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== "string") return
      const safeDataUrl = sanitizeImageDataUrl(reader.result)
      if (!safeDataUrl) {
        setFileError(str.workshopLogoFormatError)
        return
      }
      onChange({ ...settings, workshopLogoDataUrl: safeDataUrl })
    }
    reader.readAsDataURL(file)
  }

  const handleBackupUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    setFileError(null)

    if (file.size > MAX_BACKUP_FILE_BYTES) {
      setFileError(str.backupSizeError)
      return
    }
    onImportBackup(file)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={str.settingsTitle}
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#DFE8E5] bg-white shadow-xl dark:border-[#242E36] dark:bg-[#151B20]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fixed Header — never scrolls out of sight */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#DFE8E5] px-5 py-4 dark:border-[#242E36]">
          <h2 className="text-lg font-extrabold text-[#101B18] dark:text-[#F2F6F5]">{str.settingsTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-xl p-1.5 text-[#5D6F6A] transition hover:bg-[#ECF2F0] dark:text-[#93A3AE] dark:hover:bg-[#1C242B]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {/* Appearance & Language */}
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#5D6F6A] dark:text-[#93A3AE]">
              {str.settingsAppearanceSection}
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                  {str.langLabel}
                </label>
                <CustomSelect
                  value={settings.language}
                  options={LANGUAGE_OPTIONS.map((lang) => ({ value: lang.code, label: lang.label }))}
                  onChange={(val) => onChange({ ...settings, language: val as LanguageCode })}
                  ariaLabel={str.langLabel}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                  {str.currencyLabel}
                </label>
                <CustomSelect
                  value={settings.currencySymbol}
                  options={CURRENCY_OPTIONS.map((c) => ({ value: c.symbol, label: c.label }))}
                  onChange={(val) => onChange({ ...settings, currencySymbol: val })}
                  ariaLabel={str.currencyLabel}
                />
              </div>
              <div className="flex items-end">
                <label className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm dark:border-[#323E48] dark:bg-[#1C242B]">
                  <span>{str.darkThemeLabel}</span>
                  <input
                    type="checkbox"
                    checked={settings.isDarkTheme}
                    onChange={(e) => onChange({ ...settings, isDarkTheme: e.target.checked })}
                    className="h-4 w-4 accent-[#0E8A63]"
                  />
                </label>
              </div>
            </div>
          </section>

          {/* Business Defaults */}
          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#5D6F6A] dark:text-[#93A3AE]">
              {str.settingsBusinessSection}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                  {str.priceKwh} ({settings.currencySymbol})
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  maxLength={8}
                  value={String(settings.electricityRate)}
                  onChange={(e) =>
                    onChange({
                      ...settings,
                      electricityRate: clampNumber(parseNumberInput(e.target.value), 0, CALC_LIMITS.maxKwhRate)
                    })
                  }
                  className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                  {str.laborRateLabel} ({settings.currencySymbol}{str.perHourShort})
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  maxLength={9}
                  value={String(settings.laborRate)}
                  onChange={(e) =>
                    onChange({
                      ...settings,
                      laborRate: clampNumber(parseNumberInput(e.target.value), 0, CALC_LIMITS.maxLaborRate)
                    })
                  }
                  className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                  {str.minOrderLabel} ({settings.currencySymbol})
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  maxLength={9}
                  value={String(settings.minOrderPrice ?? 0)}
                  onChange={(e) =>
                    onChange({
                      ...settings,
                      minOrderPrice: clampNumber(parseNumberInput(e.target.value), 0, CALC_LIMITS.maxMinOrderPrice)
                    })
                  }
                  placeholder="0"
                  className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                  {str.roundingLabel}
                </label>
                <CustomSelect
                  value={String(settings.priceRounding ?? 0)}
                  options={[
                    { value: "0", label: str.roundingNone },
                    { value: "1", label: `1 ${settings.currencySymbol}` },
                    { value: "5", label: `5 ${settings.currencySymbol}` },
                    { value: "10", label: `10 ${settings.currencySymbol}` },
                    { value: "50", label: `50 ${settings.currencySymbol}` },
                    { value: "100", label: `100 ${settings.currencySymbol}` }
                  ]}
                  onChange={(val) => onChange({ ...settings, priceRounding: Number(val) || 0 })}
                  ariaLabel={str.roundingLabel}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                  {str.taxPercentLabel}
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  maxLength={5}
                  value={String(settings.defaultTaxPercent ?? 0)}
                  onChange={(e) =>
                    onChange({
                      ...settings,
                      defaultTaxPercent: clampNumber(parseNumberInput(e.target.value), 0, CALC_LIMITS.maxTaxPercent)
                    })
                  }
                  placeholder="0"
                  className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                  {str.platformFeePercentLabel}
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  maxLength={5}
                  value={String(settings.defaultPlatformFeePercent ?? 0)}
                  onChange={(e) =>
                    onChange({
                      ...settings,
                      defaultPlatformFeePercent: clampNumber(
                        parseNumberInput(e.target.value),
                        0,
                        CALC_LIMITS.maxPlatformFeePercent
                      )
                    })
                  }
                  placeholder="0"
                  className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                />
              </div>
            </div>
          </section>

          {/* Workshop Branding */}
          <section className="ym-hide-content">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#5D6F6A] dark:text-[#93A3AE]">
              {str.settingsWorkshopSection}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                  {str.workshopNameLabel}
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={settings.workshopName}
                  onChange={(e) => onChange({ ...settings, workshopName: e.target.value })}
                  placeholder="Barkun 3D Studio"
                  className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                  {str.workshopContactsLabel}
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={settings.workshopContacts}
                  onChange={(e) => onChange({ ...settings, workshopContacts: e.target.value })}
                  placeholder="@my3dworkshop · +375..."
                  className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleLogoUpload}
                className="hidden"
              />
              {settings.workshopLogoDataUrl && (
                <img
                  src={settings.workshopLogoDataUrl}
                  alt="Workshop logo"
                  className="h-11 w-11 rounded-xl border border-[#C8D6D1] object-cover dark:border-[#323E48]"
                />
              )}
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-xs font-semibold text-[#101B18] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5]"
              >
                {str.workshopLogoLabel}
              </button>
              <span className="text-[11px] text-[#5D6F6A] dark:text-[#93A3AE]">
                {str.workshopLogoLimitHint}
              </span>
              {settings.workshopLogoDataUrl && (
                <button
                  type="button"
                  onClick={() => onChange({ ...settings, workshopLogoDataUrl: "" })}
                  className="text-xs font-medium text-[#DC2626] dark:text-[#F87171]"
                >
                  {str.workshopLogoClear}
                </button>
              )}
            </div>

            <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
              <input
                type="checkbox"
                checked={settings.showWatermark}
                onChange={(e) => onChange({ ...settings, showWatermark: e.target.checked })}
                className="h-4 w-4 accent-[#0E8A63]"
              />
              <span>{str.showWatermarkLabel}</span>
            </label>
          </section>

          {/* JSON Backup */}
          <section className="border-t border-[#DFE8E5] pt-4 dark:border-[#242E36]">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#5D6F6A] dark:text-[#93A3AE]">
              {str.settingsBackupSection}
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onExportBackup}
                className="inline-flex items-center gap-2 rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-xs font-semibold text-[#101B18] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5]"
              >
                <Download className="h-3.5 w-3.5" />
                {str.exportJsonBtn}
              </button>
              <input
                ref={backupInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleBackupUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => backupInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-xs font-semibold text-[#101B18] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5]"
              >
                <Upload className="h-3.5 w-3.5" />
                {str.importJsonBtn}
              </button>
              <span className="self-center text-[11px] text-[#5D6F6A] dark:text-[#93A3AE]">
                {str.backupLimitHint}
              </span>
            </div>
            {fileError && (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-red-500/10 px-3 py-2 text-xs text-[#DC2626] dark:text-[#F87171]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{fileError}</span>
              </div>
            )}
          </section>

          {/* Developer & Ecosystem */}
          <section className="border-t border-[#DFE8E5] pt-4 dark:border-[#242E36]">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#5D6F6A] dark:text-[#93A3AE]">
              {str.developerTitle}
            </h3>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F3F6F5] p-3 dark:bg-[#1C242B]">
              <div className="flex items-center gap-3">
                <img src="/logo.jpg" alt="3D Cost & Profit" className="h-10 w-10 rounded-xl object-cover" />
                <div>
                  <div className="text-sm font-bold text-[#101B18] dark:text-[#F2F6F5]">Peter Barkun</div>
                  <div className="text-xs text-[#5D6F6A] dark:text-[#93A3AE]">Petr&apos;s Barkun Workshop</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href="https://play.google.com/store/apps/developer?id=Petr%27s+Barkun+Workshop"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E8A63] px-2.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 dark:bg-[#22C58B] dark:text-[#0D1114]"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  Google Play
                </a>
                <a
                  href="https://appgallery.huawei.com/app/C120517551"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Huawei AppGallery"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#CF0A2C]/40 bg-[#CF0A2C]/10 px-2.5 py-1.5 text-xs font-semibold text-[#CF0A2C] transition hover:border-[#CF0A2C] hover:bg-[#CF0A2C]/15 dark:text-[#FB7185]"
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  AppGallery
                </a>
                <a
                  href="https://github.com/peterbarkun1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#C8D6D1] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#101B18] dark:border-[#323E48] dark:bg-[#151B20] dark:text-[#F2F6F5]"
                >
                  GitHub <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="https://linkedin.com/in/peterbarkun"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#C8D6D1] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#101B18] dark:border-[#323E48] dark:bg-[#151B20] dark:text-[#F2F6F5]"
                >
                  LinkedIn <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="https://behance.net/peterbarkun"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#C8D6D1] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#101B18] dark:border-[#323E48] dark:bg-[#151B20] dark:text-[#F2F6F5]"
                >
                  Behance <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="mailto:peterbarkun1@gmail.com"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#C8D6D1] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#101B18] dark:border-[#323E48] dark:bg-[#151B20] dark:text-[#F2F6F5]"
                >
                  <Mail className="h-3 w-3" /> Email
                </a>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
