import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, Mail, Package, Sparkles, TrendingUp } from "lucide-react"

export const metadata: Metadata = {
  title: "Партнёрам и брендам / Partnerships",
  description:
    "Сотрудничество с 3D Cost & Profit: нативные интеграции для производителей филамента, смол, 3D-принтеров и магазинов 3D-печати.",
  alternates: {
    canonical: "/partners"
  }
}

const PARTNERSHIP_FORMATS = [
  {
    icon: Package,
    titleRu: "Бренд и промокод в каталоге материалов",
    titleEn: "Featured Filament / Resin Brand & Promo Code",
    descRu:
      "Добавим ваш бренд, линейки пластиков/смол и персональную скидку для 3D-мастерских прямо в список материалов и уведомление «Мало пластика».",
    descEn:
      "Feature your filament or resin brand, presets, and exclusive workshop promo code inside the material library and low-spool restock prompt."
  },
  {
    icon: Sparkles,
    titleRu: "Нативное размещение для 3D-магазинов",
    titleEn: "Native Placement for 3D Print Stores & Hardware",
    descRu:
      "Аккуратная карточка партнёра в стиле интерфейса без навязчивых баннеров — перед аудиторией, которая ежедневно считает коммерческие заказы.",
    descEn:
      "Clean, non-intrusive native sponsorship card seen by active 3D print shops, farms, and makers calculating real production quotes."
  },
  {
    icon: TrendingUp,
    titleRu: "Партнёрские (Affiliate) и OEM-интеграции",
    titleEn: "Affiliate & Custom Presets Integration",
    descRu:
      "Интеграция официальных профилей принтеров (мощность, ресурс, стоимость) и партнёрских ссылок на покупку расходников и оборудования.",
    descEn:
      "Official printer profiles (wattage, lifespan, price) and direct restock / hardware affiliate links across Web, Android, and iOS."
  }
]

export default function PartnersPage() {
  return (
    <div className="min-h-screen bg-[#F3F6F5] px-4 py-10 text-[#101B18] dark:bg-[#0D1114] dark:text-[#F2F6F5]">
      <div className="mx-auto max-w-3xl space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFE8E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#5D6F6A] transition hover:border-[#0E8A63] hover:text-[#101B18] dark:border-[#242E36] dark:bg-[#151B20] dark:text-[#93A3AE] dark:hover:border-[#22C58B] dark:hover:text-[#F2F6F5]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          3D Cost &amp; Profit
        </Link>

        <header className="rounded-2xl border border-[#DFE8E5] bg-white p-6 shadow-xs sm:p-8 dark:border-[#242E36] dark:bg-[#151B20]">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#D9F3E8] px-3 py-1 text-xs font-bold text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
            <Sparkles className="h-3.5 w-3.5" />
            Partners &amp; Brands · Партнёрам
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Сотрудничество с 3D Cost &amp; Profit
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5D6F6A] dark:text-[#93A3AE]">
            <strong>3D Cost &amp; Profit</strong> — кроссплатформенный сервис (Web, Android в Google Play, Huawei
            AppGallery и iOS PWA на 7 языках) для 3D-мастерских, мини-ферм и частных печатников. Наша аудитория —
            люди, которые регулярно покупают филамент, смолы, сопла и новые 3D-принтеры для коммерческой печати.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#5D6F6A] dark:text-[#93A3AE]">
            <em>
              Cross-platform 3D printing pricing studio (Web, Android, AppGallery, iOS PWA in 7 languages) built for
              active 3D print shops, makers, and print farms.
            </em>
          </p>
        </header>

        <section className="grid gap-4 sm:grid-cols-3">
          {PARTNERSHIP_FORMATS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.titleRu}
                className="flex flex-col rounded-2xl border border-[#DFE8E5] bg-white p-5 dark:border-[#242E36] dark:bg-[#151B20]"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#D9F3E8] text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-sm font-bold">{item.titleRu}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5D6F6A] dark:text-[#93A3AE]">{item.descRu}</p>
                <p className="mt-2 border-t border-[#DFE8E5] pt-2 text-[11px] leading-relaxed text-[#5D6F6A]/85 dark:border-[#242E36] dark:text-[#93A3AE]/85">
                  {item.descEn}
                </p>
              </div>
            )
          })}
        </section>

        <section className="rounded-2xl border border-[#0E8A63]/30 bg-gradient-to-br from-[#0E8A63] to-[#065F46] p-6 text-white shadow-sm sm:p-7 dark:border-[#22C58B]/30 dark:from-[#10B981] dark:to-[#047857]">
          <h2 className="text-lg font-extrabold">Обсудить интеграцию / Get in touch</h2>
          <p className="mt-1.5 text-sm text-white/90">
            Напишите пару слов о вашем бренде или магазине — обсудим формат, который будет полезен и вам, и
            пользователям калькулятора.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a
              href="mailto:peterbarkun1@gmail.com?subject=Partnership%20%E2%80%94%203D%20Cost%20%26%20Profit"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#065F46] shadow-xs transition hover:bg-white/90"
            >
              <Mail className="h-4 w-4" />
              peterbarkun1@gmail.com
            </a>
          </div>
        </section>
      </div>
    </div>
  )
}
