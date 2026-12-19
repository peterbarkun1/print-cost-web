"use client"

import { Sparkles } from "lucide-react"
import type { LanguageCode } from "@/types/calculator"

interface ChangelogSectionProps {
  language: LanguageCode
}

interface ReleaseEntry {
  version: string
  date: string
  isNew?: boolean
  items: string[]
}

const RELEASES_RU: { title: string; subtitle: string; entries: ReleaseEntry[] } = {
  title: "Что нового",
  subtitle: "История обновлений 3D Cost & Profit",
  entries: [
    {
      version: "v1.4",
      date: "19 дек",
      isNew: true,
      items: [
        "Автоопределение валюты (₽ / Br / € / $ / zł) и стартовых цен по региону",
        "Налог (%), комиссия площадки/эквайринга, срочность (×1.25–×2), минимальный заказ и округление цены",
        "Точная оценка времени .STL для SLA по высоте модели (Z)"
      ]
    },
    {
      version: "v1.3",
      date: "18 дек",
      items: [
        "Интерактивный 3D-просмотрщик .STL в браузере с синхронизацией цвета катушки и авто-скриншотом в КП",
        "Одометр цены, интерактивная полоска себестоимости и плавные анимации"
      ]
    },
    {
      version: "v1.2",
      date: "17 дек",
      items: [
        "7 языков (включая беларускую мову и китайский) и 8 валют",
        "Тираж + параллельная печать на нескольких принтерах, бренды филаментов и Undo при удалении"
      ]
    },
    {
      version: "v1.1",
      date: "16 дек",
      items: [
        "Облачная синхронизация (ПК ↔ Android ↔ iOS PWA) через Email и Google",
        "Экспорт PNG-карточки в буфер обмена в 1 клик и КП в A4 PDF"
      ]
    }
  ]
}

const RELEASES_EN: { title: string; subtitle: string; entries: ReleaseEntry[] } = {
  title: "What’s New",
  subtitle: "Recent updates to 3D Cost & Profit",
  entries: [
    {
      version: "v1.4",
      date: "Dec 19",
      isNew: true,
      items: [
        "Auto-detected regional currency (€ / $ / ₽ / Br / zł) with realistic starter prices",
        "Tax & marketplace fee gross-up, urgency multiplier (×1.25–×2), minimum order & price rounding",
        "Z-height based print time estimation for SLA resin .STL files"
      ]
    },
    {
      version: "v1.3",
      date: "Dec 18",
      items: [
        "Interactive WebGL 3D .STL viewer synced with spool color + automatic PNG/PDF quote snapshot",
        "Rolling odometer price digits, interactive cost breakdown bar & spring micro-interactions"
      ]
    },
    {
      version: "v1.2",
      date: "Dec 17",
      items: [
        "7 interface languages & 8 currencies",
        "Batch quantity, parallel printers wall-clock time, filament brands & 5s Undo delete toast"
      ]
    },
    {
      version: "v1.1",
      date: "Dec 16",
      items: [
        "Cross-platform Cloud Sync (Web ↔ Android ↔ iOS PWA) via Email & Google",
        "1-click clipboard PNG quote cards & A4 PDF export"
      ]
    }
  ]
}

export const ChangelogSection = ({ language }: ChangelogSectionProps) => {
  const content = language === "ru" || language === "be" ? RELEASES_RU : RELEASES_EN

  return (
    <section
      aria-label={content.title}
      className="h-full rounded-2xl border border-[#DFE8E5] bg-white/70 p-6 dark:border-[#242E36] dark:bg-[#151B20]/70"
    >
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#D9F3E8] text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <h2 className="text-base font-extrabold leading-tight text-[#101B18] dark:text-[#F2F6F5]">
            {content.title}
          </h2>
          <p className="text-[11px] text-[#5D6F6A] dark:text-[#93A3AE]">{content.subtitle}</p>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {content.entries.map((entry) => (
          <div
            key={entry.version}
            className="relative border-l-2 border-[#DFE8E5] pl-3.5 dark:border-[#242E36]"
          >
            <span
              className={`absolute -left-[5px] top-1.5 h-2 w-2 rounded-full ${
                entry.isNew ? "bg-[#0E8A63] dark:bg-[#22C58B]" : "bg-[#C8D6D1] dark:bg-[#323E48]"
              }`}
            />
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-[#101B18] dark:text-[#F2F6F5]">
                {entry.version}
              </span>
              <span className="text-[11px] text-[#5D6F6A] dark:text-[#93A3AE]">{entry.date}</span>
              {entry.isNew && (
                <span className="rounded-full bg-[#D9F3E8] px-1.5 py-0.5 text-[10px] font-bold text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
                  NEW
                </span>
              )}
            </div>
            <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-[#5D6F6A] dark:text-[#93A3AE]">
              {entry.items.map((item) => (
                <li key={item} className="flex gap-1.5">
                  <span className="text-[#0E8A63] dark:text-[#22C58B]">·</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
