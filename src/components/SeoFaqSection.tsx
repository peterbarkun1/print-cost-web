"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronDown } from "lucide-react"
import type { LanguageCode } from "@/types/calculator"

interface SeoFaqSectionProps {
  language: LanguageCode
}

interface FaqItem {
  q: string
  a: string
}

const FAQ_RU: { title: string; subtitle: string; items: FaqItem[] } = {
  title: "Калькулятор себестоимости 3D-печати онлайн (STL, 3MF, GCODE)",
  subtitle:
    "Бесплатный инструмент для 3D-мастерских и мини-ферм: точный расчёт FDM и SLA печати с учётом AMS-продувки, электроэнергии, амортизации принтера, ручной обработки и процента брака.",
  items: [
    {
      q: "Как рассчитать стоимость 3D-печати из .STL, .3MF или .GCODE файла?",
      a: "Просто перетащите файл из Bambu Studio, OrcaSlicer, PrusaSlicer, Cura или сырой .STL в область загрузки. Вес пластика, вес AMS-продувки, время печати, габариты и превью модели извлекаются локально прямо в браузере — ваши 3D-модели никуда не отправляются."
    },
    {
      q: "Учитывает ли калькулятор продувку AMS и многоцветную печать?",
      a: "Да. Вы можете добавить несколько катушек/цветов в мульти-сборку и указать вес отходов продувки (AMS / MMU flush tower) — он автоматически включается в себестоимость материала."
    },
    {
      q: "Как отправить коммерческое предложение (КП) клиенту?",
      a: "В правой панели нажмите «Текст клиенту» для вставки в Telegram/Avito/Куфар, «КП в PDF» для печатного документа или скопируйте готовую PNG-карточку в буфер обмена в 1 клик. В настройках можно добавить логотип и контакты вашей мастерской."
    },
    {
      q: "Можно ли синхронизировать катушки и заказы с телефоном (Android / iPhone)?",
      a: "Да. Войдите по Email или через Google в правом верхнем углу — ваши катушки, принтеры и история заказов синхронизируются между ПК, Android-приложением 3D Cost & Profit и iPhone (устанавливается как PWA через Safari → На экран Домой)."
    }
  ]
}

const FAQ_EN: { title: string; subtitle: string; items: FaqItem[] } = {
  title: "Free Online 3D Print Cost Calculator (.STL, .3MF, .GCODE)",
  subtitle:
    "Built for 3D printing businesses, print farms, and makers: calculate FDM & SLA costs including AMS purge waste, electricity, printer depreciation, labor, hardware, and failure risk.",
  items: [
    {
      q: "How do I calculate 3D printing cost from an .STL, .3MF, or .GCODE file?",
      a: "Drag and drop any sliced .3mf or .gcode file (Bambu Studio, OrcaSlicer, PrusaSlicer, Cura) or raw .stl mesh into the dropzone. Weight, AMS flush waste, print time, dimensions, and model previews are parsed 100% locally in your browser."
    },
    {
      q: "Does it support multi-color AMS purge waste and SLA resin?",
      a: "Yes. Switch between FDM and SLA anytime, add multiple spools to a multi-part order, and enable the AMS Purge add-on to include flush tower waste in your exact cost."
    },
    {
      q: "How can I send a branded quote to my client?",
      a: "Copy a clean client text receipt, export an A4 PDF quote, or copy the 1080px Studio PNG Quote Card straight to your clipboard with your workshop logo and contacts."
    },
    {
      q: "Does it sync across PC, Android, and iOS?",
      a: "Yes. Sign in optionally with Email or Google to sync your filaments, printers, and order history between this Web app, our Android app on Google Play, and iOS (installable as a standalone PWA via Safari)."
    }
  ]
}

export const SeoFaqSection = ({ language }: SeoFaqSectionProps) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0)
  const content = language === "ru" || language === "be" ? FAQ_RU : FAQ_EN

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a
      }
    }))
  }

  return (
    <section
      aria-label="FAQ"
      className="mx-auto mt-10 max-w-6xl px-4"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="rounded-2xl border border-[#DFE8E5] bg-white/70 p-6 dark:border-[#242E36] dark:bg-[#151B20]/70">
        <h2 className="text-base font-extrabold text-[#101B18] dark:text-[#F2F6F5]">
          {content.title}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[#5D6F6A] dark:text-[#93A3AE]">
          {content.subtitle}
        </p>

        <div className="mt-4 divide-y divide-[#DFE8E5] dark:divide-[#242E36]">
          {content.items.map((item, idx) => {
            const isOpen = openIdx === idx
            return (
              <div key={item.q} className="py-2.5">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 text-left text-xs font-bold text-[#101B18] transition hover:text-[#0E8A63] sm:text-sm dark:text-[#F2F6F5] dark:hover:text-[#22C58B]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#5D6F6A] transition-transform duration-150 dark:text-[#93A3AE] ${
                      isOpen ? "rotate-180 text-[#0E8A63] dark:text-[#22C58B]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2 pr-6 text-xs leading-relaxed text-[#5D6F6A] dark:text-[#93A3AE]">
                    {item.a}
                  </p>
                )}
              </div>
            )
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#DFE8E5] pt-4 text-xs dark:border-[#242E36]">
          <Link
            href="/stl-calculator"
            className="rounded-lg border border-[#DFE8E5] bg-[#F3F6F5] px-2.5 py-1 font-semibold text-[#5D6F6A] transition hover:border-[#0E8A63] hover:text-[#101B18] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#93A3AE] dark:hover:border-[#22C58B] dark:hover:text-[#F2F6F5]"
          >
            STL Calculator
          </Link>
          <Link
            href="/3mf-gcode-calculator"
            className="rounded-lg border border-[#DFE8E5] bg-[#F3F6F5] px-2.5 py-1 font-semibold text-[#5D6F6A] transition hover:border-[#0E8A63] hover:text-[#101B18] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#93A3AE] dark:hover:border-[#22C58B] dark:hover:text-[#F2F6F5]"
          >
            3MF / GCODE + AMS
          </Link>
          <Link
            href="/sla-resin-calculator"
            className="rounded-lg border border-[#DFE8E5] bg-[#F3F6F5] px-2.5 py-1 font-semibold text-[#5D6F6A] transition hover:border-[#0E8A63] hover:text-[#101B18] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#93A3AE] dark:hover:border-[#22C58B] dark:hover:text-[#F2F6F5]"
          >
            SLA Resin Calculator
          </Link>
        </div>
      </div>
    </section>
  )
}
