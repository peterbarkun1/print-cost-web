"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Calculator, Compass } from "lucide-react"

interface NotFoundCopy {
  badge: string
  title: string
  subtitle: string
  hudStatus: string
  hudLayer: string
  calcBtn: string
  hubBtn: string
}

const COPY_RU: NotFoundCopy = {
  badge: "Спагетти-детектор сработал",
  title: "Деталь отклеилась от стола",
  subtitle: "Эта страница не прошла первый слой — её нет на печатном столе, либо ссылка устарела.",
  hudStatus: "ERR_404 · BED_ADHESION_FAILED",
  hudLayer: "СЛОЙ 0 / 128",
  calcBtn: "Открыть калькулятор",
  hubBtn: "Все калькуляторы"
}

const COPY_EN: NotFoundCopy = {
  badge: "Spaghetti Detector Triggered",
  title: "Print detached from the bed",
  subtitle: "This page failed its first layer — it is missing from the build plate or the link moved.",
  hudStatus: "ERR_404 · BED_ADHESION_FAILED",
  hudLayer: "LAYER 0 / 128",
  calcBtn: "Open Calculator",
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
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#090D10] text-[#F2F6F5]">
      {/* Ambient studio background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-0 h-[520px] w-[520px] rounded-full bg-[#22C58B]/12 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-0 h-[420px] w-[420px] rounded-full bg-amber-500/10 blur-[130px]"
      />

      {/* Minimal Brand Top Bar */}
      <header className="relative z-10 border-b border-white/10 bg-[#090D10]/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/logo.jpg" alt="3D Cost & Profit" className="h-9 w-9 rounded-xl object-cover" />
            <span className="text-sm font-extrabold tracking-tight">3D Cost &amp; Profit</span>
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 font-mono text-[11px] font-bold text-amber-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
            M117 · 404
          </span>
        </div>
      </header>

      {/* Full-Scale Editorial Hero */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-10 sm:px-6 lg:py-16">
        <div className="grid w-full items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Typography Column */}
          <div className="order-2 lg:order-1 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
              {copy.badge}
            </div>

            <div
              aria-hidden="true"
              className="mt-4 bg-gradient-to-br from-white via-[#D9F3E8] to-[#22C58B] bg-clip-text text-7xl font-black leading-none tracking-tighter text-transparent sm:text-8xl lg:text-[7rem]"
            >
              404
            </div>

            <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
              {copy.title}
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#93A3AE] sm:text-base">
              {copy.subtitle}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl bg-[#22C58B] px-5 py-3 text-sm font-extrabold text-[#090D10] shadow-lg shadow-[#22C58B]/20 transition hover:bg-[#34D399]"
              >
                <Calculator className="h-4 w-4" />
                <span>{copy.calcBtn}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={isRu ? "/ru/calculators" : "/calculators"}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold text-[#F2F6F5] backdrop-blur-sm transition hover:border-[#22C58B]/60 hover:bg-white/10"
              >
                <Compass className="h-4 w-4 text-[#22C58B]" />
                <span>{copy.hubBtn}</span>
              </Link>
            </div>
          </div>

          {/* Right Full-Scale 3D Render Showcase */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-[#11181D] shadow-2xl shadow-black/60">
              <img
                src="/errors/error-404.jpg"
                alt={copy.title}
                className="aspect-video w-full object-cover"
              />
              {/* Bottom Telemetry HUD Overlay */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#090D10]/95 via-[#090D10]/70 to-transparent px-4 pb-4 pt-12 sm:px-5">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="font-bold text-amber-300">{copy.hudStatus}</span>
                  <div className="flex items-center gap-3 text-[#93A3AE]">
                    <span>NOZZLE <strong className="text-white">215°C</strong></span>
                    <span>BED <strong className="text-white">60°C</strong></span>
                    <span className="text-[#22C58B]">{copy.hudLayer}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default NotFoundPage
