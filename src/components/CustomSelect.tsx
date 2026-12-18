"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { ReactNode } from "react"
import { createPortal } from "react-dom"
import { Check, ChevronDown } from "lucide-react"

export interface SelectOption {
  value: string
  label: string
  sublabel?: string
  icon?: ReactNode
}

interface CustomSelectProps {
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
  ariaLabel: string
}

interface MenuPosition {
  top: number
  left: number
  width: number
  openUpward: boolean
}

export const CustomSelect = ({ value, options, onChange, ariaLabel }: CustomSelectProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const [menuPos, setMenuPos] = useState<MenuPosition | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const menuRef = useRef<HTMLUListElement | null>(null)

  const selectedOption = options.find((o) => o.value === value) ?? options[0]

  const updateMenuPosition = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const openUpward = spaceBelow < 220 && rect.top > spaceBelow
    setMenuPos({
      top: openUpward ? rect.top - 6 : rect.bottom + 6,
      left: rect.left,
      width: rect.width,
      openUpward
    })
  }, [])

  useEffect(() => {
    if (!isOpen) return
    updateMenuPosition()

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node
      if (containerRef.current?.contains(target)) return
      if (menuRef.current?.contains(target)) return
      setIsOpen(false)
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false)
    }
    const handleViewportChange = () => {
      updateMenuPosition()
    }

    document.addEventListener("mousedown", handleClickOutside)
    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("resize", handleViewportChange)
    window.addEventListener("scroll", handleViewportChange, true)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("resize", handleViewportChange)
      window.removeEventListener("scroll", handleViewportChange, true)
    }
  }, [isOpen, updateMenuPosition])

  const handleToggle = () => {
    if (!isOpen) updateMenuPosition()
    setIsOpen((prev) => !prev)
  }

  const handleSelect = (nextValue: string) => {
    onChange(nextValue)
    setIsOpen(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={handleToggle}
        className={`flex h-[38px] w-full items-center justify-between gap-2 rounded-xl border bg-[#F3F6F5] px-3 text-left text-sm transition outline-none dark:bg-[#1C242B] ${
          isOpen
            ? "border-[#0E8A63] ring-2 ring-[#0E8A63]/20 dark:border-[#22C58B] dark:ring-[#22C58B]/20"
            : "border-[#C8D6D1] hover:border-[#0E8A63]/60 dark:border-[#323E48] dark:hover:border-[#22C58B]/60"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {selectedOption?.icon}
          <span className="truncate font-medium text-[#101B18] dark:text-[#F2F6F5]">
            {selectedOption?.label}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#5D6F6A] transition-transform duration-150 dark:text-[#93A3AE] ${
            isOpen ? "rotate-180 text-[#0E8A63] dark:text-[#22C58B]" : ""
          }`}
        />
      </button>

      {isOpen &&
        menuPos &&
        typeof document !== "undefined" &&
        createPortal(
          <ul
            ref={menuRef}
            role="listbox"
            style={{
              top: menuPos.top,
              left: menuPos.left,
              width: menuPos.width,
              transform: menuPos.openUpward ? "translateY(-100%)" : undefined
            }}
            className="fixed z-[100] max-h-64 overflow-y-auto rounded-xl border border-[#DFE8E5] bg-white p-1.5 shadow-xl dark:border-[#323E48] dark:bg-[#182028]"
          >
            {options.map((opt) => {
              const isSelected = opt.value === value
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition ${
                      isSelected
                        ? "bg-[#D9F3E8]/70 text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]"
                        : "text-[#101B18] hover:bg-[#F3F6F5] dark:text-[#F2F6F5] dark:hover:bg-[#212A32]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      {opt.icon}
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{opt.label}</span>
                        {opt.sublabel && (
                          <span className="block truncate text-[11px] text-[#5D6F6A] dark:text-[#93A3AE]">
                            {opt.sublabel}
                          </span>
                        )}
                      </span>
                    </span>
                    {isSelected && <Check className="h-4 w-4 shrink-0 text-[#0E8A63] dark:text-[#22C58B]" />}
                  </button>
                </li>
              )
            })}
          </ul>,
          document.body
        )}
    </div>
  )
}
