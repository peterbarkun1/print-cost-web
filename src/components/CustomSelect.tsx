"use client"

import { useEffect, useRef, useState } from "react"
import type { ReactNode } from "react"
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

export const CustomSelect = ({ value, options, onChange, ariaLabel }: CustomSelectProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)

  const selectedOption = options.find((o) => o.value === value) ?? options[0]

  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen])

  const handleSelect = (nextValue: string) => {
    onChange(nextValue)
    setIsOpen(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => setIsOpen((prev) => !prev)}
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

      {isOpen && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 z-40 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-[#DFE8E5] bg-white p-1.5 shadow-xl dark:border-[#323E48] dark:bg-[#182028]"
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
        </ul>
      )}
    </div>
  )
}
