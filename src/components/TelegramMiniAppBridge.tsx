"use client"

import { useCallback, useEffect } from "react"
import Script from "next/script"

interface TelegramWebApp {
  initData?: string
  ready: () => void
  expand: () => void
  setHeaderColor?: (color: string) => void
  setBackgroundColor?: (color: string) => void
}

interface TelegramWindow extends Window {
  Telegram?: {
    WebApp?: TelegramWebApp
  }
}

const DARK_BG = "#0D1114"
const LIGHT_BG = "#F3F6F5"

const getTelegramWebApp = (): TelegramWebApp | null => {
  if (typeof window === "undefined") return null
  const tg = (window as TelegramWindow).Telegram?.WebApp
  if (!tg || !tg.initData) return null
  return tg
}

const syncTelegramChromeColors = (tg: TelegramWebApp): void => {
  const isDark = document.documentElement.classList.contains("dark")
  const bgColor = isDark ? DARK_BG : LIGHT_BG
  tg.setHeaderColor?.(bgColor)
  tg.setBackgroundColor?.(bgColor)
}

export const TelegramMiniAppBridge = () => {
  const handleTelegramReady = useCallback(() => {
    const tg = getTelegramWebApp()
    if (!tg) return

    tg.ready()
    tg.expand()
    syncTelegramChromeColors(tg)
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
