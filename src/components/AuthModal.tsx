"use client"

import { useEffect, useState } from "react"
import type { FormEvent } from "react"
import Link from "next/link"
import { Award, Cloud, CloudOff, Gift, LogOut, RefreshCw, Trash2, X } from "lucide-react"
import type { FounderSpotsStatus, UserEntitlement } from "@/types/calculator"
import { buildFounderLifetimeBadge, buildFounderPromoBadge } from "@/lib/badges"
import type { AppStrings } from "@/lib/i18n"
import { isCloudSyncConfigured } from "@/lib/supabaseClient"
import { BadgePopover } from "@/components/BadgePopover"

export type CloudSyncState = "local" | "syncing" | "synced"

interface AuthModalProps {
  str: AppStrings
  cloudUserEmail: string | null
  cloudSyncState: CloudSyncState
  userEntitlement?: UserEntitlement | null
  founderSpots?: FounderSpotsStatus | null
  onSignIn: (email: string, password: string) => Promise<string | null>
  onSignUp: (email: string, password: string) => Promise<string | null>
  onGoogleSignIn: () => Promise<string | null>
  onSignOut: () => Promise<void>
  onDeleteAccount: () => Promise<string | null>
  onSyncNow: () => Promise<void>
  onClose: () => void
}

export const AuthModal = ({
  str,
  cloudUserEmail,
  cloudSyncState,
  userEntitlement,
  founderSpots,
  onSignIn,
  onSignUp,
  onGoogleSignIn,
  onSignOut,
  onDeleteAccount,
  onSyncNow,
  onClose
}: AuthModalProps) => {
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin")
  const [emailInput, setEmailInput] = useState("")
  const [passwordInput, setPasswordInput] = useState("")
  const [authError, setAuthError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!emailInput.trim() || !passwordInput) return
    setAuthError(null)
    setIsSubmitting(true)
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
      setIsSubmitting(false)
    }
  }

  const handleGoogleClick = async () => {
    setAuthError(null)
    setIsSubmitting(true)
    try {
      const err = await onGoogleSignIn()
      if (err) setAuthError(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteClick = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    setAuthError(null)
    setIsSubmitting(true)
    try {
      const err = await onDeleteAccount()
      if (err) {
        setAuthError(err)
      } else {
        setConfirmDelete(false)
        onClose()
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={str.cloudSyncSection}
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#DFE8E5] bg-white shadow-xl dark:border-[#242E36] dark:bg-[#151B20]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#DFE8E5] px-5 py-4 dark:border-[#242E36]">
          <div className="flex items-center gap-2.5 min-w-0">
            <img src="/logo.jpg" alt="3D Cost & Profit" className="h-7 w-7 shrink-0 rounded-lg object-cover" />
            <h2 className="truncate text-base font-extrabold text-[#101B18] dark:text-[#F2F6F5]">
              {cloudUserEmail ? str.cloudStatusSynced : authMode === "signin" ? str.cloudTabSignIn : str.cloudTabSignUp}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-xl p-1.5 text-[#5D6F6A] transition hover:bg-[#ECF2F0] dark:text-[#93A3AE] dark:hover:bg-[#1C242B]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5D6F6A] dark:text-[#93A3AE]">
              {str.cloudSyncSection}
            </span>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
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
            <div className="space-y-4">
              <div className="rounded-xl bg-[#F3F6F5] p-3.5 dark:bg-[#1C242B]">
                <div className="ym-hide-content truncate text-sm font-bold text-[#101B18] dark:text-[#F2F6F5]">
                  {cloudUserEmail}
                </div>
                <div className="mt-0.5 text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
                  {str.cloudStatusSynced}
                </div>
                {userEntitlement?.plan === "founder_lifetime" && (
                  <div className="mt-2.5">
                    <BadgePopover
                      align="left"
                      badge={buildFounderLifetimeBadge(str, userEntitlement.founderNumber)}
                    >
                      <div
                        tabIndex={0}
                        aria-label={str.founderBadgeLabel.replace(
                          "{num}",
                          String(userEntitlement.founderNumber ?? "1")
                        )}
                        className="inline-flex cursor-help items-center gap-1.5 rounded-lg border border-[#0E8A63]/30 bg-[#D9F3E8] px-2.5 py-1 text-xs font-extrabold text-[#0E8A63] outline-none focus-visible:ring-2 focus-visible:ring-[#0E8A63] dark:border-[#22C58B]/30 dark:bg-[#103327] dark:text-[#22C58B]"
                      >
                        <Award className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {str.founderBadgeLabel.replace("{num}", String(userEntitlement.founderNumber ?? "1"))}
                        </span>
                      </div>
                    </BadgePopover>
                  </div>
                )}
                {(userEntitlement?.plan === "shop_pro" || userEntitlement?.plan === "maker_pro") && (
                  <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-[#0E8A63]/30 bg-[#D9F3E8] px-2.5 py-1 text-xs font-extrabold text-[#0E8A63] dark:border-[#22C58B]/30 dark:bg-[#103327] dark:text-[#22C58B]">
                    <Award className="h-3.5 w-3.5 shrink-0" />
                    <span>{userEntitlement.plan === "shop_pro" ? "Shop Pro" : "Maker Pro"}</span>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void onSyncNow()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0E8A63] px-3 py-2.5 text-xs font-semibold text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${cloudSyncState === "syncing" ? "animate-spin" : ""}`} />
                  {str.cloudSyncNowBtn}
                </button>
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C8D6D1] bg-white px-3 py-2.5 text-xs font-semibold text-[#5D6F6A] hover:text-[#DC2626] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#93A3AE]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {str.cloudSignOutBtn}
                </button>
              </div>

              <div className="border-t border-[#DFE8E5] pt-3 dark:border-[#242E36]">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void handleDeleteClick()}
                  className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    confirmDelete
                      ? "bg-[#DC2626] text-white"
                      : "text-[#DC2626] hover:bg-red-500/10 dark:text-[#F87171]"
                  }`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {confirmDelete ? "Confirm permanent deletion" : "Delete account & cloud data"}
                </button>
                {authError && (
                  <p className="mt-2 text-center text-xs font-medium text-[#DC2626] dark:text-[#F87171]">{authError}</p>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {founderSpots && founderSpots.remaining > 0 && (
                <BadgePopover
                  align="left"
                  badge={buildFounderPromoBadge(str, founderSpots.remaining, founderSpots.total)}
                >
                  <div
                    tabIndex={0}
                    aria-label={str.founderPromoTitle}
                    className="w-full cursor-help rounded-xl border border-[#0E8A63]/30 bg-[#D9F3E8]/65 p-3 outline-none focus-visible:ring-2 focus-visible:ring-[#0E8A63] dark:border-[#22C58B]/30 dark:bg-[#103327]/75"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0E8A63] dark:text-[#22C58B]">
                      <Gift className="h-3.5 w-3.5 shrink-0" />
                      <span>{str.founderPromoTitle}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#101B18] dark:text-[#E2ECE9]">
                      {str.founderSpotsRemaining
                        .replace("{remaining}", String(founderSpots.remaining))
                        .replace("{total}", String(founderSpots.total))}
                    </p>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/70 dark:bg-[#0D1114]/70">
                      <div
                        className="h-full rounded-full bg-[#0E8A63] transition-all dark:bg-[#22C58B]"
                        style={{
                          width: `${Math.min(100, Math.round((founderSpots.claimed / Math.max(founderSpots.total, 1)) * 100))}%`
                        }}
                      />
                    </div>
                  </div>
                </BadgePopover>
              )}

              <p className="text-xs text-[#5D6F6A] dark:text-[#93A3AE]">{str.cloudSyncDesc}</p>

              <div className="grid grid-cols-2 rounded-xl border border-[#DFE8E5] bg-[#F3F6F5] p-1 dark:border-[#323E48] dark:bg-[#1C242B]">
                {(["signin", "signup"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setAuthMode(mode)
                      setAuthError(null)
                    }}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                      authMode === mode
                        ? "bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                        : "text-[#5D6F6A] dark:text-[#93A3AE]"
                    }`}
                  >
                    {mode === "signin" ? str.cloudTabSignIn : str.cloudTabSignUp}
                  </button>
                ))}
              </div>

              <form onSubmit={(e) => void handleAuthSubmit(e)} className="space-y-3">
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder={str.cloudEmailPlaceholder}
                  className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2.5 text-sm outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder={str.cloudPasswordPlaceholder}
                  className="w-full rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-2.5 text-sm outline-none focus:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:focus:border-[#22C58B]"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-xl bg-[#0E8A63] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60 dark:bg-[#22C58B] dark:text-[#0D1114]"
                >
                  {isSubmitting ? "..." : authMode === "signin" ? str.cloudSignInBtn : str.cloudSignUpBtn}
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
                disabled={isSubmitting}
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

              <p className="text-center text-[11px] text-[#5D6F6A] dark:text-[#93A3AE]">
                <Link href="/privacy" onClick={onClose} className="underline hover:text-[#0E8A63] dark:hover:text-[#22C58B]">
                  Privacy Policy
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
