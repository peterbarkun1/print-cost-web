"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Calculator, RefreshCw } from "lucide-react"

interface ServiceErrorViewProps {
  code?: "503" | "500"
  onRetry?: () => void
}

const COPY_RU = {
  badge: "Автокалибровка стола (G29)",
  title: "Греем хотэнд и меняем катушку",
  subtitle: "Сервис временно перегружен или обновляется. Попробуйте обновить страницу через пару секунд — ваши локальные расчёты в безопасности.",
  gcode: "M109 S215 · G29 AUTO_BED_LEVELING · STATUS",
  retryBtn: "Попробовать снова",
  homeBtn: "На главную"
}

const COPY_EN = {
  badge: "Auto Bed Leveling (G29)",
  title: "Heating hotend & swapping spool",
  subtitle: "The service is briefly unavailable or updating. Try again in a moment — your local calculations are safe.",
  gcode: "M109 S215 · G29 AUTO_BED_LEVELING · STATUS",
  retryBtn: "Try Again",
  homeBtn: "Back to Home"
}

export const ServiceErrorView = ({ code = "503", onRetry }: ServiceErrorViewProps) => {
  const [isRu, setIsRu] = useState(true)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("pcc_settings_v1")
      if (saved) {
        const parsed = JSON.parse(saved) as { language?: string }
        if (parsed.language) {
          setIsRu(parsed.language === "ru" || parsed.language === "be")
          return
        }
      }
    } catch {
      // Ignore storage error
    }
    const navLang = (navigator.language || "").toLowerCase()
    setIsRu(navLang.startsWith("ru") || navLang.startsWith("be"))
  }, [])

  const copy = isRu ? COPY_RU : COPY_EN

  const handleRetry = () => {
    if (onRetry) {
      onRetry()
      return
    }
    window.location.reload()
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F3F6F5] px-4 py-12 text-[#101B18] dark:bg-[#0D1114] dark:text-[#F2F6F5]">
      <div className="w-full max-w-lg rounded-3xl border border-[#DFE8E5] bg-white p-7 text-center shadow-lg sm:p-10 dark:border-[#242E36] dark:bg-[#151B20]">
        {/* Hotend Heating & Bed Leveling Illustration */}
        <div className="mx-auto mb-5 flex h-40 w-56 items-center justify-center rounded-2xl border border-[#DFE8E5] bg-[#F3F6F5]/80 dark:border-[#242E36] dark:bg-[#0D1114]/80">
          <svg viewBox="0 0 220 150" className="h-36 w-52" fill="none" aria-hidden="true">
            {/* Gantry rail */}
            <rect x="24" y="22" width="172" height="8" rx="4" fill="#323E48" />
            {/* Filament tube */}
            <path d="M110 4V26" stroke="#22C58B" strokeWidth="4" strokeLinecap="round" />
            {/* Extruder body */}
            <rect x="86" y="24" width="48" height="36" rx="8" fill="#1C242B" stroke="#22C58B" strokeWidth="2" />
            {/* Temp screen on extruder */}
            <rect x="94" y="33" width="32" height="16" rx="4" fill="#103327" />
            <text x="110" y="45" textAnchor="middle" fill="#22C58B" fontSize="9" fontWeight="700" fontFamily="monospace">
              215°C
            </text>
            {/* Heatblock & glowing nozzle */}
            <rect x="98" y="60" width="24" height="12" rx="3" fill="#475569" />
            <path d="M103 72L110 86L117 72H103Z" fill="#F59E0B" />
            {/* Heat waves */}
            <path d="M92 92C96 86 96 82 92 76" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7" />
            <path d="M128 92C124 86 124 82 128 76" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7" />
            {/* Bed probing points */}
            <circle cx="64" cy="116" r="4" fill="#22C58B" />
            <circle cx="110" cy="116" r="4" fill="#F59E0B" />
            <circle cx="156" cy="116" r="4" fill="#323E48" />
            {/* Build plate */}
            <rect x="44" y="124" width="132" height="10" rx="4" fill="#323E48" />
            <rect x="52" y="121" width="116" height="4" rx="2" fill="#F59E0B" fillOpacity="0.45" />
          </svg>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D9F3E8] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
          {code} · {copy.badge}
        </span>

        <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {copy.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#5D6F6A] dark:text-[#93A3AE]">
          {copy.subtitle}
        </p>

        <div className="mt-5 rounded-xl border border-[#DFE8E5] bg-[#F3F6F5] px-3 py-2 font-mono text-[11px] text-[#0E8A63] dark:border-[#242E36] dark:bg-[#0D1114] dark:text-[#22C58B]">
          {copy.gcode} {code}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleRetry}
            aria-label={copy.retryBtn}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0E8A63] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#0B7352] dark:bg-[#22C58B] dark:text-[#0D1114]"
          >
            <RefreshCw className="h-4 w-4" />
            <span>{copy.retryBtn}</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[#C8D6D1] bg-white px-4 py-2.5 text-sm font-bold text-[#101B18] transition hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5] dark:hover:border-[#22C58B]"
          >
            <Calculator className="h-4 w-4 text-[#0E8A63] dark:text-[#22C58B]" />
            <span>{copy.homeBtn}</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
