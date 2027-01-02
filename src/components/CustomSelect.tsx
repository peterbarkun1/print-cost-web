"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { ReactNode } from "react"
import { createPortal } from "react-dom"
import { Check, ChevronDown, Search, X } from "lucide-react"

export interface SelectOption {
  value: string
  label: string
  sublabel?: string
  group?: string
  searchText?: string
  icon?: ReactNode
}

interface CustomSelectProps {
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
  ariaLabel: string
  searchable?: boolean
  searchPlaceholder?: string
}

interface MenuPosition {
  top: number
  left: number
  width: number
  openUpward: boolean
}

export const CustomSelect = ({
  value,
  options,
  onChange,
  ariaLabel,
  searchable,
  searchPlaceholder = "Search..."
}: CustomSelectProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [activeGroup, setActiveGroup] = useState<string>("ALL")
  const [menuPos, setMenuPos] = useState<MenuPosition | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)

  const selectedOption = options.find((o) => o.value === value) ?? options[0]
  const showSearch = searchable ?? options.length >= 7

  const groups = useMemo(() => {
    const unique = Array.from(new Set(options.map((o) => o.group).filter(Boolean) as string[]))
    return unique.length >= 2 ? unique : []
  }, [options])

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase()
    return options.filter((opt) => {
      if (activeGroup !== "ALL" && opt.group && opt.group !== activeGroup) {
        return false
      }
      if (!q) return true
      const haystack = `${opt.label} ${opt.sublabel ?? ""} ${opt.group ?? ""} ${opt.searchText ?? ""}`.toLowerCase()
      return haystack.includes(q)
    })
  }, [activeGroup, options, query])

  const updateMenuPosition = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const openUpward = spaceBelow < 280 && rect.top > spaceBelow
    setMenuPos({
      top: openUpward ? rect.top - 6 : rect.bottom + 6,
      left: rect.left,
      width: Math.max(rect.width, showSearch ? 260 : rect.width),
      openUpward
    })
  }, [showSearch])

  useEffect(() => {
    if (!isOpen) return
    updateMenuPosition()
    if (showSearch) {
      window.setTimeout(() => searchInputRef.current?.focus(), 20)
    }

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
  }, [isOpen, showSearch, updateMenuPosition])

  const handleToggle = () => {
    if (!isOpen) {
      setQuery("")
      setActiveGroup("ALL")
      updateMenuPosition()
    }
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
          <div
            ref={menuRef}
            style={{
              top: menuPos.top,
              left: Math.min(menuPos.left, window.innerWidth - menuPos.width - 12),
              width: menuPos.width,
              transform: menuPos.openUpward ? "translateY(-100%)" : undefined
            }}
            className="glass-card fixed z-[100] flex max-h-80 flex-col overflow-hidden rounded-xl shadow-2xl"
          >
            {(showSearch || groups.length > 0) && (
              <div className="space-y-2 border-b border-[#DFE8E5] p-2 dark:border-white/10">
                {showSearch && (
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5D6F6A] dark:text-[#93A3AE]" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={searchPlaceholder}
                      aria-label={searchPlaceholder}
                      className="w-full rounded-lg border border-[#C8D6D1] bg-white py-1.5 pl-8 pr-7 text-xs text-[#101B18] outline-none focus:border-[#0E8A63] dark:border-white/15 dark:bg-[#0D1114] dark:text-[#F2F6F5] dark:focus:border-[#22C58B]"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[#5D6F6A] hover:text-[#101B18] dark:text-[#93A3AE] dark:hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}

                {groups.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => setActiveGroup("ALL")}
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition ${
                        activeGroup === "ALL"
                          ? "bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#090D10]"
                          : "bg-[#F3F6F5] text-[#5D6F6A] hover:text-[#101B18] dark:bg-white/10 dark:text-[#93A3AE] dark:hover:text-white"
                      }`}
                    >
                      All
                    </button>
                    {groups.map((grp) => (
                      <button
                        key={grp}
                        type="button"
                        onClick={() => setActiveGroup(grp)}
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition ${
                          activeGroup === grp
                            ? "bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#090D10]"
                            : "bg-[#F3F6F5] text-[#5D6F6A] hover:text-[#101B18] dark:bg-white/10 dark:text-[#93A3AE] dark:hover:text-white"
                        }`}
                      >
                        {grp}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <ul role="listbox" className="overflow-y-auto p-1.5">
              {filteredOptions.length === 0 ? (
                <li className="px-3 py-4 text-center text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
                  —
                </li>
              ) : (
                filteredOptions.map((opt) => {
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
                })
              )}
            </ul>
          </div>,
          document.body
        )}
    </div>
  )
}
