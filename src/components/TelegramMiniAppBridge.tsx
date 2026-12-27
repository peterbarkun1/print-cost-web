"use client"

import { useCallback, useEffect, useRef } from "react"
import Script from "next/script"
import { trackEvent } from "@/lib/analytics"

interface TelegramHapticFeedback {
  impactOccurred?: (style: "light" | "medium" | "heavy") => void
  notificationOccurred?: (type: "error" | "success" | "warning") => void
}

interface TelegramWebApp {
  initData?: string
  platform?: string
  ready: () => void
  expand: () => void
  setHeaderColor?: (color: string) => void
  setBackgroundColor?: (color: string) => void
  openTelegramLink?: (url: string) => void
  HapticFeedback?: TelegramHapticFeedback
}

interface TelegramWindow extends Window {
  Telegram?: {
    WebApp?: TelegramWebApp
  }
}

const DARK_BG = "#0D1114"
const LIGHT_BG = "#F3F6F5"
const SESSION_TRACK_KEY = "pcc_tg_miniapp_tracked"

const getTelegramWebApp = (): TelegramWebApp | null => {
  if (typeof window === "undefined") return null
  const tg = (window as TelegramWindow).Telegram?.WebApp
  if (!tg || !tg.initData) return null
  return tg
}

export const isTelegramMiniApp = (): boolean => Boolean(getTelegramWebApp())

export const triggerTelegramHaptic = (kind: "light" | "success" = "light"): void => {
  const tg = getTelegramWebApp()
  if (!tg?.HapticFeedback) return
  try {
    if (kind === "success") {
      tg.HapticFeedback.notificationOccurred?.("success")
    } else {
      tg.HapticFeedback.impactOccurred?.("light")
    }
  } catch {
    // Ignore haptic errors on desktop clients
  }
}

export const shareQuoteViaTelegram = (url: string, text: string): boolean => {
  const tg = getTelegramWebApp()
  if (!tg?.openTelegramLink) return false
  try {
    const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
    tg.openTelegramLink(shareUrl)
    return true
  } catch {
    return false
  }
}

const syncTelegramChromeColors = (tg: TelegramWebApp): void => {
  const isDark = document.documentElement.classList.contains("dark")
  const bgColor = isDark ? DARK_BG : LIGHT_BG
  tg.setHeaderColor?.(bgColor)
  tg.setBackgroundColor?.(bgColor)
}

export const TelegramMiniAppBridge = () => {
  const hasTrackedRef = useRef(false)

  const handleTelegramReady = useCallback(() => {
    const tg = getTelegramWebApp()
    if (!tg) return

    tg.ready()
    tg.expand()
    syncTelegramChromeColors(tg)

    if (hasTrackedRef.current) return
    hasTrackedRef.current = true

    try {
      if (window.sessionStorage.getItem(SESSION_TRACK_KEY) === "1") return
      window.sessionStorage.setItem(SESSION_TRACK_KEY, "1")
    } catch {
      // Proceed even if sessionStorage is restricted
    }

    trackEvent("telegram_miniapp_opened", {
      platform: tg.platform ?? "unknown"
    })
  }, [])

  useEffect(() => {
    handleTelegramReady()

    const observer = new MutationObserver(() => {
      const tg = getTelegramWebApp()
      if (!tg) return
      syncTelegramChromeColors(tg)
    })

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"]
    })

    return () => {
      observer.disconnect()
    }
  }, [handleTelegramReady])

  return (
    <Script
      src="https://telegram.org/js/telegram-web-app.js"
      strategy="afterInteractive"
      onLoad={handleTelegramReady}
    />
  )
}
