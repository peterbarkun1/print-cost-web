"use client"

import { useEffect, useState } from "react"
import { Check, RotateCcw, Save, Trash2 } from "lucide-react"

export interface ToastPayload {
  id: number
  message: string
  undoLabel?: string
  onUndo?: () => void
  variant?: "undo" | "save"
  durationMs?: number
}

interface UndoToastProps {
  toast: ToastPayload | null
  onDismiss: (id: number) => void
}

export const UndoToast = ({ toast, onDismiss }: UndoToastProps) => {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (!toast) {
      setIsVisible(false)
      return
    }

    const duration = toast.durationMs ?? (toast.onUndo ? 5000 : 2600)
    const enterFrame = window.requestAnimationFrame(() => setIsVisible(true))

    const exitTimer = window.setTimeout(() => {
      setIsVisible(false)
    }, Math.max(300, duration - 240))

    const removeTimer = window.setTimeout(() => {
      onDismiss(toast.id)
    }, duration)

    return () => {
      window.cancelAnimationFrame(enterFrame)
      window.clearTimeout(exitTimer)
      window.clearTimeout(removeTimer)
    }
  }, [toast, onDismiss])

  if (!toast) return null

  const handleUndoClick = () => {
    toast.onUndo?.()
    setIsVisible(false)
    window.setTimeout(() => onDismiss(toast.id), 180)
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-20 left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 overflow-hidden rounded-2xl border border-[#2A3640] bg-[#12191F] text-white shadow-2xl transition-all duration-200 ease-out md:bottom-6 md:left-auto md:right-6 md:translate-x-0 ${
        isVisible ? "translate-y-0 scale-100 opacity-100" : "translate-y-3 scale-95 opacity-0"
      }`}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          {toast.onUndo && (
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                toast.variant === "save"
                  ? "bg-[#22C58B]/15 text-[#22C58B]"
                  : "bg-red-500/15 text-[#F87171]"
              }`}
            >
              {toast.variant === "save" ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
            </span>
          )}
          <span className="truncate text-sm font-semibold">{toast.message}</span>
        </div>

        {toast.onUndo && toast.undoLabel && (
          <button
            type="button"
            onClick={handleUndoClick}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#22C58B] px-3 py-1.5 text-xs font-extrabold text-[#0D1114] transition hover:bg-[#1EB07B]"
          >
            {toast.variant === "save" ? (
              <Save className="h-3.5 w-3.5" />
            ) : (
              <RotateCcw className="h-3.5 w-3.5" />
            )}
            {toast.undoLabel}
          </button>
        )}
      </div>

      {toast.onUndo && (
        <div className="h-1 w-full bg-white/10">
          <div key={toast.id} className="animate-toast-progress h-full w-full bg-[#22C58B]" />
        </div>
      )}
    </div>
  )
}
