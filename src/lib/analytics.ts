import { track } from "@vercel/analytics"

type EventParams = Record<string, string | number | boolean>

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    ym?: (id: number, action: string, target: string, params?: EventParams) => void
  }
}

export const trackEvent = (eventName: string, params?: EventParams): void => {
  if (typeof window === "undefined") return

  try {
    track(eventName, params)
  } catch {
    // Ignore analytics errors
  }

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params ?? {})
    }
  } catch {
    // Ignore GA errors
  }

  try {
    const ymId = Number(process.env.NEXT_PUBLIC_YM_ID)
    if (ymId && typeof window.ym === "function") {
      window.ym(ymId, "reachGoal", eventName, params)
    }
  } catch {
    // Ignore Yandex Metrika errors
  }
}
