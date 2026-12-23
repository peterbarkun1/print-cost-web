"use client"

import { useEffect, useId, useRef, useState } from "react"
import type { KeyboardEvent, ReactNode } from "react"
import { Sparkles } from "lucide-react"
import type { BadgeDescriptor } from "@/lib/badges"

interface BadgePopoverProps {
  badge: BadgeDescriptor
  align?: "left" | "right"
  onClick?: () => void
  children: ReactNode
}

export const BadgePopover = ({
  badge,
  align = "right",
  onClick,
  children
}: BadgePopoverProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const tooltipId = useId()

  useEffect(() => {
    if (!isOpen) return
    const handleOutsidePointer = (event: MouseEvent | TouchEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleOutsidePointer)
    document.addEventListener("touchstart", handleOutsidePointer)
    return () => {
      document.removeEventListener("mousedown", handleOutsidePointer)
      document.removeEventListener("touchstart", handleOutsidePointer)
    }
  }, [isOpen])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      setIsOpen(false)
      return
    }
    if ((event.key === "Enter" || event.key === " ") && onClick) {
      event.preventDefault()
      onClick()
    }
  }

  return (
    <div
      ref={wrapperRef}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onFocus={() => setIsOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsOpen(false)
        }
      }}
      onKeyDown={handleKeyDown}
      aria-describedby={isOpen ? tooltipId : undefined}
      className="relative inline-flex"
    >
      {children}

      {isOpen && (
        <div
          id={tooltipId}
          role="tooltip"
          className={`absolute top-[calc(100%+0.5rem)] z-50 w-72 rounded-2xl border border-[#0E8A63]/30 bg-white p-3.5 text-left shadow-xl dark:border-[#22C58B]/35 dark:bg-[#151B20] ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0E8A63] dark:text-[#22C58B]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>{badge.title}</span>
          </div>

          <div className="mt-2.5 space-y-2 text-[11px] leading-relaxed">
            <div>
              <span className="font-bold text-[#101B18] dark:text-[#F2F6F5]">{badge.howToEarnLabel}: </span>
              <span className="text-[#5D6F6A] dark:text-[#93A3AE]">{badge.howToEarn}</span>
            </div>
            <div>
              <span className="font-bold text-[#101B18] dark:text-[#F2F6F5]">{badge.perkLabel}: </span>
              <span className="text-[#5D6F6A] dark:text-[#93A3AE]">{badge.perk}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
