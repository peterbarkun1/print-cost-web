"use client"

import { useRef, useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { Cloud, CloudOff, Download, ExternalLink, LogOut, Mail, RefreshCw, Smartphone, Upload, X } from "lucide-react"
import type { LanguageCode, WorkshopSettings } from "@/types/calculator"
import { LANGUAGE_OPTIONS } from "@/lib/i18n"
import type { AppStrings } from "@/lib/i18n"
import { CURRENCY_OPTIONS } from "@/lib/presets"
import { parseNumberInput } from "@/lib/calculations"
import { isCloudSyncConfigured } from "@/lib/supabaseClient"

export type CloudSyncState = "local" | "syncing" | "synced"

interface SettingsModalProps {
  str: AppStrings
  settings: WorkshopSettings
  cloudUserEmail: string | null
  cloudSyncState: CloudSyncState
  onSignIn: (email: string, password: string) => Promise<string | null>
  onSignUp: (email: string, password: string) => Promise<string | null>
  onGoogleSignIn: () => Promise<string | null>
  onSignOut: () => Promise<void>
  onSyncNow: () => Promise<void>
  onChange: (next: WorkshopSettings) => void
  onClose: () => void
  onExportBackup: () => void
  onImportBackup: (file: File) => void
}

export const SettingsModal = ({
  str,
  settings,
  cloudUserEmail,
  cloudSyncState,
  onSignIn,
  onSignUp,
  onGoogleSignIn,
  onSignOut,
  onSyncNow,
  onChange,
  onClose,
  onExportBackup,
  onImportBackup
}: SettingsModalProps) => {
  const backupInputRef = useRef<HTMLInputElement | null>(null)
  const logoInputRef = useRef<HTMLInputElement | null>(null)
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin")
  const [emailInput, setEmailInput] = useState("")
  const [passwordInput, setPasswordInput] = useState("")
  const [authError, setAuthError] = useState<string | null>(null)
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false)

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!emailInput.trim() || !passwordInput) return
    setAuthError(null)
    setIsSubmittingAuth(true)
    try {
      const err =
        authMode === "signin"
          ? await onSignIn(emailInput.trim(), passwordInput)
          : await onSignUp(emailInput.trim(), passwordInput)
      if (err) {
        setAuthError(err)
      } else {
        setPasswordInput("")
      }
    } finally {
      setIsSubmittingAuth(false)
    }
  }

  const handleGoogleClick = async () => {
    setAuthError(null)
    setIsSubmittingAuth(true)
    try {
      const err = await onGoogleSignIn()
      if (err) setAuthError(err)
    } finally {
      setIsSubmittingAuth(false)
    }
  }

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange({ ...settings, workshopLogoDataUrl: reader.result })
      }
    }
    reader.readAsDataURL(file)
    e.target.value = ""
  }

  const handleBackupUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    onImportBackup(file)
    e.target.value = ""
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={str.settingsTitle}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#DFE8E5] bg-white p-6 shadow-xl dark:border-[#242E36] dark:bg-[#151B20]">
        <div className="flex items-center justify-between border-b border-[#DFE8E5] pb-4 dark:border-[#242E36]">
          <h2 className="text-lg font-extrabold text-[#101B18] dark:text-[#F2F6F5]">{str.settingsTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-xl p-1.5 text-[#5D6F6A] hover:bg-[#ECF2F0] dark:text-[#93A3AE] dark:hover:bg-[#1C242B]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-6">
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
                <select
                  value={settings.language}
                  onChange={(e) => onChange({ ...settings, language: e.target.value as LanguageCode })}
                  className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                >
                  {LANGUAGE_OPTIONS.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                  {str.currencyLabel}
                </label>
                <select
                  value={settings.currencySymbol}
                  onChange={(e) => onChange({ ...settings, currencySymbol: e.target.value })}
                  className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                >
                  {CURRENCY_OPTIONS.map((c) => (
                    <option key={c.symbol} value={c.symbol}>
                      {c.label}
                    </option>
                  ))}
                </select>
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
                  value={String(settings.electricityRate)}
                  onChange={(e) => onChange({ ...settings, electricityRate: parseNumberInput(e.target.value) })}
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
                  value={String(settings.laborRate)}
                  onChange={(e) => onChange({ ...settings, laborRate: parseNumberInput(e.target.value) })}
                  className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none dark:border-[#323E48] dark:bg-[#1C242B]"
                />
              </div>
            </div>
          </section>

          {/* Workshop Branding */}
          <section>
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
                accept="image/png,image/jpeg,image/svg+xml,image/webp"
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

          {/* Cloud Sync (Cross-Platform) */}
          <section className="border-t border-[#DFE8E5] pt-4 dark:border-[#242E36]">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#5D6F6A] dark:text-[#93A3AE]">
                {str.cloudSyncSection}
              </h3>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  cloudSyncState === "synced"
                    ? "bg-emerald-500/15 text-[#0E8A63] dark:text-[#22C58B]"
                    : cloudSyncState === "syncing"
                      ? "bg-sky-500/15 text-sky-700 dark:text-sky-300"
                      : "bg-slate-500/15 text-[#5D6F6A] dark:text-[#93A3AE]"
                }`}
              >
                {cloudSyncState === "local" ? <CloudOff className="h-3 w-3" /> : <Cloud className="h-3 w-3" />}
                {cloudSyncState === "synced"
                  ? str.cloudStatusSynced
                  : cloudSyncState === "syncing"
                    ? str.cloudStatusSyncing
                    : str.cloudStatusLocal}
              </span>
            </div>

            {!isCloudSyncConfigured ? (
              <div className="rounded-xl border border-dashed border-[#C8D6D1] bg-[#F3F6F5]/60 p-3 text-xs text-[#5D6F6A] dark:border-[#323E48] dark:bg-[#1C242B]/50 dark:text-[#93A3AE]">
                {str.cloudNotConfiguredHint}
              </div>
            ) : cloudUserEmail ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F3F6F5] p-3 dark:bg-[#1C242B]">
                <div className="text-xs">
                  <div className="font-bold text-[#101B18] dark:text-[#F2F6F5]">{cloudUserEmail}</div>
                  <div className="text-[#5D6F6A] dark:text-[#93A3AE]">{str.cloudStatusSynced}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void onSyncNow()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E8A63] px-3 py-1.5 text-xs font-semibold text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${cloudSyncState === "syncing" ? "animate-spin" : ""}`} />
                    {str.cloudSyncNowBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => void onSignOut()}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#C8D6D1] bg-white px-3 py-1.5 text-xs font-semibold text-[#5D6F6A] hover:text-[#DC2626] dark:border-[#323E48] dark:bg-[#151B20] dark:text-[#93A3AE]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {str.cloudSignOutBtn}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-[#5D6F6A] dark:text-[#93A3AE]">{str.cloudSyncDesc}</p>
                <div className="inline-flex rounded-xl border border-[#DFE8E5] bg-[#F3F6F5] p-0.5 dark:border-[#323E48] dark:bg-[#1C242B]">
                  {(["signin", "signup"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setAuthMode(mode)
                        setAuthError(null)
                      }}
                      className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                        authMode === mode
                          ? "bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                          : "text-[#5D6F6A] dark:text-[#93A3AE]"
                      }`}
                    >
                      {mode === "signin" ? str.cloudTabSignIn : str.cloudTabSignUp}
                    </button>
                  ))}
                </div>
                <form onSubmit={(e) => void handleAuthSubmit(e)} className="grid gap-2 sm:grid-cols-12">
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder={str.cloudEmailPlaceholder}
                    className="rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none focus:border-[#0E8A63] sm:col-span-5 dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder={str.cloudPasswordPlaceholder}
                    className="rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2 text-sm outline-none focus:border-[#0E8A63] sm:col-span-4 dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
                  />
                  <button
                    type="submit"
                    disabled={isSubmittingAuth}
                    className="rounded-xl bg-[#0E8A63] px-3 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-60 sm:col-span-3 dark:bg-[#22C58B] dark:text-[#0D1114]"
                  >
                    {isSubmittingAuth ? "..." : authMode === "signin" ? str.cloudSignInBtn : str.cloudSignUpBtn}
                  </button>
                </form>
                {authError && (
                  <p className="text-xs font-medium text-[#DC2626] dark:text-[#F87171]">{authError}</p>
                )}
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#DFE8E5] dark:bg-[#242E36]" />
                  <span className="text-[11px] font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
                    {str.cloudOrDivider}
                  </span>
                  <div className="h-px flex-1 bg-[#DFE8E5] dark:bg-[#242E36]" />
                </div>
                <button
                  type="button"
                  disabled={isSubmittingAuth}
                  onClick={() => void handleGoogleClick()}
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#C8D6D1] bg-white px-4 py-2.5 text-xs font-semibold text-[#101B18] transition hover:bg-[#F3F6F5] disabled:opacity-60 dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5] dark:hover:bg-[#212A32]"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.29A7.22 7.22 0 0 1 4.9 12c0-.79.14-1.57.38-2.29V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
                    />
                  </svg>
                  {str.cloudGoogleBtn}
                </button>
              </div>
            )}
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
            </div>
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
