"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Calculator, Compass } from "lucide-react"

interface NotFoundCopy {
  badge: string
  title: string
  subtitle: string
  gcode: string
  calcBtn: string
  hubBtn: string
}

const COPY_RU: NotFoundCopy = {
  badge: "Спагетти-детектор сработал",
  title: "Ой! Деталь отклеилась от стола",
  subtitle: "Эта страница не прошла первый слой — её нет на печатном столе или ссылка устарела.",
  gcode: "M117 ERR_404: LAYER_NOT_FOUND · BED_ADHESION_FAILED",
  calcBtn: "Вернуться в калькулятор",
  hubBtn: "Все калькуляторы"
}

const COPY_EN: NotFoundCopy = {
  badge: "Spaghetti Detector Triggered",
  title: "Oops! Print detached from the bed",
  subtitle: "This page failed its first layer — it is missing from the build plate or the link moved.",
  gcode: "M117 ERR_404: LAYER_NOT_FOUND · BED_ADHESION_FAILED",
  calcBtn: "Back to Calculator",
  hubBtn: "All Calculators"
}

const NotFoundPage = () => {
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

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F3F6F5] px-4 py-12 text-[#101B18] dark:bg-[#0D1114] dark:text-[#F2F6F5]">
      <div className="w-full max-w-lg rounded-3xl border border-[#DFE8E5] bg-white p-7 text-center shadow-lg sm:p-10 dark:border-[#242E36] dark:bg-[#151B20]">
        {/* 3D Printer Spaghetti Illustration */}
        <div className="mx-auto mb-5 flex h-40 w-56 items-center justify-center rounded-2xl border border-[#DFE8E5] bg-[#F3F6F5]/80 dark:border-[#242E36] dark:bg-[#0D1114]/80">
          <svg viewBox="0 0 220 150" className="h-36 w-52" fill="none" aria-hidden="true">
            {/* Printer gantry */}
            <rect x="24" y="18" width="172" height="8" rx="4" fill="#323E48" />
            <rect x="30" y="18" width="6" height="114" rx="3" fill="#242E36" />
            <rect x="184" y="18" width="6" height="114" rx="3" fill="#242E36" />
            {/* Print head / hotend */}
            <rect x="92" y="14" width="36" height="28" rx="6" fill="#0E8A63" />
            <rect x="102" y="42" width="16" height="10" rx="2" fill="#93A3AE" />
            <path d="M104 52L110 62L116 52H104Z" fill="#F59E0B" />
            {/* Filament spaghetti mess */}
            <path
              d="M110 62C110 74 88 68 84 82C80 96 132 76 138 92C144 108 74 96 78 112C82 124 146 108 152 118C156 124 114 126 98 118C88 112 128 84 114 78"
              stroke="#22C58B"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M108 66C94 78 138 80 124 98C110 116 70 104 92 120"
              stroke="#10B981"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="4 4"
            />
            {/* Build plate */}
            <rect x="44" y="124" width="132" height="10" rx="4" fill="#323E48" />
            <rect x="52" y="121" width="116" height="4" rx="2" fill="#22C58B" fillOpacity="0.45" />
          </svg>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
          404 · {copy.badge}
        </span>

        <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {copy.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#5D6F6A] dark:text-[#93A3AE]">
          {copy.subtitle}
        </p>

        <div className="mt-5 rounded-xl border border-[#DFE8E5] bg-[#F3F6F5] px-3 py-2 font-mono text-[11px] text-[#0E8A63] dark:border-[#242E36] dark:bg-[#0D1114] dark:text-[#22C58B]">
          {copy.gcode}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0E8A63] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#0B7352] dark:bg-[#22C58B] dark:text-[#0D1114]"
          >
            <Calculator className="h-4 w-4" />
            <span>{copy.calcBtn}</span>
          </Link>
          <Link
            href={isRu ? "/ru/calculators" : "/calculators"}
            className="inline-flex items-center gap-2 rounded-xl border border-[#C8D6D1] bg-white px-4 py-2.5 text-sm font-bold text-[#101B18] transition hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5] dark:hover:border-[#22C58B]"
          >
            <Compass className="h-4 w-4 text-[#0E8A63] dark:text-[#22C58B]" />
            <span>{copy.hubBtn}</span>
          </Link>
        </div>

        <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>3D Cost &amp; Profit</span>
        </div>
      </div>
    </div>
  )
}

export default NotFoundPage
