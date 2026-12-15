"use client"

import { useEffect, useState } from "react"

export const useLocalStorage = <T,>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void, boolean] => {
  const [storedValue, setStoredValue] = useState<T>(initialValue)
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key)
      if (raw !== null) {
        setStoredValue(JSON.parse(raw) as T)
      }
    } catch {
      // Fallback to initialValue if storage is unavailable or corrupted
    } finally {
      setIsHydrated(true)
    }
  }, [key])

  const setValue = (value: T | ((prev: T) => T)) => {
    setStoredValue((prev) => {
      const next = typeof value === "function" ? (value as (p: T) => T)(prev) : value
      try {
        window.localStorage.setItem(key, JSON.stringify(next))
      } catch {
        // Ignore quota errors
      }
      return next
    })
  }

  return [storedValue, setValue, isHydrated]
}
