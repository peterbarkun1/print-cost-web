import type { LanguageCode } from "@/types/calculator"
import type { SeoCalculatorPageConfig, PrinterSeed } from "@/lib/seoCalculators"
import { getSeoCalculatorBySlug, PRINTER_SEEDS, SEO_CALCULATOR_PAGES } from "@/lib/seoCalculators"
import { EXTRA_WORKFLOW_TRANSLATIONS } from "@/lib/seoLocalesExtra"
import type { ExtraSeoLocale } from "@/lib/seoLocalesExtra"

export const NON_EN_SEO_LOCALES = ["ru", "be", "pl", "de", "es", "zh", "fr", "pt", "it"] as const
export type NonEnSeoLocale = (typeof NON_EN_SEO_LOCALES)[number]

export const ALL_SEO_LOCALES: LanguageCode[] = ["en", ...NON_EN_SEO_LOCALES]

export interface SeoLocaleProfile {
  code: LanguageCode
  label: string
  currencyCode: string
  currencySymbol: string
  fxFromUsd: number
  kwhRate: number
  roundPrinterStep: number
}

export const SEO_LOCALE_PROFILES: Record<LanguageCode, SeoLocaleProfile> = {
  en: { code: "en", label: "EN", currencyCode: "USD", currencySymbol: "$", fxFromUsd: 1, kwhRate: 0.15, roundPrinterStep: 1 },
  ru: { code: "ru", label: "RU", currencyCode: "RUB", currencySymbol: "₽", fxFromUsd: 95, kwhRate: 6.5, roundPrinterStep: 500 },
  be: { code: "be", label: "BE", currencyCode: "BYN", currencySymbol: "Br", fxFromUsd: 3.3, kwhRate: 0.25, roundPrinterStep: 10 },
  fr: { code: "fr", label: "FR", currencyCode: "EUR", currencySymbol: "€", fxFromUsd: 0.95, kwhRate: 0.25, roundPrinterStep: 10 },
  pt: { code: "pt", label: "PT", currencyCode: "BRL", currencySymbol: "R$", fxFromUsd: 5.8, kwhRate: 0.9, roundPrinterStep: 50 },
  it: { code: "it", label: "IT", currencyCode: "EUR", currencySymbol: "€", fxFromUsd: 0.95, kwhRate: 0.28, roundPrinterStep: 10 },
  pl: { code: "pl", label: "PL", currencyCode: "PLN", currencySymbol: "zł", fxFromUsd: 4.0, kwhRate: 1.15, roundPrinterStep: 50 },
  de: { code: "de", label: "DE", currencyCode: "EUR", currencySymbol: "€", fxFromUsd: 0.95, kwhRate: 0.32, roundPrinterStep: 10 },
  es: { code: "es", label: "ES", currencyCode: "EUR", currencySymbol: "€", fxFromUsd: 0.95, kwhRate: 0.24, roundPrinterStep: 10 },
  zh: { code: "zh", label: "中文", currencyCode: "CNY", currencySymbol: "¥", fxFromUsd: 7.2, kwhRate: 0.6, roundPrinterStep: 50 }
}

export const isNonEnSeoLocale = (val: string): val is NonEnSeoLocale =>
  (NON_EN_SEO_LOCALES as readonly string[]).includes(val)

export const getSeoCalculatorPath = (lang: LanguageCode, slug?: string): string => {
  if (!slug) {
    return lang === "en" ? "/calculators" : `/${lang}/calculators`
  }
  return lang === "en" ? `/calculators/${slug}` : `/${lang}/calculators/${slug}`
}

export const buildSeoHreflangMap = (slug?: string): Record<string, string> => {
  const map: Record<string, string> = {
    "x-default": getSeoCalculatorPath("en", slug)
  }
  ALL_SEO_LOCALES.forEach((code) => {
    map[code] = getSeoCalculatorPath(code, slug)
  })
  return map
}

const formatLocalPrice = (usd: number, profile: SeoLocaleProfile): number => {
  const raw = usd * profile.fxFromUsd
  if (profile.roundPrinterStep <= 1) return Math.round(raw)
  return Math.round(raw / profile.roundPrinterStep) * profile.roundPrinterStep
}

const formatMoneyBrief = (amount: number, symbol: string, decimals = 2): string => {
  const formatted = decimals === 0 ? String(Math.round(amount)) : amount.toFixed(decimals)
  if (symbol === "$" || symbol === "€" || symbol === "¥" || symbol === "£" || symbol === "R$" || symbol === "₹") {
    return `${symbol}${formatted}`
  }
  return `${formatted} ${symbol}`
}

export interface WorkflowLocaleCopy {
  shortLabel: string
  metaTitle: string
  metaDescription: string
  badge: string
  h1: string
  subtitle: string
  ctaLabel: string
  highlights: [string, string, string, string]
  sections: [{ heading: string; body: string }, { heading: string; body: string }]
  faqs: [{ q: string; a: string }, { q: string; a: string }, { q: string; a: string }]
}

const buildLocalizedPrinterPage = (
  seed: PrinterSeed,
  lang: NonEnSeoLocale
): SeoCalculatorPageConfig => {
  const prof = SEO_LOCALE_PROFILES[lang]
  const localPrinterPrice = formatLocalPrice(seed.priceUsd, prof)
  const hourlyDepr = localPrinterPrice / seed.lifespanHours
  const hourlyPower = (seed.avgWatts / 1000) * prof.kwhRate
  const deprDecimals = prof.currencyCode === "RUB" ? 1 : 2
  const pwrDecimals = prof.currencyCode === "RUB" || prof.currencyCode === "PLN" || prof.currencyCode === "CNY" ? 2 : 3
  const deprStr = formatMoneyBrief(hourlyDepr, prof.currencySymbol, deprDecimals)
  const priceStr = formatMoneyBrief(localPrinterPrice, prof.currencySymbol, 0)
  const pwrStr = formatMoneyBrief(hourlyPower, prof.currencySymbol, pwrDecimals)
  const kwhStr = formatMoneyBrief(prof.kwhRate, prof.currencySymbol, 2)
  const amsQuery = seed.supportsAms ? "&ams=1" : ""
  const ctaHref = `/?lang=${lang}&currency=${prof.currencyCode}&type=${seed.tech}&watts=${seed.avgWatts}&printerCost=${localPrinterPrice}&lifespan=${seed.lifespanHours}${amsQuery}`

  if (lang === "ru") {
    return {
      slug: seed.slug,
      category: "printer",
      shortLabel: `Калькулятор ${seed.name}`,
      metaTitle: `Калькулятор стоимости 3D-печати на ${seed.name} (час работы и КП)`,
      metaDescription: `Бесплатный расчёт себестоимости печати на ${seed.name}: мощность ${seed.avgWatts} Вт, амортизация ${deprStr}/ч, ${seed.supportsAms ? "продувка AMS, " : ""}брак и смета клиенту в PNG/PDF.`,
      badge: `${seed.brand} · Пресет ${seed.tech}`,
      h1: `Калькулятор себестоимости и цены 3D-печати на ${seed.name}`,
      subtitle: `Точный расчёт заказов для ${seed.name}: калькулятор сразу подставляет среднее потребление (${seed.avgWatts} Вт), амортизацию (${priceStr} / ${seed.lifespanHours} ч = ${deprStr}/ч), процент на брак и вашу наценку.`,
      ctaHref,
      ctaLabel: `Открыть пресет ${seed.name} (${prof.currencySymbol})`,
      highlights: [
        `Готовый профиль ${seed.name}: ${seed.avgWatts} Вт и амортизация ${deprStr}/ч`,
        `100% локальный парсинг файлов ${seed.slicerLabel} прямо в браузере`,
        seed.supportsAms
          ? "Автоматический учёт отходов многоцветной продувки AMS / flush"
          : `Учёт ${seed.tech === "SLA" ? "потерь фотополимера на поддержки, спирта IPA и засветки" : "заполнения, поддержек, фурнитуры и постобработки"}`,
        "Готовая PNG-карточка и A4 PDF смета для клиента в 1 клик"
      ],
      specCards: [
        { label: "Технология", value: seed.tech === "SLA" ? "MSLA Фотополимер" : "FDM Филамент" },
        { label: "Средняя мощность", value: `${seed.avgWatts} Вт (~${pwrStr}/ч)` },
        { label: "Амортизация", value: `${deprStr}/ч (${priceStr})` },
        { label: "Ресурс", value: `${seed.lifespanHours} ч печати` }
      ],
      sections: [
        {
          heading: `Реальная стоимость часа работы ${seed.name}`,
          body: `При тарифе ${kwhStr}/кВт·ч принтер ${seed.name} тратит около ${pwrStr}/ч на электроэнергию и ${deprStr}/ч на износ механики и расходников — ещё до учёта пластика/смолы, риска брака и вашего времени.`
        },
        {
          heading: "Из файла слайсера в готовую смету за 10 секунд",
          body: `Перетащите ${seed.tech === "SLA" ? ".STL модель" : ".3MF, .GCODE или .STL файл"} в окно браузера: файлы обрабатываются локально на вашем устройстве, а клиент получает аккуратную карточку расчёта без раскрытия внутренней маржи.`
        }
      ],
      faqs: [
        {
          q: `Сколько электричества потребляет ${seed.name} в час?`,
          a: `Во время печати среднее потребление ${seed.name} составляет около ${seed.avgWatts} Вт (${(seed.avgWatts / 1000).toFixed(2)} кВт·ч). При тарифе ${kwhStr}/кВт·ч это ~${pwrStr} за час печати. В настройках можно указать свой точный тариф.`
        },
        {
          q: `Как считается амортизация для ${seed.name}?`,
          a: `Стоимость оборудования (~${priceStr}) делится на коммерческий ресурс ${seed.lifespanHours} часов печати — получается ~${deprStr}/ч на окупаемость принтера, сопел, столов и ремней.`
        },
        {
          q: "Отправляются ли 3D-файлы клиентов на сервер?",
          a: "Нет. Парсинг .STL, .3MF и .GCODE работает на 100% локально в вашем браузере."
        }
      ],
      relatedSlugs: seed.relatedSlugs
    }
  }

  if (lang === "be") {
    return {
      slug: seed.slug,
      category: "printer",
      shortLabel: `Калькулятар ${seed.name}`,
      metaTitle: `Калькулятар сабекошту 3D-друку на ${seed.name} (гадзіна працы і каштарыс)`,
      metaDescription: `Бясплатны разлік кошту 3D-друку на ${seed.name}: магутнасць ${seed.avgWatts} Вт, амартызацыя ${deprStr}/г, ${seed.supportsAms ? "прадзьмуўка AMS, " : ""}брак і каштарыс у PNG/PDF.`,
      badge: `${seed.brand} · Прэсет ${seed.tech}`,
      h1: `Калькулятар сабекошту і цаны 3D-друку на ${seed.name}`,
      subtitle: `Дакладны разлік заказаў для ${seed.name}: калькулятар адразу падстаўляе спажыванне (${seed.avgWatts} Вт), амартызацыю (${priceStr} / ${seed.lifespanHours} г = ${deprStr}/г), рызыку браку і маржу ў беларускіх рублях.`,
      ctaHref,
      ctaLabel: `Адкрыць прэсет ${seed.name} (${prof.currencySymbol})`,
      highlights: [
        `Гатовы профіль ${seed.name}: ${seed.avgWatts} Вт і амартызацыя ${deprStr}/г`,
        `100% лакальны парсінг файлаў ${seed.slicerLabel} у браўзеры`,
        seed.supportsAms
          ? "Улік адходаў шматколернай прадзьмуўкі AMS / flush"
          : "Улік запаўнення, падтрымак, фурнітуры і ручной апрацоўкі",
        "Гатовая PNG-картка і A4 PDF каштарыс кліенту ў 1 клік"
      ],
      specCards: [
        { label: "Тэхналогія", value: seed.tech === "SLA" ? "MSLA Смола" : "FDM Філамент" },
        { label: "Магутнасць", value: `${seed.avgWatts} Вт (~${pwrStr}/г)` },
        { label: "Амартызацыя", value: `${deprStr}/г (${priceStr})` },
        { label: "Рэсурс", value: `${seed.lifespanHours} г друку` }
      ],
      sections: [
        {
          heading: `Сапраўдны кошт гадзіны працы ${seed.name}`,
          body: `Пры тарыфе ${kwhStr}/кВт·г прынтар ${seed.name} спажывае каля ${pwrStr}/г святла плюс ${deprStr}/г амартызацыі — яшчэ да ўліку пластыку, браку і вашага часу.`
        },
        {
          heading: "Ад файла слайсера да гатовага каштарыса за 10 секунд",
          body: `Перацягніце .3MF, .GCODE або .STL прама ў браўзер — мадэль нікуды не адпраўляецца, а вы адразу атрымліваеце чысты каштарыс у Br.`
        }
      ],
      faqs: [
        {
          q: `Колькі электраэнергіі спажывае ${seed.name} за гадзіну?`,
          a: `У сярэднім каля ${seed.avgWatts} Вт, што пры тарыфе ${kwhStr}/кВт·г складае ~${pwrStr} за гадзіну друку.`
        },
        {
          q: `Як лічыцца амартызацыя ${seed.name}?`,
          a: `Кошт прынтара (~${priceStr}) дзеліцца на рэсурс ${seed.lifespanHours} гадзін — атрымліваецца ~${deprStr}/г на знос механікі і расходнікаў.`
        },
        {
          q: "Ці застаюцца файлы кліентаў прыватнымі?",
          a: "Так, усе разлікі і 3D-прэв'ю выконваюцца лакальна на вашай прыладзе."
        }
      ],
      relatedSlugs: seed.relatedSlugs
    }
  }

  if (lang === "pl") {
    return {
      slug: seed.slug,
      category: "printer",
      shortLabel: `Kalkulator kosztów ${seed.name}`,
      metaTitle: `Kalkulator kosztów druku 3D ${seed.name} — Stawka godzinowa i Wycena`,
      metaDescription: `Darmowy kalkulator wyceny druku 3D dla ${seed.name}: pobór mocy ${seed.avgWatts}W, amortyzacja ${deprStr}/h, ${seed.supportsAms ? "odpady AMS, " : ""}oraz oferty PDF/PNG dla klientów.`,
      badge: `${seed.brand} · Profil ${seed.tech}`,
      h1: `Kalkulator kosztów i wyceny druku 3D — ${seed.name}`,
      subtitle: `Wyceniaj wydruki z ${seed.name} bez zgadywania. Kalkulator ładuje gotowy profil mocy (${seed.avgWatts}W), amortyzację (${priceStr} / ${seed.lifespanHours} h = ${deprStr}/h), ryzyko odrzutu oraz marżę w PLN.`,
      ctaHref,
      ctaLabel: `Otwórz kalkulator ${seed.name} (${prof.currencySymbol})`,
      highlights: [
        `Gotowy preset ${seed.name}: ${seed.avgWatts}W oraz amortyzacja ${deprStr}/h`,
        `100% lokalna analiza plików ${seed.slicerLabel} w przeglądarce`,
        seed.supportsAms
          ? "Automatyczne liczenie odpadów wielokolorowych AMS / flush"
          : "Uwzględnia podpory, robociznę, inserty i ryzyko nieudanego wydruku",
        "Eksport estetycznej wyceny PNG oraz faktury/oferty A4 PDF jednym kliknięciem"
      ],
      specCards: [
        { label: "Technologia", value: seed.tech === "SLA" ? "Żywica MSLA" : "Filament FDM" },
        { label: "Średni pobór mocy", value: `${seed.avgWatts} W (~${pwrStr}/h)` },
        { label: "Amortyzacja", value: `${deprStr}/h (${priceStr})` },
        { label: "Żywotność", value: `${seed.lifespanHours} h druku` }
      ],
      sections: [
        {
          heading: `Realny koszt godziny pracy ${seed.name}`,
          body: `Przy stawce prądu ${kwhStr}/kWh drukarka ${seed.name} zużywa ok. ${pwrStr}/h energii oraz ${deprStr}/h amortyzacji sprzętu — zanim doliczysz filament/żywicę, czas obróbki i prowizje Allegro lub Etsy.`
        },
        {
          heading: "Z pliku slicera do oferty dla klienta w 10 sekund",
          body: `Upuść plik .3MF, .GCODE lub .STL prosto do przeglądarki. Pliki klientów nie opuszczają Twojego komputera, a gotową kartę PNG wkleisz od razu do wiadomości.`
        }
      ],
      faqs: [
        {
          q: `Ile prądu zużywa ${seed.name} na godzinę druku?`,
          a: `Średni pobór mocy podczas pracy to ok. ${seed.avgWatts}W, co przy cenie ${kwhStr}/kWh daje ~${pwrStr} za każdą godzinę druku.`
        },
        {
          q: `Jak liczona jest amortyzacja ${seed.name}?`,
          a: `Koszt zakupu (~${priceStr}) dzielony przez ${seed.lifespanHours} godzin pracy daje ~${deprStr}/h na zużycie dysz, płyt roboczych i serwis.`
        },
        {
          q: "Czy pliki STL/3MF są wysyłane na serwer?",
          a: "Nie — cały parser i podgląd 3D WebGL działają w 100% lokalnie w Twojej przeglądarce."
        }
      ],
      relatedSlugs: seed.relatedSlugs
    }
  }

  if (lang === "de") {
    return {
      slug: seed.slug,
      category: "printer",
      shortLabel: `${seed.name} Kostenrechner`,
      metaTitle: `${seed.name} 3D-Druck Kostenrechner — Stundensatz & Angebot (€)`,
      metaDescription: `Kostenloser 3D-Druck-Rechner für ${seed.name}: ${seed.avgWatts}W Stromverbrauch, ${deprStr}/Std. Abschreibung, ${seed.supportsAms ? "AMS-Spülverlust, " : ""}Marge und PDF/PNG-Kundenangebote.`,
      badge: `${seed.brand} · ${seed.tech} Kalkulation`,
      h1: `${seed.name} 3D-Druck Kosten- & Angebotsrechner`,
      subtitle: `Kalkulieren Sie Aufträge auf dem ${seed.name} präzise in Euro: mit voreingestellter Leistungsaufnahme (${seed.avgWatts}W), Abschreibung (${priceStr} / ${seed.lifespanHours} Std. = ${deprStr}/Std.), Ausschussrisiko und Gewinnmarge.`,
      ctaHref,
      ctaLabel: `${seed.name} Rechner öffnen (${prof.currencySymbol})`,
      highlights: [
        `Vorausgefülltes ${seed.name} Profil: ${seed.avgWatts}W & ${deprStr}/Std. Abschreibung`,
        `100 % lokale Browser-Analyse für ${seed.slicerLabel} (DSGVO- & NDA-sicher)`,
        seed.supportsAms
          ? "Automatische Berechnung von Mehrfarben-AMS-Spülverlusten (Purge Waste)"
          : "Inklusive Nachbearbeitungszeit, Gewindeeinsätzen, Ausschuss & Steuern",
        "1-Klick Export als PNG-Angebotskarte oder A4-PDF mit eigenem Werkstatt-Logo"
      ],
      specCards: [
        { label: "Technologie", value: seed.tech === "SLA" ? "MSLA Resin" : "FDM Filament" },
        { label: "Ø Stromverbrauch", value: `${seed.avgWatts} W (~${pwrStr}/Std.)` },
        { label: "Abschreibung", value: `${deprStr}/Std. (${priceStr})` },
        { label: "Nutzungsdauer", value: `${seed.lifespanHours} Druckstd.` }
      ],
      sections: [
        {
          heading: `Reale Maschinenstundensätze für den ${seed.name}`,
          body: `Bei einem DACH-Strompreis von ${kwhStr}/kWh verursacht der ${seed.name} rund ${pwrStr}/Std. Stromkosten zuzüglich ${deprStr}/Std. Geräteabschreibung — noch ohne Material, Fehlversuche und Arbeitszeit.`
        },
        {
          heading: "Vom Slicer-Export zum Kundenangebot in 10 Sekunden",
          body: `Ziehen Sie Ihre .3MF-, .GCODE- oder .STL-Datei direkt in den Browser. Alle Kundendaten bleiben lokal auf Ihrem Gerät, während Sie sofort ein sauberes Angebot in € erstellen.`
        }
      ],
      faqs: [
        {
          q: `Wie hoch sind die Stromkosten beim ${seed.name} pro Stunde?`,
          a: `Mit durchschnittlich ${seed.avgWatts}W Leistungsaufnahme liegt der Verbrauch bei ${(seed.avgWatts / 1000).toFixed(2)} kWh pro Stunde — bei ${kwhStr}/kWh also rund ${pwrStr}/Std.`
        },
        {
          q: `Wie wird der Verschleiß des ${seed.name} berechnet?`,
          a: `Anschaffungspreis (~${priceStr}) geteilt durch ${seed.lifespanHours} Betriebsstunden ergibt ca. ${deprStr}/Std. für Amortisation, Düsen und Druckplatten.`
        },
        {
          q: "Werden Kundenmodelle auf einen Server hochgeladen?",
          a: "Nein. Das Auslesen von .STL, .3MF und .GCODE erfolgt zu 100 % lokal im Browser."
        }
      ],
      relatedSlugs: seed.relatedSlugs
    }
  }

  if (lang === "es") {
    return {
      slug: seed.slug,
      category: "printer",
      shortLabel: `Calculadora ${seed.name}`,
      metaTitle: `Calculadora de Costos de Impresión 3D ${seed.name} — Precio y Presupuesto`,
      metaDescription: `Calcula el costo real por hora en ${seed.name}: consumo de ${seed.avgWatts}W, amortización de ${deprStr}/h, ${seed.supportsAms ? "purga AMS, " : ""}margen y presupuesto PDF/PNG.`,
      badge: `${seed.brand} · Perfil ${seed.tech}`,
      h1: `Calculadora de Costos y Presupuestos 3D para ${seed.name}`,
      subtitle: `Cotiza impresiones en tu ${seed.name} con precisión: perfil precargado con consumo medio (${seed.avgWatts}W), amortización (${priceStr} / ${seed.lifespanHours} h = ${deprStr}/h), merma por fallos y margen comercial.`,
      ctaHref,
      ctaLabel: `Abrir calculadora ${seed.name} (${prof.currencySymbol})`,
      highlights: [
        `Perfil ${seed.name} listo: ${seed.avgWatts}W y ${deprStr}/h de depreciación`,
        `Lectura 100% local en navegador para ${seed.slicerLabel}`,
        seed.supportsAms
          ? "Cálculo automático de desperdicio multicolor AMS / purga"
          : "Incluye mano de obra, postprocesado, insertos metálicos y tasa de fallo",
        "Genera tarjetas PNG para WhatsApp/Instagram y presupuestos PDF A4 en 1 clic"
      ],
      specCards: [
        { label: "Tecnología", value: seed.tech === "SLA" ? "Resina MSLA" : "Filamento FDM" },
        { label: "Consumo medio", value: `${seed.avgWatts} W (~${pwrStr}/h)` },
        { label: "Amortización", value: `${deprStr}/h (${priceStr})` },
        { label: "Vida útil", value: `${seed.lifespanHours} h impresión` }
      ],
      sections: [
        {
          heading: `Costo operativo real por hora en ${seed.name}`,
          body: `Con una tarifa eléctrica de ${kwhStr}/kWh, la ${seed.name} consume ~${pwrStr}/h en electricidad más ${deprStr}/h en desgaste de máquina — antes de sumar filamento/resina y tu tiempo de trabajo.`
        },
        {
          heading: "De archivo laminado a cotización para el cliente en segundos",
          body: `Arrastra tu archivo .3MF, .GCODE o .STL directamente al navegador sin subir modelos confidenciales a ningún servidor.`
        }
      ],
      faqs: [
        {
          q: `¿Cuánta electricidad consume la ${seed.name} por hora?`,
          a: `Promedia unos ${seed.avgWatts}W durante la impresión, lo que equivale a ~${pwrStr}/h con una tarifa de ${kwhStr}/kWh.`
        },
        {
          q: `¿Cómo se calcula la depreciación de la ${seed.name}?`,
          a: `Dividiendo el precio (~${priceStr}) entre ${seed.lifespanHours} horas de vida comercial (~${deprStr}/h para amortizar equipo, boquillas y camas).`
        },
        {
          q: "¿Se suben mis archivos 3D a la nube?",
          a: "Nunca. Todo el análisis de .STL, .3MF y .GCODE ocurre localmente en tu dispositivo."
        }
      ],
      relatedSlugs: seed.relatedSlugs
    }
  }

  if (lang === "fr") {
    return {
      slug: seed.slug,
      category: "printer",
      shortLabel: `Calculateur ${seed.name}`,
      metaTitle: `Calculateur de Coût d'Impression 3D ${seed.name} — Tarif Horaire & Devis (€)`,
      metaDescription: `Calculateur gratuit pour ${seed.name} : consommation ${seed.avgWatts}W, amortissement ${deprStr}/h, ${seed.supportsAms ? "purge AMS, " : ""}marge et devis PDF/PNG.`,
      badge: `${seed.brand} · Profil ${seed.tech}`,
      h1: `Calculateur de Coût et Devis 3D pour ${seed.name}`,
      subtitle: `Chiffrez vos impressions sur ${seed.name} avec précision : puissance moyenne préremplie (${seed.avgWatts}W), amortissement (${priceStr} / ${seed.lifespanHours} h = ${deprStr}/h), taux de rebut et marge en euros.`,
      ctaHref,
      ctaLabel: `Ouvrir le calculateur ${seed.name} (${prof.currencySymbol})`,
      highlights: [
        `Profil ${seed.name} prêt : ${seed.avgWatts}W et ${deprStr}/h d'amortissement`,
        `Analyse 100 % locale dans le navigateur pour ${seed.slicerLabel}`,
        seed.supportsAms
          ? "Calcul automatique des déchets de purge multicolore AMS / flush"
          : "Inclut main-d'œuvre, quincaillerie, inserts et risque d'échec",
        "Export en 1 clic d'une carte PNG et d'un devis PDF A4 avec votre logo"
      ],
      specCards: [
        { label: "Technologie", value: seed.tech === "SLA" ? "Résine MSLA" : "Filament FDM" },
        { label: "Puissance moyenne", value: `${seed.avgWatts} W (~${pwrStr}/h)` },
        { label: "Amortissement", value: `${deprStr}/h (${priceStr})` },
        { label: "Durée de vie", value: `${seed.lifespanHours} h d'impression` }
      ],
      sections: [
        {
          heading: `Coût horaire réel de la ${seed.name}`,
          body: `À ${kwhStr}/kWh, la ${seed.name} consomme environ ${pwrStr}/h d'électricité plus ${deprStr}/h d'usure machine — avant même d'ajouter le matériau, les ratés et votre temps.`
        },
        {
          heading: "Du fichier slicer au devis client en 10 secondes",
          body: `Glissez votre .3MF, .GCODE ou .STL dans le navigateur : les modèles clients restent 100 % privés sur votre appareil.`
        }
      ],
      faqs: [
        {
          q: `Combien d'électricité consomme la ${seed.name} par heure ?`,
          a: `En moyenne ${seed.avgWatts}W pendant l'impression, soit ~${pwrStr}/h à ${kwhStr}/kWh (modifiable dans les paramètres).`
        },
        {
          q: `Comment est calculé l'amortissement de la ${seed.name} ?`,
          a: `Prix d'achat (~${priceStr}) divisé par ${seed.lifespanHours} heures de durée de vie commerciale (~${deprStr}/h).`
        },
        {
          q: "Mes fichiers 3D sont-ils envoyés sur un serveur ?",
          a: "Non. L'analyse .STL, .3MF et .GCODE s'exécute à 100 % localement dans votre navigateur."
        }
      ],
      relatedSlugs: seed.relatedSlugs
    }
  }

  if (lang === "pt") {
    return {
      slug: seed.slug,
      category: "printer",
      shortLabel: `Calculadora ${seed.name}`,
      metaTitle: `Calculadora de Custo de Impressão 3D ${seed.name} — Hora-Máquina e Orçamento (R$)`,
      metaDescription: `Calcule o custo real na ${seed.name}: consumo de ${seed.avgWatts}W, depreciação de ${deprStr}/h, ${seed.supportsAms ? "purga AMS, " : ""}margem e orçamento em PDF/PNG.`,
      badge: `${seed.brand} · Perfil ${seed.tech}`,
      h1: `Calculadora de Custo e Orçamento 3D para ${seed.name}`,
      subtitle: `Precifique pedidos na ${seed.name} em reais sem chutar: perfil pronto com potência média (${seed.avgWatts}W), depreciação (${priceStr} / ${seed.lifespanHours} h = ${deprStr}/h), margem de falha e lucro.`,
      ctaHref,
      ctaLabel: `Abrir calculadora ${seed.name} (${prof.currencySymbol})`,
      highlights: [
        `Perfil ${seed.name} pronto: ${seed.avgWatts}W e ${deprStr}/h de depreciação`,
        `Leitura 100% local no navegador para ${seed.slicerLabel}`,
        seed.supportsAms
          ? "Cálculo automático de desperdício multicolorido AMS / purga"
          : "Inclui mão de obra, pós-processamento, parafusos e taxa de falha",
        "Gere cartões PNG para WhatsApp e orçamentos PDF A4 em 1 clique"
      ],
      specCards: [
        { label: "Tecnologia", value: seed.tech === "SLA" ? "Resina MSLA" : "Filamento FDM" },
        { label: "Potência média", value: `${seed.avgWatts} W (~${pwrStr}/h)` },
        { label: "Depreciação", value: `${deprStr}/h (${priceStr})` },
        { label: "Vida útil", value: `${seed.lifespanHours} h de impressão` }
      ],
      sections: [
        {
          heading: `Custo real da hora-máquina na ${seed.name}`,
          body: `Com energia a ${kwhStr}/kWh, a ${seed.name} gasta cerca de ${pwrStr}/h de eletricidade mais ${deprStr}/h de desgaste do equipamento — antes de somar filamento/resina e seu tempo.`
        },
        {
          heading: "Do arquivo fatiado ao orçamento no WhatsApp em segundos",
          body: `Arraste seu arquivo .3MF, .GCODE ou .STL direto no navegador sem subir modelos confidenciais para servidores.`
        }
      ],
      faqs: [
        {
          q: `Quanto de energia a ${seed.name} gasta por hora?`,
          a: `Média de ${seed.avgWatts}W durante a impressão, equivalente a ~${pwrStr}/h na tarifa de ${kwhStr}/kWh.`
        },
        {
          q: `Como é calculada a depreciação da ${seed.name}?`,
          a: `Valor estimado (${priceStr}) dividido por ${seed.lifespanHours} horas de vida útil comercial (~${deprStr}/h).`
        },
        {
          q: "Meus arquivos 3D são enviados para algum servidor?",
          a: "Não. Todo o processamento de .STL, .3MF e .GCODE ocorre localmente no seu dispositivo."
        }
      ],
      relatedSlugs: seed.relatedSlugs
    }
  }

  if (lang === "it") {
    return {
      slug: seed.slug,
      category: "printer",
      shortLabel: `Calcolatore ${seed.name}`,
      metaTitle: `Calcolatore Costi Stampa 3D ${seed.name} — Tariffa Oraria e Preventivo (€)`,
      metaDescription: `Calcola il costo orario reale su ${seed.name}: consumo ${seed.avgWatts}W, ammortamento ${deprStr}/h, ${seed.supportsAms ? "spurgo AMS, " : ""}margine e preventivo PDF/PNG.`,
      badge: `${seed.brand} · Profilo ${seed.tech}`,
      h1: `Calcolatore Costi e Preventivi 3D per ${seed.name}`,
      subtitle: `Preventiva le stampe su ${seed.name} con precisione in euro: profilo precaricato con potenza media (${seed.avgWatts}W), ammortamento (${priceStr} / ${seed.lifespanHours} h = ${deprStr}/h), scarti e ricarico.`,
      ctaHref,
      ctaLabel: `Apri calcolatore ${seed.name} (${prof.currencySymbol})`,
      highlights: [
        `Profilo ${seed.name} pronto: ${seed.avgWatts}W e ${deprStr}/h di ammortamento`,
        `Analisi 100% locale nel browser per ${seed.slicerLabel}`,
        seed.supportsAms
          ? "Calcolo automatico degli scarti multicolore AMS / spurgo"
          : "Include manodopera, post-produzione, ferramenta e rischio scarti",
        "Esporta schede PNG per WhatsApp e preventivi PDF A4 in 1 clic"
      ],
      specCards: [
        { label: "Tecnologia", value: seed.tech === "SLA" ? "Resina MSLA" : "Filamento FDM" },
        { label: "Potenza media", value: `${seed.avgWatts} W (~${pwrStr}/h)` },
        { label: "Ammortamento", value: `${deprStr}/h (${priceStr})` },
        { label: "Durata stimata", value: `${seed.lifespanHours} h di stampa` }
      ],
      sections: [
        {
          heading: `Costo orario reale della ${seed.name}`,
          body: `Con una tariffa elettrica di ${kwhStr}/kWh, la ${seed.name} consuma circa ${pwrStr}/h di elettricità più ${deprStr}/h di ammortamento macchina — prima ancora di aggiungere materiale e manodopera.`
        },
        {
          heading: "Dal file slicer al preventivo cliente in 10 secondi",
          body: `Trascina il file .3MF, .GCODE o .STL direttamente nel browser: nessun modello riservato viene caricato su server esterni.`
        }
      ],
      faqs: [
        {
          q: `Quanta elettricità consuma la ${seed.name} all'ora?`,
          a: `In media circa ${seed.avgWatts}W durante la stampa, pari a ~${pwrStr}/h con tariffa di ${kwhStr}/kWh.`
        },
        {
          q: `Come si calcola l'ammortamento della ${seed.name}?`,
          a: `Prezzo della stampante (~${priceStr}) diviso ${seed.lifespanHours} ore di utilizzo commerciale (~${deprStr}/h).`
        },
        {
          q: "I file 3D vengono caricati sul cloud?",
          a: "Mai. L'analisi di .STL, .3MF e .GCODE avviene al 100% localmente nel browser."
        }
      ],
      relatedSlugs: seed.relatedSlugs
    }
  }

  // zh
  return {
    slug: seed.slug,
    category: "printer",
    shortLabel: `${seed.name} 3D打印成本计算器`,
    metaTitle: `${seed.name} 3D打印成本与报价计算器 — 电费折旧与利润核算`,
    metaDescription: `免费 ${seed.name} 3D打印成本计算器：预置 ${seed.avgWatts}W 功耗、${deprStr}/小时机器折旧${seed.supportsAms ? "、AMS 换色废料" : ""}，一键导出 PNG/PDF 客户报价单。`,
    badge: `${seed.brand} · ${seed.tech} 预设方案`,
    h1: `${seed.name} 3D打印成本与客户报价计算器`,
    subtitle: `告别按克粗略估价：预载 ${seed.name} 平均功耗（${seed.avgWatts}W）、设备折旧（${priceStr} / ${seed.lifespanHours} 小时 = ${deprStr}/小时）、打印失败损耗与目标利润率。`,
    ctaHref,
    ctaLabel: `打开 ${seed.name} 计算器 (${prof.currencySymbol})`,
    highlights: [
      `预置 ${seed.name} 参数：${seed.avgWatts}W 平均功率与 ${deprStr}/小时折旧`,
      `浏览器本地解析 ${seed.slicerLabel}，模型绝不上传服务器`,
      seed.supportsAms
        ? "自动提取多色打印 AMS 冲刷废料（竹屎/擦料塔）克重与成本"
        : "完整核算人工后处理、五金嵌件、损耗率与平台手续费",
      "一键生成高清 PNG 报价卡片与带工作室 Logo 的 A4 PDF 报价单"
    ],
    specCards: [
      { label: "打印技术", value: seed.tech === "SLA" ? "MSLA 光固化树脂" : "FDM 熔融沉积" },
      { label: "平均功耗", value: `${seed.avgWatts} W (~${pwrStr}/小时)` },
      { label: "机器折旧", value: `${deprStr}/小时 (${priceStr})` },
      { label: "寿命基准", value: `${seed.lifespanHours} 打印小时` }
    ],
    sections: [
      {
        heading: `${seed.name} 每小时真实运行成本`,
        body: `按 ${kwhStr}/度电计算，${seed.name} 每小时电费约 ${pwrStr}，加上每小时 ${deprStr} 的机器与喷嘴/热床折旧，帮助农场主与接单创客守住真实净利。`
      },
      {
        heading: "拖入切片文件，10 秒生成专业报价",
        body: `直接将 .3MF、.GCODE 或 .STL 拖入网页，所有解析与 3D 预览均在本地完成，保护客户保密图纸安全。`
      }
    ],
    faqs: [
      {
        q: `${seed.name} 打印一小时耗电多少？`,
        a: `工作平均功率约 ${seed.avgWatts}W（每小时 ${(seed.avgWatts / 1000).toFixed(2)} 度电），按 ${kwhStr}/度计算约 ${pwrStr}/小时，可在设置中随时修改本地电价。`
      },
      {
        q: `${seed.name} 的折旧费如何计算？`,
        a: `以整机购置成本（约 ${priceStr}）除以 ${seed.lifespanHours} 小时商用寿命，得出约 ${deprStr}/小时的设备摊销。`
      },
      {
        q: "客户的 3D 模型会上传到服务器吗？",
        a: "绝对不会。.STL、.3MF 与 .GCODE 均在您的浏览器本地内存中解析。"
      }
    ],
    relatedSlugs: seed.relatedSlugs
  }
}

const WORKFLOW_TRANSLATIONS: Record<string, Partial<Record<NonEnSeoLocale, WorkflowLocaleCopy>>> = {
  "etsy-3d-print-profit-calculator": {
    ru: {
      shortLabel: "Калькулятор комиссий маркетплейсов и Etsy",
      metaTitle: "Калькулятор прибыли 3D-печати для маркетплейсов и Etsy (комиссии и маржа)",
      metaDescription: "Расчёт чистой прибыли 3D-печати с учётом комиссий площадок (Etsy, Авито, Ozon), отходов AMS, света, износа принтера и брака.",
      badge: "Маржа на маркетплейсах",
      h1: "Калькулятор комиссий и чистой прибыли 3D-печати на маркетплейсах",
      subtitle: "Формула «вес пластика × 3» часто уводит в минус после вычета комиссии площадки, эквайринга, упаковки, продувки AMS и перепечаток. Проверьте реальную чистую маржу каждого товара.",
      ctaLabel: "Рассчитать прибыль с комиссией площадки",
      highlights: [
        "Предвключённый блок комиссий площадки и налога с gross-up пересчётом цены",
        "Автопарсинг веса, времени и AMS-отходов из .3MF и .GCODE",
        "Режимы «Наценка %», «Своя розничная цена» и «Целевая прибыль»",
        "Расчёт партии и времени печати на ферме из нескольких принтеров"
      ],
      sections: [
        { heading: "Почему формула «вес × 3» съедает прибыль", body: "Комиссия площадки (6.5%–15%), упаковка, 10–15 минут снятия поддержек и процент на брак легко забирают половину выручки. Учёт всех статей защищает вашу чистую прибыль." },
        { heading: "Подбор розничной цены под акцию и скидку", body: "Включите режим фиксированной цены или скидки, чтобы заранее увидеть, сколько вы заработаете чистыми на распродаже." }
      ],
      faqs: [
        { q: "Какую комиссию указывать для Etsy или маркетплейсов?", a: "Для Etsy обычно ставят 9.5%–10% (6.5% комиссия + ~3% платёжный шлюз), для локальных площадок — актуальный тариф вашей категории." },
        { q: "Можно ли списывать остатки пластика с катушек?", a: "Да — сохраните товар в Заказы и списывайте граммы со склада катушек в 1 клик." },
        { q: "Работает ли с файлами Bambu Studio и OrcaSlicer?", a: "Да, просто перетащите нарезанный .3MF или .GCODE в окно браузера." }
      ]
    },
    be: {
      shortLabel: "Калькулятар камісій маркетплэйсаў і Etsy",
      metaTitle: "Калькулятар прыбытку 3D-друку з улікам камісій пляцовак і Etsy",
      metaDescription: "Разлік чыстай маржы 3D-друку пасля камісій маркетплэйсаў, адходаў AMS, электрычнасці, амартызацыі і браку.",
      badge: "Маржа для прадаўцоў",
      h1: "Калькулятар камісій і чыстага прыбытку 3D-друку",
      subtitle: "Праверце рэальны прыбытак з кожнай замовы пасля выліку камісій пляцоўкі, упакоўкі, прадзьмуўкі AMS і рызыкі перадруку.",
      ctaLabel: "Разлічыць прыбытак з камісіяй",
      highlights: [
        "Убудаваны ўлік камісіі маркетплэйса і падатку",
        "Аўтаматычны разбор .3MF, .GCODE і .STL у браўзеры",
        "3 рэжымы цаны: нацэнка %, ручная цана і мэтавы прыбытак",
        "Разлік серыі дэталяў на некалькіх прынтарах"
      ],
      sections: [
        { heading: "Чаму «вага × 3» не працуе ў продажы", body: "Камісіі пляцоўкі, упакоўка і зняцце падтрымак лёгка з'ядаюць маржу — поўны разлік паказвае рэальны чысты заробак." },
        { heading: "Тэсціраванне зніжак перад акцыяй", body: "Дадайце зніжку ў % або фіксаванай сумай і адразу ўбачце выніковы прыбытак." }
      ],
      faqs: [
        { q: "Які працэнт камісіі ставіць для Etsy?", a: "Звычайна 9.5%–10% (6.5% транзакцыя + ~3% апрацоўка плацяжу)." },
        { q: "Ці ёсць улік рэшткаў шпуль?", a: "Так, можна захоўваць заказы і спісваць грамы са складу ў 1 клік." },
        { q: "Ці працуе без рэгістрацыі?", a: "Так, увесь разлік даступны імгненна і бясплатна ў браўзеры." }
      ]
    },
    pl: {
      shortLabel: "Kalkulator prowizji Etsy / Allegro i marży 3D",
      metaTitle: "Kalkulator zysku i prowizji Etsy / Allegro dla druku 3D",
      metaDescription: "Oblicz realny zysk ze sprzedaży wydruków 3D na Etsy i Allegro po odliczeniu prowizji, odpadów AMS, prądu, amortyzacji i odrzutów.",
      badge: "Marża E-commerce 3D",
      h1: "Kalkulator prowizji Etsy i marży netto dla druku 3D",
      subtitle: "Sprawdź ile naprawdę zarabiasz na każdej ofercie po uwzględnieniu prowizji marketplace, płatności, odpadów wielokolorowych AMS, pakowania i poprawek.",
      ctaLabel: "Oblicz marżę z prowizją marketplace",
      highlights: [
        "Włączone pole prowizji platformy (np. 9.5% Etsy lub prowizja Allegro) i podatku",
        "Automatyczny odczyt wagi, czasu i odpadów AMS z plików .3MF / .GCODE",
        "Tryby Narzut %, Własna cena detaliczna oraz Docelowy zysk",
        "Kalkulacja serii produkcyjnych na farmie drukarek"
      ],
      sections: [
        { heading: "Dlaczego przelicznik 'waga × 3' zawodzi na Etsy", body: "Prowizje od sprzedaży, pakowanie oraz 10 minut obróbki potrafią pochłonąć większość marży — pełna kalkulacja chroni Twój zysk." },
        { heading: "Symulacja rabatów i cen końcowych", body: "Przetestuj cenę detaliczną lub rabat promocyjny zanim wystawisz ofertę." }
      ],
      faqs: [
        { q: "Jaką prowizję wpisać dla Etsy?", a: "Większość sprzedawców wpisuje 9.5%–10% (6.5% prowizji transakcyjnej + ok. 3% przetwarzania płatności)." },
        { q: "Czy mogę śledzić stan szpul filamentu?", a: "Tak — zapisuj zamówienia i odejmuj zużyte gramy ze stanu magazynowego jednym kliknięciem." },
        { q: "Czy moje pliki .3MF zostają na moim komputerze?", a: "Tak, cała analiza odbywa się w 100% lokalnie w przeglądarce." }
      ]
    },
    de: {
      shortLabel: "Etsy 3D-Druck Gebühren- & Gewinnrechner",
      metaTitle: "Etsy 3D-Druck Preis-, Gebühren- & Gewinnmargen-Rechner (€)",
      metaDescription: "Berechnen Sie Ihren echten Etsy 3D-Druck-Gewinn nach 6,5 % Transaktionsgebühr, Zahlungsabwicklung, AMS-Abfall, Strom und Druckverschleiß.",
      badge: "Etsy Seller Margen-Tool",
      h1: "Etsy 3D-Druck Kosten-, Gebühren- & Margenrechner",
      subtitle: "Prüfen Sie Ihre echte Nettomarge pro Bestellung nach Marktplatzgebühren, Mehrfarben-Spülverlusten, Verpackungszeit und Fehldruck-Puffer.",
      ctaLabel: "Etsy 3D-Druck Gewinn berechnen (€)",
      highlights: [
        "Voraktiviertes Feld für Marktplatzgebühren (~9,5 % Etsy gesamt) & Steuern",
        "Liest Gewicht, Druckzeit & AMS-Purge-Abfall automatisch aus .3MF / .GCODE",
        "3 Modi: Aufschlag %, Manueller Verkaufspreis oder Zielgewinn (€)",
        "Serienkalkulation für Print-Farmen mit mehreren Druckern"
      ],
      sections: [
        { heading: "Warum 'Filamentgewicht × 3' auf Etsy Geld verbrennt", body: "Gebühren, Verpackung und Nacharbeit fressen pauschale Schätzungen schnell auf. Mit echter Stückkostenrechnung bleibt jede SKU profitabel." },
        { heading: "Verkaufspreise & Rabattaktionen testen", body: "Simulieren Sie 10 %–20 % Sale-Rabatte vorab und sehen Sie sofort den verbleibenden Reingewinn." }
      ],
      faqs: [
        { q: "Welchen Gebührensatz sollte ich für Etsy eintragen?", a: "Typisch sind ca. 9,5 %–10 % (6,5 % Transaktionsgebühr + ~3 % Zahlungsabwicklung; ggf. mehr bei Offsite Ads)." },
        { q: "Kann ich Spulenbestände verwalten?", a: "Ja, speichern Sie Aufträge und buchen Sie verbrauchte Gramm per Klick von Ihren Spulen ab." },
        { q: "Bleiben meine 3D-Dateien lokal?", a: "Ja, alle .STL-, .3MF- und .GCODE-Dateien werden ausschließlich lokal im Browser verarbeitet." }
      ]
    },
    es: {
      shortLabel: "Calculadora de Comisiones y Ganancia Etsy 3D",
      metaTitle: "Calculadora de Precios, Comisiones y Margen Etsy para Impresión 3D",
      metaDescription: "Calcula tu ganancia neta real vendiendo impresiones 3D en Etsy tras comisiones, purga AMS, electricidad, depreciación y fallos.",
      badge: "Margen para Vendedores Etsy",
      h1: "Calculadora de Costos, Comisiones Etsy y Margen 3D",
      subtitle: "Descubre tu beneficio neto real por pedido descontando comisiones de plataforma, purga multicolor AMS, mano de obra de empaque y reimpresiones.",
      ctaLabel: "Calcular margen con comisión de plataforma",
      highlights: [
        "Campo de comisión de marketplace preactivado (~9.5% Etsy) e impuestos",
        "Extrae gramos, tiempo y purga AMS automáticamente desde .3MF / .GCODE",
        "Modos de Margen %, Precio Manual y Ganancia Objetivo",
        "Cálculo por lotes para granjas de impresión 3D"
      ],
      sections: [
        { heading: "Por qué multiplicar el filamento por 3 falla en Etsy", body: "Las tarifas de transacción, pasarela de pago y tiempo de limpieza reducen drásticamente el margen si no los incluyes en la fórmula." },
        { heading: "Simula descuentos antes de lanzar ofertas", body: "Prueba precios psicológicos y descuentos porcentuales viendo al instante tu ganancia limpia." }
      ],
      faqs: [
        { q: "¿Qué porcentaje de comisión pongo para Etsy?", a: "La mayoría de vendedores usan 9.5%–10% (6.5% de comisión Etsy + ~3% de procesamiento de pago)." },
        { q: "¿Puedo descontar filamento de mis bobinas?", a: "Sí, guarda pedidos y descuenta gramos del inventario en un clic." },
        { q: "¿Se suben mis archivos a algún servidor?", a: "No, todo se procesa localmente en tu navegador." }
      ]
    },
    zh: {
      shortLabel: "电商与跨境平台 3D打印利润计算器",
      metaTitle: "Etsy / 跨境电商 3D打印手续费与净利润计算器",
      metaDescription: "精准核算扣除平台佣金、支付手续费、AMS 换色废料、电费折旧与失败率后的 3D打印真实净利率。",
      badge: "电商卖家利润工具",
      h1: "Etsy 与电商平台 3D打印佣金及利润计算器",
      subtitle: "自动计入平台抽成、多色冲刷废料、人工打磨打包与重打损耗，清晰掌握每一单的真实到手利润。",
      ctaLabel: "打开电商利润计算器",
      highlights: [
        "预设平台佣金比例与税费反推公式",
        "拖入 .3MF / .GCODE 自动读取克重、打印时长与 AMS 废料",
        "支持加成比例、自定义售价、目标利润三种定价模式",
        "多机农场批量生产工时与单件摊销测算"
      ],
      sections: [
        { heading: "告别“耗材成本×3”的粗放定价", body: "平台抽成、打包耗材与人工后处理往往占掉隐形成本大头，精细化核算让爆款不再白忙活。" },
        { heading: "促销折扣利润预演", body: "一键测试打折促销后的真实净利与毛利率。" }
      ],
      faqs: [
        { q: "Etsy 平台手续费一般填多少？", a: "通常建议填写 9.5%–10%（6.5% 交易佣金 + 约 3% 支付处理费）。" },
        { q: "支持耗材余量扣减吗？", a: "支持，保存订单后可一键扣减对应料盘剩余克数并跨端同步。" },
        { q: "切片文件会上传云端吗？", a: "不会，所有解析均在浏览器本地完成。" }
      ]
    }
  },
  "bambu-ams-purge-waste-calculator": {
    ru: {
      shortLabel: "Калькулятор отходов продувки Bambu AMS",
      metaTitle: "Калькулятор продувки Bambu Lab AMS и многоцветной 3D-печати (.3MF)",
      metaDescription: "Автоматический расчёт веса и стоимости AMS-отходов (продувки и башни очистки) из файлов Bambu Studio и OrcaSlicer .3MF / .GCODE.",
      badge: "Многоцветная печать AMS / MMU",
      h1: "Калькулятор стоимости продувки Bambu Lab AMS и многоцветной печати",
      subtitle: "На одиночной цветной фигурке в «отходы» AMS и башню очистки может улететь больше пластика, чем весит сама модель. Перетащите нарезанный .3MF или .GCODE — калькулятор сам разделит вес детали и продувки.",
      ctaLabel: "Открыть калькулятор AMS-продувки",
      highlights: [
        "Сам вытаскивает граммы flush/purge и вес модели из Bambu Studio / OrcaSlicer",
        "Наглядно показывает выгоду печати полного стола (8–12 шт.) вместо 1 детали",
        "Поддержка нескольких катушек разных цветов и материалов в одном заказе",
        "100% локально в браузере без отправки файлов на сервер"
      ],
      sections: [
        { heading: "Почему штучная цветная печать уводит в минус", body: "Смена цвета на слое тратит одинаковый объём продувки как для 1 фигурки, так и для 10 штук на столе. Учёт AMS-отходов позволяет честно считать штучные заказы и давать скидку за тираж." },
        { heading: "Мгновенный импорт из .gcode.3mf и .gcode", body: "Экспортируйте нарезанный стол из Bambu Studio или OrcaSlicer и бросьте файл в браузер — все поля заполнятся сами." }
      ],
      faqs: [
        { q: "Из какого файла считывается вес продувки AMS?", a: "Из нарезанного файла .gcode.3mf или .gcode (Bambu Studio / OrcaSlicer), где записаны метаданные расхода и flush-отходов." },
        { q: "Как снизить долю отходов AMS в цене детали?", a: "Заполняйте стол партией одинаковых моделей — тогда фиксированный расход на смену цветов разделится на все изделия." },
        { q: "Подходит ли для Creality CFS и Prusa MMU?", a: "Да, поддерживаются любые слайсеры с метаданными продувки или ручной ввод граммов очистки." }
      ]
    },
    be: {
      shortLabel: "Калькулятар адходаў прадзьмуўкі Bambu AMS",
      metaTitle: "Калькулятар прадзьмуўкі Bambu Lab AMS і шматколернага 3D-друку",
      metaDescription: "Аўтаматычны разлік вагі і кошту адходаў AMS з файлаў Bambu Studio і OrcaSlicer .3MF / .GCODE.",
      badge: "Шматколерны друк AMS",
      h1: "Калькулятар адходаў прадзьмуўкі Bambu Lab AMS",
      subtitle: "Пры шматколерным друку на прадзьмуўку сопла часта сыходзіць да 50%–100% дадатковага пластыку. Загрузіце .3MF або .GCODE для дакладнага ўліку.",
      ctaLabel: "Адкрыць калькулятар AMS",
      highlights: [
        "Чытае грамы flush/purge з нарэзаных файлаў Bambu Studio і OrcaSlicer",
        "Паказвае эканомію пры друку партыі на поўным стале",
        "Дазваляе дадаваць некалькі шпуль у адзін праект",
        "Працуе цалкам лакальна ў браўзеры"
      ],
      sections: [
        { heading: "Чаму важна лічыць прадзьмуўку асобна", body: "Змена колеру адбываецца на кожным слоі незалежна ад колькасці фігурак на стале — дакладны разлік ратуе маржу." },
        { heading: "Імгненны разбор .gcode.3mf", body: "Перацягніце нарэзаны файл са слайсера, і вага мадэлі ды адходаў падставіцца аўтаматычна." }
      ],
      faqs: [
        { q: "Які фармат файла патрэбны для аўтаразліку AMS?", a: "Нарэзаны .gcode.3mf або .gcode з Bambu Studio ці OrcaSlicer." },
        { q: "Як зменшыць кошт прадзьмуўкі на адзінку?", a: "Друкуйце адразу 6–12 аднолькавых дэталяў на адным стале." },
        { q: "Ці падыходзіць для Creality CFS і Prusa MMU?", a: "Так, падтрымліваюцца ўсе шматколерныя сістэмы." }
      ]
    },
    pl: {
      shortLabel: "Kalkulator odpadów Bambu Lab AMS (Purge Waste)",
      metaTitle: "Kalkulator odpadów AMS Bambu Lab i druku wielokolorowego (.3MF)",
      metaDescription: "Automatycznie odczytaj gramy odpadów flush/purge AMS z plików Bambu Studio i OrcaSlicer .3MF/.GCODE i policz realny koszt wydruku.",
      badge: "Druk Wielokolorowy AMS",
      h1: "Kalkulator odpadów czyszczenia dyszy Bambu Lab AMS",
      subtitle: "Przy pojedynczej figurce wielokolorowej odpady AMS i wieża czyszcząca potrafią zużyć więcej filamentu niż sam model. Upuść pocięty plik .3MF lub .GCODE, aby policzyć to automatycznie.",
      ctaLabel: "Otwórz kalkulator AMS",
      highlights: [
        "Automatyczny odczyt wagi modelu i odpadów flush z Bambu Studio / OrcaSlicer",
        "Pokazuje jak druk pełnego stołu obniża koszt jednostkowy",
        "Obsługa wielu szpul i kolorów w jednym zleceniu",
        "100% prywatności — parsowanie lokalnie w przeglądarce"
      ],
      sections: [
        { heading: "Ekonomia druku wielokolorowego", body: "Zmiana koloru na warstwie kosztuje tyle samo filamentu dla 1 sztuki, co dla 10 sztuk na stole — wyceniaj pojedyncze sztuki bez strat." },
        { heading: "Błyskawiczny import .gcode.3mf", body: "Przeciągnij wyeksportowany plik ze slicera, a waga, odpady i czas uzupełnią się same." }
      ],
      faqs: [
        { q: "Które pliki 3MF zawierają dane o odpadach AMS?", a: "Pocięte pliki .gcode.3mf oraz .gcode wyeksportowane z Bambu Studio lub OrcaSlicer." },
        { q: "Jak obniżyć koszt odpadów AMS na sztukę?", a: "Zapełnij stół kilkoma kopiami modelu, dzieląc stały koszt wieży i płukania na całą serię." },
        { q: "Czy działa też z Creality CFS i Prusa MMU?", a: "Tak, obsługuje każdy G-code z metadanymi czyszczenia lub ręczne wpisanie gramów." }
      ]
    },
    de: {
      shortLabel: "Bambu Lab AMS Spülverlust- & Poop-Rechner",
      metaTitle: "Bambu Lab AMS Purge-Waste & Mehrfarben-Kostenrechner (.3MF & .GCODE)",
      metaDescription: "Lesen Sie AMS-Spülverluste (Flush/Purge & Prime Tower) automatisch aus Bambu Studio & OrcaSlicer .3MF/.GCODE Dateien aus.",
      badge: "AMS / MMU Mehrfarben-Kalkulation",
      h1: "Bambu Lab AMS Spülverlust- & Mehrfarben-Kostenrechner",
      subtitle: "Bei einzelnen Mehrfarben-Drucken verbrauchen AMS-Spülung und Reinigungsturm oft mehr Filament als das Bauteil selbst. Ziehen Sie Ihre geslicte .3MF- oder .GCODE-Datei direkt in den Browser.",
      ctaLabel: "AMS Spülverlust-Rechner öffnen",
      highlights: [
        "Extrahiert Bauteilgewicht und AMS-Flush-Gramm automatisch aus Bambu Studio / OrcaSlicer",
        "Zeigt den Stückkostenvorteil voller Druckplatten bei Serienaufträgen",
        "Mehrere Spulen und Materialien pro Auftrag kombinierbar",
        "100 % lokale Verarbeitung im Browser ohne Datei-Upload"
      ],
      sections: [
        { heading: "Warum Einzelstücke im Mehrfarbendruck oft Verlust machen", body: "Farbwechsel pro Schicht fallen unabhängig von der Stückzahl auf dem Druckbett nur einmal an — kalkulieren Sie Einzelstücke und Mengenrabatte exakt." },
        { heading: "Direkter .gcode.3mf & .GCODE Import", body: "Einfach die geslicte Datei hineinziehen: Druckzeit, Modellgewicht und Purge-Abfall werden sofort übernommen." }
      ],
      faqs: [
        { q: "Welche 3MF-Dateien enthalten das AMS-Spülgewicht?", a: "Geslicte .gcode.3mf- oder .gcode-Exporte aus Bambu Studio und OrcaSlicer." },
        { q: "Wie senke ich den AMS-Abfall pro Bauteil?", a: "Drucken Sie mehrere identische Teile auf einer Platte, sodass sich Spül- und Turmgewicht auf alle Teile verteilt." },
        { q: "Funktioniert das auch für Creality CFS und Prusa MMU3?", a: "Ja, sowohl automatisch über Slicer-Metadaten als auch per manueller Grammeingabe." }
      ]
    },
    es: {
      shortLabel: "Calculadora de Purga y Desperdicio Bambu AMS",
      metaTitle: "Calculadora de Purga Bambu Lab AMS y Costo Multicolor (.3MF)",
      metaDescription: "Extrae automáticamente los gramos de purga AMS y torre de limpieza desde archivos .3MF y .GCODE de Bambu Studio y OrcaSlicer.",
      badge: "Costo Multicolor AMS / MMU",
      h1: "Calculadora de Desperdicio de Purga Bambu Lab AMS",
      subtitle: "En figuras multicolor individuales, la purga del AMS puede gastar más plástico que la propia pieza. Arrastra tu .3MF o .GCODE laminado para calcularlo al instante.",
      ctaLabel: "Abrir calculadora de purga AMS",
      highlights: [
        "Lee gramos exactos de modelo y purga desde Bambu Studio / OrcaSlicer",
        "Muestra cómo llenar la cama reduce el costo de purga por unidad",
        "Soporta múltiples bobinas y colores en un mismo presupuesto",
        "Análisis 100% local en tu navegador"
      ],
      sections: [
        { heading: "Economía real de la impresión multicolor", body: "El cambio de filamento ocurre una vez por capa haya 1 o 12 piezas en la cama — cotiza prototipos únicos sin perder dinero." },
        { heading: "Lectura instantánea de .gcode.3mf", body: "Suelta tu archivo laminado y obtén tiempo, peso neto y desperdicio de inmediato." }
      ],
      faqs: [
        { q: "¿Qué archivo necesito para leer la purga automáticamente?", a: "Un archivo laminado .gcode.3mf o .gcode exportado desde Bambu Studio u OrcaSlicer." },
        { q: "¿Cómo reducir el costo de purga por pieza?", a: "Imprime lotes llenando la placa para dividir la purga fija entre todas las unidades." },
        { q: "¿Sirve para Creality CFS y Prusa MMU?", a: "Sí, es compatible con cualquier sistema multicolor." }
      ]
    },
    zh: {
      shortLabel: "拓竹 Bambu AMS 多色换色废料计算器",
      metaTitle: "拓竹 Bambu Lab AMS 冲刷废料（竹屎/擦料塔）成本计算器 (.3MF)",
      metaDescription: "自动解析 Bambu Studio 与 OrcaSlicer .3MF/.GCODE 文件中的 AMS 换色冲刷克重、擦料塔成本与满盘摊销单价。",
      badge: "AMS 多色打印核算",
      h1: "拓竹 Bambu Lab AMS 换色废料与多色打印成本计算器",
      subtitle: "单件多色手办的冲刷废料（“竹屎”）和擦料塔往往比模型本身还费料。拖入切片后的 .3MF 或 .GCODE，自动拆分模型净重与换色损耗。",
      ctaLabel: "打开 AMS 废料成本计算器",
      highlights: [
        "自动读取 Bambu Studio / OrcaSlicer 切片文件中的模型克重与冲刷废料克重",
        "直观对比单件打印与满盘批量生产的单件废料摊销",
        "支持同一订单添加多盘不同颜色与材质耗材",
        "100% 浏览器本地解析，无需上传服务器"
      ],
      sections: [
        { heading: "为什么多色单件接单容易亏钱？", body: "每层换色冲刷消耗是固定的，打 1 个和打满一盘的废料几乎相同——单独核算冲刷克重才能准确给单件和批量客户报价。" },
        { heading: "一键导入 .gcode.3mf 与 .gcode", body: "从切片软件导出切片文件拖入网页，打印时长、耗材与废料自动填入。" }
      ],
      faqs: [
        { q: "哪种 3MF 文件包含 AMS 冲刷克重？", a: "请从 Bambu Studio 或 OrcaSlicer 导出已切片的 .gcode.3mf 或 .gcode 文件。" },
        { q: "如何降低多色打印的单件废料成本？", a: "尽量满盘排版打印多件相同模型，将固定换色损耗分摊到每件产品。" },
        { q: "支持 Creality CFS 和 Prusa MMU 吗？", a: "完全支持，也可手动输入或微调冲刷克数。" }
      ]
    }
  },
  "3d-print-pricing-calculator": {
    ru: {
      shortLabel: "Формула расчёта цены 3D-печати на заказ",
      metaTitle: "Калькулятор цены 3D-печати на заказ — Сколько брать с клиента",
      metaDescription: "Коммерческий онлайн-калькулятор 3D-печати: пластик, смола, свет, амортизация принтера, труд, брак, налоги и готовое КП в PNG/PDF.",
      badge: "Коммерческая формула цены",
      h1: "Калькулятор стоимости и прибыли 3D-печати на заказ",
      subtitle: "Рассчитайте полную себестоимость детали с учётом материала, машино-часов, электричества, ручной постобработки, фурнитуры и риска брака — и отправьте клиенту красивую смету в 1 клик.",
      ctaLabel: "Открыть студию расчёта цены",
      highlights: [
        "Полная юнит-экономика: материал + свет + износ + труд + фурнитура + брак %",
        "3 режима: Наценка %, Своя цена или Целевая прибыль",
        "Минимальный чек, округление цены и коэффициент за срочность",
        "Экспорт клиентской PNG-карточки и A4 PDF сметы"
      ],
      sections: [
        { heading: "Полная формула себестоимости 3D-печати", body: "Себестоимость = Материал + Продувка AMS + Фурнитура + Часы × (кВт·ч + Амортизация) + Труд + Риск брака %. Сверху добавляется ваша маржа и налог." },
        { heading: "Синхронизация склада между ПК, Telegram и Android", body: "Ведите реальный парк принтеров, остатки катушек и статусы заказов от расчёта до оплаты." }
      ],
      faqs: [
        { q: "Какую наценку обычно ставят на 3D-печать на заказ?", a: "Обычно 100%–200% к полной себестоимости (уже включающей амортизацию и труд) плюс минимальный порог заказа." },
        { q: "Почему опасно считать только за грамм пластика?", a: "Тонкая высокая деталь на 30 г может занимать принтер 9 часов. Учёт и веса, и времени защищает ресурс оборудования." },
        { q: "Сервис бесплатный?", a: "Да, парсинг файлов, расчёт и генерация КП работают бесплатно прямо в браузере." }
      ]
    },
    be: {
      shortLabel: "Формула разліку цаны 3D-друку на заказ",
      metaTitle: "Калькулятар цаны 3D-друку на заказ — Сабекошт і Прыбытак",
      metaDescription: "Бясплатны камерцыйны калькулятар 3D-друку: філамент, смала, святло, амартызацыя, праца, брак і каштарыс кліенту ў PNG/PDF.",
      badge: "Камерцыйная формула",
      h1: "Калькулятар сабекошту і цаны 3D-друку для кліентаў",
      subtitle: "Разлічыце поўны сабекошт вырабу з улікам пластыку, часу працы прынтара, электраэнергіі, ручной апрацоўкі і рызыкі браку.",
      ctaLabel: "Адкрыць калькулятар 3D-друку",
      highlights: [
        "Поўная эканоміка FDM і SLA друку ў адным акне",
        "3 рэжымы: Нацэнка %, Ручная цана і Мэтавы прыбытак",
        "Мінімальны заказ, акругленне і нацэнка за тэрміновасць",
        "Гатовая PNG-картка і A4 PDF каштарыс у 1 клік"
      ],
      sections: [
        { heading: "Чаму важна лічыць і грамы, і гадзіны", body: "Лёгкая высокая дэталь можа друкавацца цэлы дзень — спалучэнне вагі і машына-гадзін абараняе ваш заробак." },
        { heading: "Склад шпуль і сінхранізацыя", body: "Захоўвайце свае прынтары, пластыкі і гісторыю заказаў паміж ПК і смартфонам." }
      ],
      faqs: [
        { q: "Якую нацэнку ставяць майстэрні 3D-друку?", a: "Звычайна 100%–200% да поўнага сабекошту плюс мінімальны чэк замовы." },
        { q: "Ці падтрымліваюцца цэны ў беларускіх рублях (Br)?", a: "Так, поўная падтрымка Br і беларускай мовы ва ўсіх каштарысах." },
        { q: "Ці трэба рэгістравацца для разліку?", a: "Не, калькулятар працуе адразу без рэгістрацыі." }
      ]
    },
    pl: {
      shortLabel: "Jak wycenić druk 3D na zamówienie",
      metaTitle: "Kalkulator wyceny druku 3D — Ile brać za wydruk ($/g i $/h)",
      metaDescription: "Komercyjny kalkulator wyceny druku 3D: filament, żywica, prąd, amortyzacja drukarki, robocizna, ryzyko błędu oraz oferty PDF/PNG.",
      badge: "Formuła Wyceny B2B",
      h1: "Kalkulator kosztów i wyceny druku 3D dla klientów",
      subtitle: "Oblicz pełny koszt jednostkowy obejmujący materiał, roboczogodziny maszyny, prąd, obróbkę, inserty i odrzuty — a następnie wyślij profesjonalną ofertę.",
      ctaLabel: "Uruchom studio wyceny druku 3D",
      highlights: [
        "Pełna ekonomia: materiał + prąd + amortyzacja + praca + akcesoria + odrzut %",
        "3 tryby wyceny: Narzut %, Cena ręczna lub Docelowy zysk",
        "Minimalna kwota zamówienia, zaokrąglanie cen i dopłata ekspresowa",
        "Karta wyceny PNG do schowka oraz dokument A4 PDF"
      ],
      sections: [
        { heading: "Kompletny wzór na wycenę druku 3D", body: "Połączenie kosztu grama materiału oraz stawki godzinowej drukarki gwarantuje zysk zarówno na szybkich uchwytach, jak i długich wydrukach." },
        { heading: "Dla freelancerów i małych farm druku 3D", body: "Zarządzaj magazynem szpul, flotą drukarek i historią zleceń między PC a Androidem." }
      ],
      faqs: [
        { q: "Jaka marża jest standardem w usługach druku 3D?", a: "Zazwyczaj 100%–200% narzutu ponad pełny koszt wytworzenia wraz z minimalną opłatą startową." },
        { q: "Dlaczego wycena wyłącznie z wagi jest ryzykowna?", a: "Cienki, wysoki detal o wadze 30g może blokować drukarkę przez 9 godzin — czas maszyny musi być wliczony." },
        { q: "Czy kalkulator wymaga rejestracji?", a: "Nie, wyceny i eksport PDF/PNG działają od razu w przeglądarce." }
      ]
    },
    de: {
      shortLabel: "3D-Druck Preiskalkulator für Aufträge",
      metaTitle: "3D-Druck Preiskalkulator — Was für 3D-Drucke verlangen? (€/g & €/Std.)",
      metaDescription: "Kommerzieller 3D-Druck Kostenrechner: Material, Strom, Maschinenabschreibung, Arbeitszeit, Ausschussrisiko, Steuern und PDF/PNG-Angebot.",
      badge: "Kommerzielle Preisformel",
      h1: "3D-Druck Kosten- & Kundenpreis-Rechner",
      subtitle: "Berechnen Sie Ihre wahren Selbstkosten aus Filament/Resin, Maschinenstunden, Strom, Nacharbeit, Einpressmuttern und Fehlerrisiko — inklusive fertigem Kundenangebot.",
      ctaLabel: "3D-Druck Preisstudio starten",
      highlights: [
        "Vollständige Stückkosten: Material + Energie + Abschreibung + Arbeit + Ausschuss %",
        "3 Preismodi: Aufschlag %, Wunschpreis oder Zielgewinn (€)",
        "Mindestbestellwert, Preisrundung & Express-Zuschlag",
        "Sofortiger Export als PNG-Angebotskarte & A4-PDF"
      ],
      sections: [
        { heading: "Gewicht + Maschinenzeit statt Bauchgefühl", body: "Ein filigranes 30g-Bauteil kann den Drucker 9 Stunden belegen — die Kombination aus Grammpreis und Stundensatz sichert Ihre Marge." },
        { heading: "Für Einzel-Maker & kleine Print-Farmen", body: "Verwalten Sie Druckerflotte, Spulenlager und Auftragsstatus geräteübergreifend." }
      ],
      faqs: [
        { q: "Welcher Gewinnaufschlag ist im 3D-Druck-Service üblich?", a: "Meist 100 %–200 % Aufschlag auf die vollen Selbstkosten zuzüglich eines Mindestauftragswerts." },
        { q: "Sieht der Kunde meine interne Marge auf dem PDF/PNG?", a: "Nein, Kundenangebote zeigen nur Projektdaten, Material, Stückzahl und Endpreis." },
        { q: "Ist das Tool kostenlos nutzbar?", a: "Ja, direkt im Browser ohne Pflichtregistrierung." }
      ]
    },
    es: {
      shortLabel: "Cuánto cobrar por impresión 3D",
      metaTitle: "Calculadora de Precios de Impresión 3D — Cuánto Cobrar al Cliente",
      metaDescription: "Calculadora comercial gratuita de impresión 3D: filamento, resina, luz, depreciación, mano de obra, fallos y presupuestos PNG/PDF.",
      badge: "Fórmula Comercial 3D",
      h1: "Calculadora de Costos y Precios de Impresión 3D",
      subtitle: "Calcula el costo real sumando material, horas de máquina, electricidad, postprocesado, insertos, merma e impuestos — y envía una cotización limpia en 1 clic.",
      ctaLabel: "Abrir estudio de precios 3D",
      highlights: [
        "Economía completa: material + energía + desgaste + trabajo + merma %",
        "3 modos: Margen %, Precio manual o Ganancia objetivo",
        "Pedido mínimo, redondeo comercial y recargo por urgencia",
        "Exporta tarjeta PNG y presupuesto PDF A4 al instante"
      ],
      sections: [
        { heading: "Combina gramos y horas de máquina", body: "Una pieza ligera pero alta puede ocupar tu impresora todo el día; cobrar peso más tiempo protege tu rentabilidad." },
        { heading: "Inventario de bobinas y sincronización", body: "Guarda tus impresoras, materiales y pedidos entre PC, móvil y Android." }
      ],
      faqs: [
        { q: "¿Qué margen de ganancia se suele cobrar en impresión 3D?", a: "Normalmente entre 100% y 200% sobre el costo total real más un cargo mínimo por pedido." },
        { q: "¿El cliente ve mi margen interno en el PDF?", a: "No, el presupuesto del cliente solo muestra detalles técnicos, cantidad, descuento opcional y precio final." },
        { q: "¿Necesito registrarme para usarla?", a: "No, funciona gratis directamente en el navegador." }
      ]
    },
    zh: {
      shortLabel: "3D打印接单定价与利润计算器",
      metaTitle: "3D打印接单报价计算器 — 如何科学核算每克与每小时收费",
      metaDescription: "免费专业 3D打印成本与报价工具：综合耗材、电费、设备折旧、人工后处理、失败损耗与税费，一键导出 PNG/PDF 报价单。",
      badge: "商业接单定价公式",
      h1: "3D打印全成本与客户报价计算器",
      subtitle: "告别拍脑袋估价：完整计入线材/树脂、机器工时、电费、五金嵌件、人工打磨与翻车损耗率，一键生成专业客户报价卡。",
      ctaLabel: "启动 3D打印定价工作台",
      highlights: [
        "完整单件经济模型：耗材 + 电费 + 折旧 + 人工 + 五金 + 损耗率%",
        "三种定价模式：利润加成%、手动改价、目标净利反推",
        "支持最低起印价、价格取整与加急订单倍率",
        "一键复制高清 PNG 报价图或导出 A4 PDF 报价单"
      ],
      sections: [
        { heading: "为什么不能只按克重收费？", body: "一个 30 克的薄壁高件可能占用打印机 9 小时，结合克重与机器工时才能守住设备产出收益。" },
        { heading: "跨平台料盘库存与订单管理", body: "支持保存打印机、耗材余量自动扣减，并在电脑、手机网页、Telegram 与安卓端同步。" }
      ],
      faqs: [
        { q: "定制 3D打印通常设多少利润加成？", a: "常见定制工作室会在全成本（已含折旧与人工）基础上设置 100%–200% 加成，并设定最低起步价。" },
        { q: "导出的报价单会暴露我的内部成本和利润吗？", a: "不会，客户版 PNG/PDF 仅展示项目规格、材质、数量与最终应付价格。" },
        { q: "无需注册也能用吗？", a: "是的，打开浏览器即可免费解析文件并生成报价。" }
      ]
    }
  },
  "3mf-print-cost-calculator": {
    ru: {
      shortLabel: "Онлайн-калькулятор расчёта из .3MF файла",
      metaTitle: "Онлайн-калькулятор стоимости 3D-печати из .3MF (Bambu, Orca, Prusa)",
      metaDescription: "Перетащите нарезанный .3MF файл в браузер: автоизвлечение веса пластика, продувки AMS, времени печати, превью стола и расчёт КП.",
      badge: "Парсер .3MF в браузере",
      h1: "Онлайн-калькулятор 3D-печати по файлу .3MF",
      subtitle: "Сбросьте нарезанный проект .3MF / .gcode.3mf из Bambu Studio, OrcaSlicer или PrusaSlicer — вес, время, отходы AMS и рендер стола подтянутся мгновенно без загрузки файла на сервер.",
      ctaLabel: "Загрузить .3MF в калькулятор",
      highlights: [
        "Автоматически достаёт рендер стола из .3MF для вставки в PNG/PDF смету",
        "Считывает точное время печати, вес модели и отходы продувки AMS",
        "100% приватность — NDA-модели клиентов не покидают ваш компьютер",
        "Работает на ПК, смартфонах и в Android-приложении"
      ],
      sections: [
        { heading: "Превью модели из .3MF сразу в коммерческом предложении", body: "Рендер нарезанной пластины из Bambu Studio / OrcaSlicer автоматически попадает на карточку КП для клиента." },
        { heading: "Нарезанный .gcode.3mf vs сырой проект .3mf", body: "Для точного времени до минуты экспортируйте нарезанный .gcode.3mf; для быстрой оценки без слайсера можно кинуть сырой .STL." }
      ],
      faqs: [
        { q: "Почему из обычного .3MF не подтянулось время печати?", a: "Ненарезанный .3MF хранит только геометрию; экспортируйте нарезанный .gcode.3mf или .gcode, чтобы внутри были точные расчёты слайсера." },
        { q: "Безопасно ли загружать коммерческие .3MF файлы?", a: "Да, распаковка .3MF идёт в оперативной памяти вашего браузера без сетевых запросов." },
        { q: "Можно ли поменять цену пластика после загрузки файла?", a: "Конечно — выберите любую катушку со склада или введите свою цену за кг." }
      ]
    },
    be: {
      shortLabel: "Анлайн-калькулятар разліку з .3MF файла",
      metaTitle: "Анлайн-калькулятар кошту 3D-друку з .3MF (Bambu Studio, OrcaSlicer)",
      metaDescription: "Перацягніце нарэзаны .3MF файл у браўзер: вага, прадзьмуўка AMS, час друку і прэв'ю стала для каштарыса кліенту.",
      badge: "Лакальны парсер .3MF",
      h1: "Анлайн-калькулятар 3D-друку па файле .3MF",
      subtitle: "Загрузіце нарэзаны .3MF / .gcode.3mf з Bambu Studio або OrcaSlicer — вага, час, адходы AMS і выява мадэлі падцягнуцца імгненна.",
      ctaLabel: "Адкрыць .3MF калькулятар",
      highlights: [
        "Дастае ўбудаваную выяву стала з .3MF для PNG/PDF каштарыса",
        "Дакладны час друку, грамы філаменту і адходы прадзьмуўкі",
        "Файлы ніколі не адпраўляюцца на сервер",
        "Працуе на ПК і мабільных прыладах"
      ],
      sections: [
        { heading: "Візуальны каштарыс за секунды", body: "Прэв'ю мадэлі з .3MF аўтаматычна трапляе ў гатовую картку для кліента." },
        { heading: "Які .3MF экспартаваць са слайсера?", body: "Выбірайце экспарт нарэзанага файла (.gcode.3mf), каб захаваць дакладны час і расход пластыку." }
      ],
      faqs: [
        { q: "Чаму ў сырым .3MF няма часу друку?", a: "Час з'яўляецца пасля нарэзкі (slice) і экспарту ў .gcode.3mf або .gcode." },
        { q: "Ці бяспечна для NDA-мадэляў?", a: "Так, файл распакоўваецца толькі ў памяці вашага браўзера." },
        { q: "Ці можна выбраць сваю шпулю са складу?", a: "Так, у 1 клік пасля загрузкі файла." }
      ]
    },
    pl: {
      shortLabel: "Kalkulator kosztów druku 3D z pliku .3MF",
      metaTitle: "Kalkulator kosztów druku 3D online z pliku .3MF (Bambu, Orca, Prusa)",
      metaDescription: "Upuść pocięty plik .3MF w przeglądarce: automatyczny odczyt gramów, odpadów AMS, czasu druku, miniaturki stołu i gotowa wycena.",
      badge: "Parser .3MF w przeglądarce",
      h1: "Kalkulator wyceny druku 3D z plików .3MF",
      subtitle: "Przeciągnij pocięty plik .3MF / .gcode.3mf z Bambu Studio, OrcaSlicer lub PrusaSlicer — waga, czas, odpady AMS i podgląd modelu załadują się bez wysyłania pliku na serwer.",
      ctaLabel: "Wrzuć plik .3MF do kalkulatora",
      highlights: [
        "Wyciąga miniaturkę stołu z archiwum .3MF prosto na ofertę PNG/PDF",
        "Odczytuje dokładny czas druku, wagę części oraz odpady czyszczenia AMS",
        "Zero wysyłania do chmury — bezpieczne dla plików objętych NDA",
        "Działa na komputerze, telefonie oraz w aplikacji Android"
      ],
      sections: [
        { heading: "Podgląd wydruku od razu na ofercie klienta", body: "Miniaturka z Bambu Studio lub OrcaSlicer trafia automatycznie na kartę wyceny PNG i dokument PDF." },
        { heading: "Pocięty .gcode.3mf kontra surowy projekt .3mf", body: "Aby pobrać dokładny czas i odpady AMS, wyeksportuj ze slicera pociętą płytę (.gcode.3mf)." }
      ],
      faqs: [
        { q: "Dlaczego niepocięty plik .3MF nie wczytał czasu druku?", a: "Surowy projekt zawiera samą siatkę 3D — wyeksportuj pocięty plik .gcode.3mf lub .gcode." },
        { q: "Czy parsowanie .3MF odbywa się lokalnie?", a: "Tak, w pamięci przeglądarki za pomocą JSZip bez połączenia z serwerem." },
        { q: "Czy mogę zmienić cenę filamentu i marżę?", a: "Tak, w dowolnym momencie po wczytaniu pliku." }
      ]
    },
    de: {
      shortLabel: "Online .3MF 3D-Druck Kostenrechner",
      metaTitle: "Online .3MF 3D-Druck Kostenrechner (Bambu Studio, OrcaSlicer, Prusa)",
      metaDescription: "Geslicte .3MF-Datei im Browser ablegen: Filamentgewicht, AMS-Spülverlust, Druckzeit & Vorschaubild automatisch auslesen und Angebot erstellen.",
      badge: ".3MF Browser-Parser",
      h1: "Online .3MF 3D-Druck Kosten- & Angebotsrechner",
      subtitle: "Ziehen Sie Ihre geslicte .3MF- / .gcode.3mf-Datei aus Bambu Studio, OrcaSlicer oder PrusaSlicer in den Browser — Gewicht, Dauer, AMS-Abfall und Druckbettvorschau laden sofort lokal.",
      ctaLabel: ".3MF-Datei im Rechner öffnen",
      highlights: [
        "Übernimmt das eingebettete Druckbett-Vorschaubild direkt ins PNG/PDF-Angebot",
        "Liest exakte Druckdauer, Bauteilgramm & Mehrfarben-Spülverlust aus",
        "Kein Server-Upload — ideal für vertrauliche Kunden- & NDA-Bauteile",
        "Läuft auf Desktop, Smartphone und in der Android-App"
      ],
      sections: [
        { heading: "Automatische Vorschau auf Ihrem Kundenangebot", body: "Das Slicer-Thumbnail aus der .3MF-Datei wird direkt in Ihre exportierte PNG-Karte und das A4-PDF eingebettet." },
        { heading: "Geslicte .gcode.3mf vs. Projekt-.3mf", body: "Exportieren Sie nach dem Slicen die .gcode.3mf, damit exakte Zeit- und Flush-Metadaten enthalten sind." }
      ],
      faqs: [
        { q: "Warum zeigt eine ungeslicte .3MF keine Druckzeit?", a: "Erst nach dem Slicen (.gcode.3mf oder .gcode) speichert der Slicer die exakten Zeit- und Gewichtsprognosen in der Datei." },
        { q: "Bleibt die .3MF-Datei auf meinem Gerät?", a: "Ja, das Entpacken erfolgt zu 100 % lokal im Arbeitsspeicher Ihres Browsers." },
        { q: "Kann ich Spulenpreis und Aufschlag frei anpassen?", a: "Ja, wählen Sie jede gespeicherte Spule oder eigene Werte." }
      ]
    },
    es: {
      shortLabel: "Calculadora de Costos 3D desde archivo .3MF",
      metaTitle: "Calculadora de Costos de Impresión 3D Online para .3MF (Bambu, Orca)",
      metaDescription: "Arrastra tu archivo .3MF laminado al navegador para extraer gramos, purga AMS, tiempo de impresión, miniatura y cotización PDF/PNG.",
      badge: "Lector .3MF en Navegador",
      h1: "Calculadora Online de Costos 3D para Archivos .3MF",
      subtitle: "Suelta tu proyecto laminado .3MF / .gcode.3mf de Bambu Studio, OrcaSlicer o PrusaSlicer: peso, horas, purga AMS y vista previa cargan al instante sin subir nada a internet.",
      ctaLabel: "Cargar archivo .3MF en calculadora",
      highlights: [
        "Extrae la miniatura de la placa del .3MF directamente para tu presupuesto PNG/PDF",
        "Lee tiempo exacto, gramos de pieza y desperdicio multicolor AMS",
        "Cero subidas al servidor — privacidad total para diseños de clientes",
        "Compatible con PC, móvil y app Android"
      ],
      sections: [
        { heading: "Miniatura automática en el presupuesto del cliente", body: "La imagen generada por Bambu Studio u OrcaSlicer se inserta sola en tu tarjeta de cotización." },
        { heading: ".gcode.3mf laminado vs .3mf sin laminar", body: "Exporta la placa ya laminada (.gcode.3mf) para incluir tiempos exactos y gramos de purga." }
      ],
      faqs: [
        { q: "¿Por qué un .3MF sin laminar no trae las horas?", a: "Porque el tiempo exacto se calcula al laminar y exportar como .gcode.3mf o .gcode." },
        { q: "¿Mis modelos .3MF se envían a algún servidor?", a: "No, se descomprimen únicamente en la memoria local de tu navegador." },
        { q: "¿Puedo elegir mis propias bobinas guardadas?", a: "Sí, selecciona cualquier material de tu inventario con un clic." }
      ]
    },
    zh: {
      shortLabel: "在线 .3MF 切片文件成本计算器",
      metaTitle: "在线 .3MF 3D打印成本与报价计算器 (Bambu Studio / OrcaSlicer)",
      metaDescription: "将切片后的 .3MF 文件拖入浏览器，自动提取耗材克重、AMS 换色废料、打印时间与热床预览图，一键生成客户报价单。",
      badge: ".3MF 本地解析器",
      h1: "在线 .3MF 3D打印成本与价格计算器",
      subtitle: "支持 Bambu Studio、OrcaSlicer 与 PrusaSlicer 导出的 .3MF / .gcode.3mf 文件：无需上传服务器，毫秒级读取重量、工时、废料与缩略图。",
      ctaLabel: "拖入 .3MF 文件开始核算",
      highlights: [
        "自动提取 .3MF 内嵌打印盘缩略图并插入 PNG/PDF 报价单",
        "精准读取模型克重、打印时长与多色冲刷废料",
        "零云端上传，严格保护客户商业保密图纸",
        "桌面网页、手机浏览器、Telegram 与安卓端通用"
      ],
      sections: [
        { heading: "内嵌预览图直达客户报价卡", body: "无需手动截图，拖入 .gcode.3mf 即可在报价单上展示清晰的排版渲染图。" },
        { heading: "已切片 .gcode.3mf 与原始项目文件区别", body: "请导出切片后的 .gcode.3mf 文件以包含精确工时与 AMS 耗料数据；未切片模型可直接拖入 .STL 估算。" }
      ],
      faqs: [
        { q: "为什么未切片的 .3MF 没有自动填入打印时间？", a: "未切片工程仅包含几何网格，切片后导出 .gcode.3mf 或 .gcode 即可携带完整工时与克重。" },
        { q: "解析过程需要联网上传文件吗？", a: "不需要，全部在浏览器本地内存中解压读取。" },
        { q: "读取后还能自由调整耗材单价和利润率吗？", a: "可以，随时切换库存料盘、改价或添加折扣。" }
      ]
    }
  },
  "gcode-cost-calculator": {
    ru: {
      shortLabel: "Калькулятор стоимости печати по .GCODE",
      metaTitle: "Онлайн-калькулятор стоимости 3D-печати из .GCODE (Orca, Bambu, Prusa, Cura)",
      metaDescription: "Мгновенный расчёт цены 3D-печати по файлу .GCODE: точное время, вес пластика и продувка из OrcaSlicer, PrusaSlicer, Bambu Studio и Cura.",
      badge: "Парсер метаданных .GCODE",
      h1: "Онлайн-калькулятор себестоимости 3D-печати по .GCODE",
      subtitle: "Уже есть готовый .GCODE? Перетащите его в браузер — калькулятор за миллисекунды считает метаданные слайсера (вес, точное время и продувку) без повторного открытия слайсера.",
      ctaLabel: "Загрузить .GCODE для расчёта",
      highlights: [
        "Поддержка OrcaSlicer, Bambu Studio, PrusaSlicer, SuperSlicer, Creality Print и Cura",
        "Автоперевод метров прутка Cura в граммы (1.75 мм)",
        "Быстрое чтение заголовков обрабатывает файлы до 50 МБ без зависаний",
        "Мгновенный экспорт КП текстом, PNG-карточкой или A4 PDF"
      ],
      sections: [
        { heading: "Точная телеметрия слайсера без запуска ПК-программ", body: "Берите готовые G-code файлы из папки Klipper (Mainsail/Fluidd) или с SD-карты и сразу считайте актуальную цену заказа." },
        { heading: "Для Klipper, Marlin и Bambu ферм", body: "Работает с любыми принтерами — от Voron 2.4 и Ender-3 до Prusa и Bambu Lab." }
      ],
      faqs: [
        { q: "Как считается вес для G-code из UltiMaker Cura?", a: "Cura пишет время в секундах (;TIME:) и длину в метрах — парсер сам переводит секунды в часы/минуты, а метры 1.75 мм прутка в граммы." },
        { q: "Какой максимальный размер .GCODE поддерживается?", a: "До 50 МБ — считываются только блоки метаданных в начале и конце файла." },
        { q: "Отправляется ли G-code на сервер?", a: "Нет, файл читается строго локально в браузере." }
      ]
    },
    be: {
      shortLabel: "Калькулятар кошту друку па .GCODE",
      metaTitle: "Анлайн-калькулятар кошту 3D-друку з .GCODE (Orca, Prusa, Bambu, Cura)",
      metaDescription: "Імгненны разлік цаны 3D-друку па файле .GCODE: дакладны час і вага філаменту прама ў браўзеры.",
      badge: "Парсер .GCODE",
      h1: "Анлайн-калькулятар сабекошту 3D-друку па .GCODE",
      subtitle: "Перацягніце гатовы .GCODE файл у браўзер — вага пластыку і дакладны час друку падставяцца за долі секунды.",
      ctaLabel: "Загрузіць .GCODE файл",
      highlights: [
        "Падтрымка OrcaSlicer, Bambu Studio, PrusaSlicer, Cura і Creality Print",
        "Аўтаперавод метраў філаменту з Cura ў грамы",
        "Хуткая праца з файламі да 50 МБ без завісанняў",
        "Гатовы каштарыс у PNG, PDF або тэксце"
      ],
      sections: [
        { heading: "Ідэальна для Klipper (Mainsail / Fluidd)", body: "Загружайце архіўныя G-code файлы і імгненна пералічвайце цану па актуальных тарыфах." },
        { heading: "Прыватнасць 100%", body: "Ваш G-code чытаецца лакальна і нікуды не перасылаецца." }
      ],
      faqs: [
        { q: "Ці падтрымліваецца G-code з Cura?", a: "Так, час у секундах і метры прутка канвертуюцца аўтаматычна." },
        { q: "Які ліміт памеру файла?", a: "Да 50 МБ у браўзеры." },
        { q: "Ці можна дадаць фурнітуру і ручную працу?", a: "Так, уключыце адпаведныя чыпы ў калькулятары." }
      ]
    },
    pl: {
      shortLabel: "Kalkulator wyceny druku 3D z pliku .GCODE",
      metaTitle: "Kalkulator kosztów druku 3D online z .GCODE (Orca, Prusa, Bambu, Cura)",
      metaDescription: "Błyskawiczna wycena z pliku .GCODE: odczytaj dokładny czas druku i wagę filamentu z OrcaSlicer, PrusaSlicer, Bambu Studio oraz Cura.",
      badge: "Parser metadanych .GCODE",
      h1: "Kalkulator kosztów i zysku druku 3D z pliku .GCODE",
      subtitle: "Masz gotowy plik .GCODE? Upuść go w przeglądarce, aby w kilka milisekund odczytać dokładny czas pracy maszyny oraz zużycie filamentu.",
      ctaLabel: "Wrzuć plik .GCODE i policz cenę",
      highlights: [
        "Obsługuje OrcaSlicer, Bambu Studio, PrusaSlicer, SuperSlicer, Creality Print i Cura",
        "Automatycznie przelicza metry filamentu z Cura na gramy",
        "Płynna obsługa dużych plików do 50 MB dzięki próbkowaniu nagłówka i stopki",
        "Gotowa oferta PNG, PDF lub tekstowa dla klienta"
      ],
      sections: [
        { heading: "Wycena bez ponownego otwierania slicera", body: "Pobierz G-code z Klippera (Mainsail/Fluidd) lub karty SD i od razu przelicz ofertę według aktualnych cen prądu i materiału." },
        { heading: "Pełna prywatność plików", body: "Kod G-code nigdy nie opuszcza Twojego urządzenia." }
      ],
      faqs: [
        { q: "Jak przeliczany jest G-code z UltiMaker Cura?", a: "Parser zamienia sekundy (;TIME:) na godziny/minuty, a metry filamentu 1.75mm na gramy (~2.98 g/m)." },
        { q: "Jaki jest maksymalny rozmiar pliku .GCODE?", a: "Do 50 MB lokalnie w przeglądarce." },
        { q: "Czy mogę doliczyć inserty gwintowane i czas montażu?", a: "Tak — włącz sekcję Robocizna oraz Akcesoria." }
      ]
    },
    de: {
      shortLabel: "G-Code 3D-Druck Kosten- & Zeitrechner",
      metaTitle: "Online G-Code 3D-Druck Kostenrechner (Orca, Prusa, Bambu, Cura)",
      metaDescription: "Sofortiger .GCODE Kostenrechner: Druckzeit, Filamentgewicht und Spülverlust aus OrcaSlicer, PrusaSlicer, Bambu Studio und Cura auslesen.",
      badge: ".GCODE Metadaten-Parser",
      h1: "Online G-Code 3D-Druck Kosten- & Gewinnrechner",
      subtitle: "Ziehen Sie Ihre fertige .GCODE-Datei in den Browser, um exakte Slicer-Metadaten für Filamentgewicht und Druckzeit in Millisekunden auszulesen.",
      ctaLabel: ".GCODE-Datei zur Kalkulation ablegen",
      highlights: [
        "Unterstützt OrcaSlicer, Bambu Studio, PrusaSlicer, SuperSlicer, Creality Print & Cura",
        "Rechnet Cura-Filamentmeter (1,75 mm) automatisch in Gramm um",
        "Schnelles Header/Footer-Sampling verarbeitet Dateien bis 50 MB verzögerungsfrei",
        "Erstellt sofortige Kundenangebote als PNG-Karte, PDF oder Text"
      ],
      sections: [
        { heading: "Exakte Slicer-Daten ohne erneutes Slicen", body: "Ideal für archivierte G-Codes aus Klipper (Mainsail/Fluidd) oder von SD-Karten." },
        { heading: "100 % lokal & vertraulich", body: "Ihre G-Code-Dateien werden ausschließlich im Browser gelesen und nirgendwohin hochgeladen." }
      ],
      faqs: [
        { q: "Wie funktioniert die Gewichtsberechnung bei Cura G-Code?", a: "Cura speichert Sekunden (;TIME:) und Filamentmeter — unser Parser wandelt beides automatisch in Stunden/Minuten und Gramm um." },
        { q: "Wie groß darf eine G-Code-Datei sein?", a: "Bis zu 50 MB problemlos direkt im Browser." },
        { q: "Kann ich Montagezeit und Kaufteile ergänzen?", a: "Ja, über die Chips für Arbeitszeit und Hardware/Zubehör." }
      ]
    },
    es: {
      shortLabel: "Calculadora de Costos 3D desde .GCODE",
      metaTitle: "Calculadora Online de Costos 3D por G-Code (Orca, Prusa, Bambu, Cura)",
      metaDescription: "Calcula el precio de impresión 3D desde archivos .GCODE: extrae horas exactas y peso de filamento de OrcaSlicer, PrusaSlicer, Bambu y Cura.",
      badge: "Lector .GCODE Instantáneo",
      h1: "Calculadora Online de Costos y Ganancia por G-Code",
      subtitle: "¿Ya tienes el archivo .GCODE? Suéltalo en el navegador para leer en milisegundos el peso exacto de filamento, tiempo de impresión y purga.",
      ctaLabel: "Cargar .GCODE y calcular precio",
      highlights: [
        "Compatible con OrcaSlicer, Bambu Studio, PrusaSlicer, SuperSlicer y Cura",
        "Convierte metros de filamento de Cura a gramos automáticamente",
        "Procesa archivos grandes de hasta 50 MB al instante",
        "Exporta cotización en tarjeta PNG, PDF A4 o texto"
      ],
      sections: [
        { heading: "Cotiza desde Klipper o tarjeta SD sin abrir el laminador", body: "Reutiliza G-codes guardados en Mainsail/Fluidd con tus tarifas eléctricas y márgenes actuales." },
        { heading: "Privacidad total en navegador", body: "Tus archivos jamás salen de tu ordenador o móvil." }
      ],
      faqs: [
        { q: "¿Funciona con archivos G-code de Cura?", a: "Sí, convierte segundos (;TIME:) a horas/minutos y metros de filamento 1.75mm a gramos." },
        { q: "¿Cuál es el tamaño máximo de archivo?", a: "Hasta 50 MB localmente." },
        { q: "¿Puedo añadir tornillería, imanes y mano de obra?", a: "Sí, activando las opciones de Trabajo y Herrajes." }
      ]
    },
    zh: {
      shortLabel: "G-Code 切片文件成本与工时计算器",
      metaTitle: "在线 G-Code 3D打印成本计算器 (Orca / Prusa / Bambu / Cura)",
      metaDescription: "拖入 .GCODE 文件毫秒级读取精确打印时间、耗材克重与冲刷废料，支持 OrcaSlicer、Bambu Studio、PrusaSlicer 与 Cura。",
      badge: ".GCODE 元数据解析",
      h1: "在线 G-Code 3D打印成本与利润计算器",
      subtitle: "已有切片好的 .GCODE 文件？直接拖入浏览器即可读取精确到分钟的打印工时与耗材克重，无需重新打开切片软件。",
      ctaLabel: "拖入 .GCODE 计算报价",
      highlights: [
        "兼容 OrcaSlicer、Bambu Studio、PrusaSlicer、Creality Print 与 Cura",
        "自动将 Cura 的耗材长度（米）换算为 1.75mm 线材克重",
        "首尾元数据快速采样，流畅解析 50 MB 大文件",
        "一键导出 PNG 报价图、A4 PDF 或纯文本报价"
      ],
      sections: [
        { heading: "完美适配 Klipper (Mainsail / Fluidd) 工作流", body: "直接拉取历史 G-code 即可按最新电价、耗材单价与利润率重新生成客户报价。" },
        { heading: "零上传本地运行", body: "文件仅在本地内存读取，绝不上传云端。" }
      ],
      faqs: [
        { q: "Cura 导出的 G-code 如何计算克重？", a: "解析器会自动将 ;TIME: 秒数转为小时分钟，并将 1.75mm 线材米数按约 2.98g/m 换算为克重。" },
        { q: "最大支持多大的 G-code 文件？", a: "最高支持 50 MB。" },
        { q: "可以加上热熔螺母、磁铁和人工费吗？", a: "可以，点开“人工”与“五金配件”标签即可计入。" }
      ]
    }
  },
  "stl-weight-and-cost-calculator": {
    ru: {
      shortLabel: "Калькулятор веса, объёма и цены из .STL",
      metaTitle: "Онлайн-калькулятор 3D-печати из .STL — Объём (см³), Вес и Цена",
      metaDescription: "Перетащите .STL файл в браузер: 3D-просмотр в цвете катушки, точный объём (см³), габариты (мм), оценка веса по заполнению % и готовая смета.",
      badge: "Оценка по .STL + 3D-вьюер",
      h1: "Онлайн-калькулятор объёма, веса и стоимости 3D-печати из .STL",
      subtitle: "Клиент скинул сырой .STL в личку с вопросом «Сколько стоит напечатать?» — не тратьте 15 минут на запуск слайсера. Бросьте .STL в браузер с телефона или ПК и назовите точную цену за 3 секунды.",
      ctaLabel: "Загрузить .STL и покрутить в 3D",
      highlights: [
        "Математически точный объём сетки (см³) и габариты X × Y × Z (мм)",
        "Интерактивный WebGL 3D-просмотр модели в цвете выбранной катушки",
        "Переключатель заполнения (15%, 20%, 40%, 100%) с учётом толщины стенок",
        "Автоматический 3D-рендер детали прямо на PNG и PDF смете клиенту"
      ],
      sections: [
        { heading: "Отвечайте клиентам прямо со смартфона", body: "Парсер бинарных и ASCII .STL работает в мобильном браузере и Telegram Mini App — считайте заявки пока клиент горячий." },
        { heading: "Для FDM-пластика и SLA-фотополимера", body: "Переключайтесь между FDM (оболочка + инфилл) и SLA (плотность смолы + оценка времени по высоте Z) в 1 клик." }
      ],
      faqs: [
        { q: "Насколько точна оценка веса по .STL без слайсера?", a: "Объём замкнутой сетки в см³ считается точно, а эвристика стенок и заполнения даёт точность ~85%–95% для быстрой предварительной сметы." },
        { q: "Уходит ли .STL файл на сервер для 3D-превью?", a: "Нет, и геометрия, и WebGL-рендер работают на 100% внутри вашего браузера." },
        { q: "Попадёт ли 3D-картинка детали в КП?", a: "Да, вьюер автоматически делает снимок модели в цвете вашей шпули для PNG и PDF." }
      ]
    },
    be: {
      shortLabel: "Калькулятар вагі, аб'ёму і цаны з .STL",
      metaTitle: "Анлайн-калькулятар 3D-друку з .STL — Аб'ём (см³), Вага і Кошт",
      metaDescription: "Загрузіце .STL файл у браўзер: 3D-прагляд у колеры шпулі, дакладны аб'ём (см³), габарыты, вага па запаўненні % і каштарыс.",
      badge: "Адзнака па .STL + 3D-прагляд",
      h1: "Анлайн-калькулятар аб'ёму, вагі і кошту 3D-друку з .STL",
      subtitle: "Кліент даслаў сыры .STL і пытае цану? Кіньце файл прама ў браўзер на тэлефоне або ПК — атрымайце 3D-прэв'ю, аб'ём см³, вагу і гатовы каштарыс за 3 секунды.",
      ctaLabel: "Загрузіць .STL і адкрыць 3D",
      highlights: [
        "Дакладны аб'ём сеткі (см³) і памеры X × Y × Z (мм)",
        "Інтэрактыўны WebGL 3D-прагляд у колеры выбранага пластыку",
        "Выбар запаўнення 15% / 20% / 40% / 100% з улікам сценак",
        "Аўтаматычны здымак 3D-мадэлі на PNG і PDF каштарысе"
      ],
      sections: [
        { heading: "Ацэньвайце заказы прама з тэлефона", body: "Працуе ў мабільным браўзеры і Telegram без запуску настольнага слайсера." },
        { heading: "Падтрымка FDM і SLA смалы", body: "Імгненнае пераключэнне паміж філаментам і фотапалімерам." }
      ],
      faqs: [
        { q: "Наколькі дакладны разлік па .STL?", a: "Для папярэдняй ацэнкі кліенту дакладнасць складае ~85%–95%, а аб'ём см³ лічыцца матэматычна дакладна." },
        { q: "Ці адпраўляецца .STL на сервер?", a: "Не, усё выконваецца лакальна на вашай прыладзе." },
        { q: "Ці будзе 3D-выява на каштарысе?", a: "Так, 3D-здымак аўтаматычна дадаецца ў PNG і PDF." }
      ]
    },
    pl: {
      shortLabel: "Kalkulator wagi, objętości i ceny z pliku .STL",
      metaTitle: "Kalkulator wagi, objętości (cm³) i wyceny druku 3D z pliku .STL",
      metaDescription: "Upuść plik .STL w przeglądarce: podgląd 3D w kolorze szpuli, dokładna objętość cm³, wymiary mm, szacowana waga wg wypełnienia % i wycena.",
      badge: "Wycena .STL + Podgląd 3D",
      h1: "Kalkulator objętości, wagi i kosztów druku 3D z pliku .STL",
      subtitle: "Klient wysyła surowy plik .STL z pytaniem o cenę? Nie trać czasu na otwieranie slicera — wrzuć .STL na telefonie lub laptopie i podaj wycenę w 3 sekundy.",
      ctaLabel: "Wrzuć plik .STL i zobacz w 3D",
      highlights: [
        "Dokładna objętość siatki (cm³) oraz wymiary X × Y × Z (mm)",
        "Interaktywny podgląd WebGL 3D w kolorze wybranego filamentu",
        "Presety wypełnienia (15%, 20%, 40%, 100%) z uwzględnieniem obrysów ścianek",
        "Automatyczny render 3D umieszczany bezpośrednio na ofercie PNG i PDF"
      ],
      sections: [
        { heading: "Błyskawiczna wycena zapytań z telefonu", body: "Odpowiadaj na wiadomości z OLX, Instagrama czy maila bez dostępu do komputera ze slicerem." },
        { heading: "Dla filamentu FDM oraz żywicy SLA", body: "Przełączaj jednym kliknięciem między estymacją FDM a żywicą fotopolimerową." }
      ],
      faqs: [
        { q: "Jak dokładna jest wycena z pliku .STL bez cięcia?", a: "Objętość cm³ jest dokładna matematycznie, a szacowana waga z obrysami i wypełnieniem trafia zwykle w 85%–95% wyniku ze slicera." },
        { q: "Czy podgląd 3D wysyła plik STL do chmury?", a: "Nie — analiza trójkątów i render WebGL działają wyłącznie w Twojej przeglądarce." },
        { q: "Czy zdjęcie modelu 3D trafi na wycenę dla klienta?", a: "Tak, zrzut 3D w kolorze szpuli dodaje się automatycznie do karty PNG i PDF." }
      ]
    },
    de: {
      shortLabel: "STL Gewicht-, Volumen- & Preisrechner",
      metaTitle: "Online STL Gewicht, Volumen (cm³) & 3D-Druck Kostenrechner",
      metaDescription: "Binäre oder ASCII .STL im Browser ablegen: 3D-Vorschau in Spulenfarbe, exaktes Volumen (cm³), Maße (mm), Gewicht nach Infill % und Sofortangebot.",
      badge: "STL-Schnellkalkulation + 3D-Viewer",
      h1: "Online .STL Volumen-, Gewichts- & 3D-Druck Kostenrechner",
      subtitle: "Kunde schickt eine rohe .STL-Datei per Nachricht? Sparen Sie sich den Umweg über den Desktop-Slicer: .STL im Browser ablegen und in 3 Sekunden Volumen, Gramm, Druckzeit und Preis erhalten.",
      ctaLabel: ".STL ablegen & in 3D prüfen",
      highlights: [
        "Exaktes Mesh-Volumen (cm³) & X × Y × Z Außenmaße (mm)",
        "Interaktiver WebGL 3D-Viewer direkt in Ihrer gewählten Filamentfarbe",
        "Infill-Stufen (15 %, 20 %, 40 %, 100 %) inklusive Wandlinien-Berechnung",
        "3D-Snapshot wird automatisch in Ihr PNG- & PDF-Kundenangebot übernommen"
      ],
      sections: [
        { heading: "Kundenanfragen unterwegs vom Smartphone beantworten", body: "Funktioniert direkt im mobilen Browser ohne Slicer-Installation — perfekt für schnelle Vorabangebote." },
        { heading: "Für FDM-Filament und SLA-Resin", body: "Wechseln Sie per Klick zwischen FDM-Infill-Schätzung und SLA-Harzvolumen." }
      ],
      faqs: [
        { q: "Wie genau ist die STL-Gewichtsschätzung ohne Slicer?", a: "Das cm³-Volumen wird exakt aus den Dreiecken berechnet; die Gewichtsschätzung erreicht für Vorabangebote typischerweise 85 %–95 % Genauigkeit." },
        { q: "Wird die STL-Datei für die 3D-Ansicht hochgeladen?", a: "Nein, Geometrie und WebGL-Rendering laufen zu 100 % lokal auf Ihrem Gerät." },
        { q: "Erscheint das 3D-Modell auf dem PDF-Angebot?", a: "Ja, automatisch in der gewählten Materialfarbe." }
      ]
    },
    es: {
      shortLabel: "Calculadora de Peso, Volumen y Precio .STL",
      metaTitle: "Calculadora Online de Peso, Volumen (cm³) y Costo 3D desde .STL",
      metaDescription: "Suelta cualquier archivo .STL en tu navegador: visor 3D en el color de tu bobina, volumen cm³, medidas mm, peso según relleno % y presupuesto.",
      badge: "Estimador .STL + Visor 3D",
      h1: "Calculadora Online de Volumen, Peso y Costo 3D para .STL",
      subtitle: "Cuando un cliente te envía un .STL por WhatsApp o Instagram preguntando precio, cotiza en 3 segundos desde el móvil o PC sin abrir el laminador.",
      ctaLabel: "Cargar .STL y ver en 3D",
      highlights: [
        "Volumen exacto de malla (cm³) y dimensiones X × Y × Z (mm)",
        "Visor 3D WebGL interactivo con el color real de tu filamento",
        "Ajuste rápido de relleno (15%, 20%, 40%, 100%) considerando paredes",
        "Captura 3D insertada automáticamente en la cotización PNG y PDF"
      ],
      sections: [
        { heading: "Responde presupuestos desde el móvil al instante", body: "No pierdas clientes por tardar horas en llegar al ordenador para laminar." },
        { heading: "Compatible con FDM y Resina SLA", body: "Alterna entre filamento con relleno y resina sólida con estimación por altura Z." }
      ],
      faqs: [
        { q: "¿Qué precisión tiene el peso estimado desde un .STL?", a: "El volumen en cm³ es exacto y la estimación de gramos suele acercarse al 85%–95% del laminado final." },
        { q: "¿El visor 3D sube el archivo .STL a internet?", a: "Nunca. Todo el renderizado WebGL ocurre localmente en tu navegador." },
        { q: "¿Se incluye la vista 3D en el presupuesto PDF/PNG?", a: "Sí, automáticamente con el color de bobina elegido." }
      ]
    },
    zh: {
      shortLabel: "STL 体积、克重与价格在线估算器",
      metaTitle: "在线 STL 体积(cm³)、重量与 3D打印报价计算器（带 3D 预览）",
      metaDescription: "将二进制或 ASCII .STL 拖入浏览器：实时 3D 耗材颜色预览、精确体积(cm³)与尺寸(mm)、按填充率估算克重并生成报价单。",
      badge: "STL 秒级估价 + 3D 预览",
      h1: "在线 .STL 体积、克重与 3D打印成本计算器",
      subtitle: "客户微信/私信发来原始 .STL 问价？无需打开电脑切片软件，手机或网页直接拖入 .STL，3 秒测出体积、尺寸、预估克重与零售报价。",
      ctaLabel: "拖入 .STL 并开启 3D 预览",
      highlights: [
        "精确网格体积（cm³）与 X × Y × Z 外廓尺寸（mm）测量",
        "交互式 WebGL 3D 预览，实时匹配所选料盘颜色",
        "15% / 20% / 40% / 100% 填充率切换（含外壁壳体算法）",
        "自动截取 3D 渲染图嵌入 PNG 与 A4 PDF 客户报价单"
      ],
      sections: [
        { heading: "手机端随时快速响应客户询价", body: "支持移动浏览器与 Telegram 小程序，趁客户意向最高时秒发专业报价卡。" },
        { heading: "同时支持 FDM 线材与 SLA 光固化树脂", body: "一键切换 FDM 填充估算与光固化 Z 轴层高工时估算。" }
      ],
      faqs: [
        { q: "不切片直接按 .STL 估算克重准吗？", a: "封闭网格体积（cm³）为精确几何计算，结合外壁与填充率估算的克重通常可达切片结果的 85%–95%，非常适合快速初步报价。" },
        { q: "3D 预览会把模型上传到云端吗？", a: "不会，三角面片解析与 WebGL 渲染 100% 在本地浏览器运行。" },
        { q: "生成的报价单上会有 3D 模型图吗？", a: "有，系统会自动按所选耗材颜色截图并嵌入 PNG/PDF 报价单。" }
      ]
    }
  },
  "resin-3d-print-cost-calculator": {
    ru: {
      shortLabel: "Калькулятор SLA / MSLA фотополимерной печати",
      metaTitle: "Калькулятор стоимости фотополимерной SLA / MSLA 3D-печати (смола за мл и г)",
      metaDescription: "Точный расчёт себестоимости фотополимерной 3D-печати: расход смолы, потери на поддержки, ресурс LCD-экрана и плёнки FEP/ACF, спирт IPA и мойка.",
      badge: "SLA / MSLA Фотополимер",
      h1: "Калькулятор себестоимости фотополимерной (SLA / MSLA) 3D-печати",
      subtitle: "Печать смолой — это не только цена бутылки: поддержки, изопропиловый спирт, перчатки, замена LCD-матрицы и плёнок FEP/ACF, промывка и дозасветка. Считайте миниатюры и прототипы в плюс.",
      ctaLabel: "Открыть SLA-калькулятор смолы",
      highlights: [
        "Режим SLA с учётом цены смолы, процента потерь на поддержки и расходников",
        "Реалистичная амортизация 2 000 ч для окупаемости LCD-экрана и плёнок",
        "Оценка объёма (см³/мл) и времени печати по высоте Z из сырого .STL",
        "Расчёт партии миниатюр на полном столе печати"
      ],
      sections: [
        { heading: "Учитывайте скрытые расходники фотополимерки", body: "Добавляйте спирт IPA, перчатки и салфетки в блок расходников, а ресурс принтера держите около 2 000 ч для своевременной замены экрана." },
        { heading: "Выгода полного стола миниатюр", body: "На MSLA-принтерах 10 фигурок одной высоты печатаются столько же времени, сколько одна — калькулятор точно покажет снижение себестоимости штуки." }
      ],
      faqs: [
        { q: "Как заложить расход смолы на поддержки и мойку?", a: "Для сырого .STL поставьте буфер брака/отходов 20%–30%, либо введите итоговый объём с поддержками из Chitubox / Lychee." },
        { q: "Вводить цену смолы за килограмм или за литр?", a: "Плотность стандартных смол ~1.1 г/мл, поэтому цена бутылки 1 кг / 1 л отлично работает с оценкой в граммах." },
        { q: "Можно хранить и FDM-пластики, и SLA-смолы в одном аккаунте?", a: "Да, материалы и принтеры автоматически фильтруются переключателем FDM / SLA." }
      ]
    },
    be: {
      shortLabel: "Калькулятар SLA / MSLA фотапалімернага друку",
      metaTitle: "Калькулятар кошту фотапалімернага SLA 3D-друку (смала і расходнікі)",
      metaDescription: "Разлік сабекошту SLA/MSLA друку: расход смалы, падтрымкі, рэсурс LCD-экрана і FEP-плёнкі, спірт IPA і поўная апрацоўка.",
      badge: "SLA / Фотапалімер",
      h1: "Калькулятар сабекошту фотапалімернага (SLA / MSLA) 3D-друку",
      subtitle: "Улічвайце не толькі цану бутэлькі смалы, але і падтрымкі, спірт для прамыўкі, пальчаткі, ресурс LCD-матрыцы і час зацвярдзення.",
      ctaLabel: "Адкрыць SLA-калькулятар",
      highlights: [
        "Спецыяльны рэжым SLA для смол і фотапалімерных прынтараў",
        "Амартызацыя экрана і FEP/ACF плёнак на базе рэсурсу 2 000 г",
        "Разлік аб'ёму см³/мл і часу па вышыні Z з .STL файла",
        "Выгадны разлік партыі мініяцюр на адной платформе"
      ],
      sections: [
        { heading: "Схаваныя выдаткі смалянога друку", body: "Дадавайце спірт і пальчаткі ў расходнікі, каб кожная партыя акупляла абслугоўванне майстэрні." },
        { heading: "Серыйны друк мініяцюр", body: "Поўны стол фігурак друкуецца за той жа час, што і адна — праверце зніжэнне сабекошту адзінкі." }
      ],
      faqs: [
        { q: "Як улічыць смалу на падтрымкі?", a: "Пастаўце 20%–30% у поле адходаў або ўвядзіце вагу з падтрымкамі з Chitubox / Lychee." },
        { q: "Ці можна весці FDM і SLA разам?", a: "Так, пераключальнік FDM / SLA у шапцы фільтруе матэрыялы і прынтары." },
        { q: "Ці працуе экспарт каштарыса ў PNG і PDF?", a: "Так, у 1 клік." }
      ]
    },
    pl: {
      shortLabel: "Kalkulator druku żywicznego SLA / MSLA",
      metaTitle: "Kalkulator kosztów druku 3D z żywicy SLA / MSLA (cena za ml i gram)",
      metaDescription: "Oblicz pełny koszt druku żywicznego SLA/MSLA: objętość żywicy, straty na podpory, zużycie ekranu LCD i folii FEP/ACF, alkohol IPA oraz mycie.",
      badge: "Druk Żywiczny SLA / MSLA",
      h1: "Kalkulator kosztów druku 3D z żywicy (SLA / MSLA)",
      subtitle: "Druk z żywicy to więcej niż cena butelki: podpory, alkohol IPA, rękawiczki, wymiana ekranu LCD i folii FEP oraz czas mycia i utwardzania UV. Wyceniaj figurki i prototypy z zyskiem.",
      ctaLabel: "Otwórz kalkulator żywicy SLA",
      highlights: [
        "Tryb SLA z wyceną żywicy, narzutem na podpory i materiałami eksploatacyjnymi",
        "Realistyczna amortyzacja 2000 h na wymianę ekranu LCD i folii",
        "Szacowanie objętości cm³/ml oraz czasu z wysokości Z pliku .STL",
        "Kalkulacja pełnego stołu figurek bitewnych i modeli dentystycznych"
      ],
      sections: [
        { heading: "Ukryte koszty eksploatacji żywicy", body: "Dolicz IPA, rękawiczki i ręczniki w polu Akcesoria, aby każde zlecenie pokrywało materiały zużywalne." },
        { heading: "Ekonomia pełnej platformy roboczej", body: "W technologii MSLA 10 figurek o tej samej wysokości drukuje się tyle samo czasu co 1 sztuka." }
      ],
      faqs: [
        { q: "Jak uwzględnić żywicę zużytą na podpory?", a: "Dla surowego .STL ustaw 20%–30% zapasu odpadów lub wpisz dokładne ml/gramy z Chitubox albo Lychee." },
        { q: "Wpisać cenę żywicy za kg czy za litr?", a: "Gęstość żywicy to ok. 1.1 g/ml, więc cena butelki 1 kg / 1 L sprawdza się bezpośrednio." },
        { q: "Czy mogę zapisać w warsztacie zarówno filamenty FDM, jak i żywice SLA?", a: "Tak, przełącznik FDM / SLA automatycznie filtruje Twoje materiały i drukarki." }
      ]
    },
    de: {
      shortLabel: "SLA / MSLA Resin 3D-Druck Kostenrechner",
      metaTitle: "Resin 3D-Druck Kostenrechner (SLA / MSLA Preis pro ml & Gramm)",
      metaDescription: "Kalkulieren Sie echte SLA/MSLA Harz-Druckkosten: Resin-Volumen, Support-Verlust, LCD-Display & FEP-Verschleiß, Isopropanol (IPA) und Wasch-/Härtezeit.",
      badge: "SLA / MSLA Resin-Kalkulation",
      h1: "SLA & MSLA Resin 3D-Druck Kostenrechner",
      subtitle: "Resin-Druck kostet mehr als der Flaschenpreis: Supports, Isopropanol, Nitrilhandschuhe, LCD-Screen- & FEP/ACF-Verschleiß sowie Waschen und UV-Härten. Kalkulieren Sie Miniaturen und Prototypen profitabel.",
      ctaLabel: "SLA Resin-Rechner öffnen",
      highlights: [
        " Eigener SLA-Modus für Harzpreise, Support-Aufschlag & Verbrauchsmaterial",
        "Realistische 2.000-Std. Abschreibung für LCD-Display und Folienwechsel",
        "Sofortige cm³-/ml-Volumen- & Z-Höhen-Zeitschätzung aus rohen .STL-Dateien",
        "Serienkalkulation für volle Bauplatten mit Tabletop-Miniaturen"
      ],
      sections: [
        { heading: "Versteckte Resin-Verbrauchskosten einpreisen", body: "Nutzen Sie das Zubehör-Feld für IPA, Handschuhe und Reinigungsmaterial (1–3 € pro Platte)." },
        { heading: "Volle Bauplatte = maximale Marge", body: "Bei MSLA-Druckern hängt die Druckzeit nur von der Z-Höhe ab — 10 Miniaturen dauern genauso lange wie eine." }
      ],
      faqs: [
        { q: "Wie berücksichtige ich Stützstrukturen und Waschverluste?", a: "Setzen Sie bei ungestützten .STL-Dateien 20 %–30 % Ausschuss/Verschnitt an oder übernehmen Sie die ml-Angabe aus Chitubox/Lychee." },
        { q: "Preis pro Kilogramm oder pro Liter eingeben?", a: "Standard-Photopolymer liegt bei ~1,1 g/ml — der 1-kg-/1-L-Flaschenpreis passt direkt." },
        { q: "Kann ich FDM und SLA parallel verwalten?", a: "Ja, Materialien und Drucker werden automatisch nach FDM und SLA gefiltert." }
      ]
    },
    es: {
      shortLabel: "Calculadora de Impresión 3D en Resina SLA / MSLA",
      metaTitle: "Calculadora de Costos de Impresión 3D en Resina (SLA / MSLA por ml y g)",
      metaDescription: "Calcula el costo real en resina SLA/MSLA: volumen de fotopolímero, soportes, desgaste de pantalla LCD y FEP, alcohol IPA y lavado/curado.",
      badge: "Resina SLA / MSLA",
      h1: "Calculadora de Costos de Impresión 3D en Resina (SLA / MSLA)",
      subtitle: "Imprimir en resina cuesta mucho más que el bote: soportes, alcohol IPA, guantes, cambio de pantalla LCD/FEP y tiempo de lavado y curado UV. Cotiza miniaturas y joyería con margen real.",
      ctaLabel: "Abrir calculadora de resina SLA",
      highlights: [
        "Modo SLA dedicado con costo de resina, merma de soportes y consumibles",
        "Amortización realista de 2.000 h para cubrir pantalla LCD y láminas FEP/ACF",
        "Estimación instantánea de cm³/ml y tiempo por altura Z desde archivos .STL",
        "Cálculo por lotes para camas completas de miniaturas"
      ],
      sections: [
        { heading: "No olvides los consumibles invisibles", body: "Añade alcohol isopropílico, guantes y papel en Herrajes/Consumibles para no pagarlos de tu bolsillo." },
        { heading: "Economía de placa completa en MSLA", body: "Imprimir 12 miniaturas de la misma altura tarda exactamente lo mismo que imprimir 1." }
      ],
      faqs: [
        { q: "¿Cómo calculo la resina gastada en soportes?", a: "Usa 20%–30% en el margen de desperdicio para .STL sin soportes o introduce los ml totales de Chitubox/Lychee." },
        { q: "¿Ingreso el precio por kilo o por litro?", a: "Con densidad ~1.1 g/ml, el precio del bote de 1 kg / 1 L funciona directamente." },
        { q: "¿Puedo guardar filamentos FDM y resinas SLA juntos?", a: "Sí, el selector superior FDM / SLA filtra tus materiales e impresoras." }
      ]
    },
    zh: {
      shortLabel: "SLA / MSLA 光固化树脂打印成本计算器",
      metaTitle: "光固化树脂 3D打印成本计算器 (SLA / MSLA 每毫升与每克报价)",
      metaDescription: "精准核算光固化树脂 3D打印成本：树脂耗量、支撑损耗、LCD 离型膜与屏幕折旧、酒精清洗及二次固化人工。",
      badge: "SLA / MSLA 光固化核算",
      h1: "SLA / MSLA 光固化树脂 3D打印成本计算器",
      subtitle: "光固化成本远不止树脂瓶单价：支撑废液、清洗酒精(IPA)、丁腈手套、离型膜与曝光屏损耗以及清洗固化人工都需计入报价。",
      ctaLabel: "打开光固化树脂计算器",
      highlights: [
        "专属 SLA 模式，涵盖树脂克重、支撑损耗比例与清洗耗材",
        "按 2000 小时寿命科学摊销曝光屏与离型膜更换成本",
        "拖入 .STL 直接测算体积(cm³/mL)与 Z 轴高度预估打印时长",
        "满板微缩模型与手办批量排产单价测算"
      ],
      sections: [
        { heading: "别漏掉酒精与离型膜等隐形耗材", body: "在配件/耗材栏填入每盘清洗酒精与手套成本，让客户订单覆盖日常维护损耗。" },
        { heading: "面曝光满版排产利润倍增", body: "MSLA 打印时长仅取决于模型 Z 轴高度，同高度打满一盘与打 1 件耗时相同。" }
      ],
      faqs: [
        { q: "如何计入光固化支撑与清洗残留损耗？", a: "拖入未加支撑的 .STL 时建议将损耗设为 20%–30%，或直接填入 Chitubox / Lychee 切片后的总毫升/克重。" },
        { q: "树脂价格按公斤还是按升填写？", a: "常规光敏树脂密度约 1.1g/mL，按 1kg/1L 瓶装单价填写即可精确匹配。" },
        { q: "可以同时管理 FDM 线材和 SLA 树脂吗？", a: "可以，顶部 FDM / SLA 开关会自动过滤对应的材料与机器。" }
      ]
    }
  },
  "3d-print-quote-generator": {
    ru: {
      shortLabel: "Генератор КП и смет 3D-печати (PNG и PDF)",
      metaTitle: "Бесплатный генератор КП и смет для 3D-печати — Карточка PNG и A4 PDF",
      metaDescription: "Создавайте красивые коммерческие предложения на 3D-печать в 1 клик: визуальная PNG-карточка в буфер обмена для мессенджеров, A4 PDF со своим логотипом и текст.",
      badge: "Конструктор КП и PDF",
      h1: "Генератор коммерческих предложений и PDF-смет для 3D-печати",
      subtitle: "Голая цифра в личке вызывает торг. Отправляйте клиенту аккуратную визуальную PNG-карточку или A4 PDF смету с 3D-превью детали, материалом, тиражом, скидкой и контактами вашей мастерской в 1 клик.",
      ctaLabel: "Создать смету для клиента",
      highlights: [
        "Копирование PNG-карточки (1080px) прямо в буфер обмена для Telegram, ВК и WhatsApp",
        "Брендированный A4 PDF документ с логотипом, названием и контактами студии",
        "Клиентский вид: скрывает вашу внутреннюю себестоимость и процент наценки",
        "Автоматически вставляет 3D-рендер .STL или превью стола из .3MF"
      ],
      sections: [
        { heading: "Закрывайте больше заказов без торга", body: "Структурированная карточка с превью модели, типом пластика, количеством и скидкой выглядит как документ серьёзной студии." },
        { heading: "Для быстрых чатов и B2B-заказчиков", body: "Кнопка «Карточка PNG» — для мгновенной вставки в чат, «PDF» — для юрлиц, инженеров и бухгалтерии." }
      ],
      faqs: [
        { q: "Видит ли клиент мою себестоимость и маржу на карточке?", a: "Нет! В клиентском PNG, PDF и коротком чеке отображаются только параметры заказа, материал, скидка и итоговая сумма к оплате." },
        { q: "Как добавить свой логотип и контакты мастерской?", a: "Откройте Настройки (иконка шестерёнки), загрузите логотип и укажите название и контакты." },
        { q: "Можно ли сохранить отправленное КП в базу заказов?", a: "Да — в 1 клик сохраняйте расчёт в Заказы и ведите статусы от КП до Оплаты." }
      ]
    },
    be: {
      shortLabel: "Генератар каштарысаў 3D-друку (PNG і PDF)",
      metaTitle: "Бясплатны генератар каштарысаў для 3D-друку — Картка PNG і A4 PDF",
      metaDescription: "Стварайце прыгожыя каштарысы на 3D-друк у 1 клік: візуальная PNG-картка для месенджараў, A4 PDF з вашым лагатыпам і тэкст.",
      badge: "Канструктар каштарысаў",
      h1: "Генератар камерцыйных прапаноў і PDF-каштарысаў для 3D-друку",
      subtitle: "Замест сухой лічбы ў паведамленні адпраўце кліенту акуратную PNG-картку або A4 PDF з 3D-выявай мадэлі, матэрыялам, зніжкай і кантактамі майстэрні.",
      ctaLabel: "Стварыць каштарыс кліенту",
      highlights: [
        "Капіраванне PNG-карткі ў буфер абмену для Telegram, Viber і Instagram",
        "Фарматаваны A4 PDF з лагатыпам і кантактамі вашай студыі",
        "Хавае ўнутраны сабекошт і працэнт нацэнкі ад кліента",
        "Аўтаматычна дадае 3D-здымак .STL або прэв'ю з .3MF"
      ],
      sections: [
        { heading: "Больш даверу ад кліентаў", body: "Зразумелы каштарыс з выявай дэталі і параметрам друку здымае лішнія пытанні пра цану." },
        { heading: "Улік заказаў пасля адпраўкі", body: "Захоўвайце каштарыс у Заказы і адсочвайце статусы да аплаты." }
      ],
      faqs: [
        { q: "Ці бачыць кліент мой унутраны прыбытак?", a: "Не, кліенцкія PNG і PDF паказваюць толькі параметры дэталі і выніковую цану." },
        { q: "Ці можна дадаць свой лагатып?", a: "Так, у Наладах майстэрні можна загрузіць лагатып і ўказаць кантакты." },
        { q: "Ці падтрымліваецца беларуская мова на картцы?", a: "Так, цалкам на беларускай і ў Br." }
      ]
    },
    pl: {
      shortLabel: "Generator ofert i wycen druku 3D (PNG i PDF)",
      metaTitle: "Darmowy generator ofert i wycen druku 3D — Karta PNG i A4 PDF",
      metaDescription: "Twórz profesjonalne oferty druku 3D jednym kliknięciem: wizualna karta PNG do schowka na komunikatory, wycena A4 PDF z własnym logo oraz tekst.",
      badge: "Kreator Ofert PNG & PDF",
      h1: "Darmowy generator wycen i ofert PDF dla druku 3D",
      subtitle: "Sucha kwota w wiadomości zachęca do targowania. Wyślij klientowi estetyczną kartę PNG lub dokument A4 PDF z podglądem 3D modelu, materiałem, rabatem ilościowym i logo Twojej pracowni.",
      ctaLabel: "Stwórz wycenę druku 3D",
      highlights: [
        "Kopiowanie karty PNG (1080px) prosto do schowka na Messenger, WhatsApp, Discord i mail",
        "Dokument A4 PDF z własnym logo, nazwą studia i danymi kontaktowymi",
        "Ukrywa przed klientem Twoje wewnętrzne koszty prądu oraz procent marży",
        "Automatycznie osadza render 3D .STL lub miniaturkę z .3MF"
      ],
      sections: [
        { heading: "Zamykaj więcej zleceń bez targowania o cenę", body: "Czytelna specyfikacja z wizualizacją detalu buduje zaufanie zarówno klientów indywidualnych, jak i firm B2B." },
        { heading: "Od wyceny do opłaconego zamówienia", body: "Zapisz wysłaną ofertę jednym kliknięciem i zmieniaj jej status od Wyceny po Opłacone." }
      ],
      faqs: [
        { q: "Czy klient widzi mój koszt własny lub marżę na ofercie?", a: "Nie. Karta PNG oraz PDF dla klienta zawierają wyłącznie specyfikację części, materiał, ilość, rabat i cenę końcową." },
        { q: "Czy mogę dodać własne logo firmy?", a: "Tak — w Ustawieniach wgrasz logo oraz wpiszesz nazwę i kontakt do pracowni." },
        { q: "Czy generator jest darmowy?", a: "Tak, działa bezpośrednio w przeglądarce bez rejestracji." }
      ]
    },
    de: {
      shortLabel: "3D-Druck Angebots- & PDF-Generator",
      metaTitle: "Kostenloser 3D-Druck Angebotsgenerator — 1-Klick PNG-Karte & A4-PDF",
      metaDescription: "Erstellen Sie professionelle 3D-Druck-Angebote per Klick: visuelle PNG-Angebotskarte für Chats kopieren oder A4-PDF mit eigenem Logo exportieren.",
      badge: "Kundenangebots- & PDF-Builder",
      h1: "Kostenloser 3D-Druck Angebots- & PDF-Kostenvoranschlags-Generator",
      subtitle: "Eine nackte Zahl im Chat lädt zum Feilschen ein. Senden Sie stattdessen in 1 Klick eine saubere PNG-Angebotskarte oder ein A4-PDF mit 3D-Modellvorschau, Material, Mengenrabatt und Ihrem Werkstatt-Logo.",
      ctaLabel: "Jetzt 3D-Druck Angebot erstellen",
      highlights: [
        "1-Klick PNG-Angebotskarte direkt in die Zwischenablage für WhatsApp, Discord, Telegram & E-Mail",
        "Formatiertes A4-PDF mit eigenem Studio-Logo, Namen & Kontaktdaten",
        "Kundenansicht verbirgt Ihre internen Selbstkosten und Gewinnmargen",
        "Bettet 3D-STL-Render oder 3MF-Druckbettvorschau automatisch ein"
      ],
      sections: [
        { heading: "Mehr Aufträge abschließen ohne Preisdiskussionen", body: "Strukturierte Angebote mit Bauteilvorschau, Materialangabe und Stückpreis wirken sofort professionell bei Privat- und Geschäftskunden." },
        { heading: "Integrierte Auftragsverwaltung", body: "Speichern Sie Angebote mit einem Klick unter Aufträge und verfolgen Sie den Status bis zur Zahlung." }
      ],
      faqs: [
        { q: "Sieht der Kunde meine internen Stromkosten oder meine Marge?", a: "Nein. PNG-Karte, PDF und Kurzbeleg zeigen ausschließlich Projektdaten, Material, Menge, optionalen Rabatt und den Endpreis." },
        { q: "Kann ich mein eigenes Logo hinterlegen?", a: "Ja, in den Einstellungen können Sie Ihr Werkstatt-Logo, Namen und Kontaktinfos speichern." },
        { q: "Kostet der PDF/PNG-Export etwas?", a: "Nein, Sie können Angebote sofort kostenlos im Browser erstellen." }
      ]
    },
    es: {
      shortLabel: "Generador de Presupuestos 3D en PNG y PDF",
      metaTitle: "Generador Gratis de Presupuestos de Impresión 3D — Tarjeta PNG y PDF A4",
      metaDescription: "Crea cotizaciones profesionales de impresión 3D en 1 clic: tarjeta visual PNG para WhatsApp/Instagram y presupuesto PDF A4 con tu logotipo.",
      badge: "Generador de Cotizaciones",
      h1: "Generador Gratuito de Presupuestos y PDF para Impresión 3D",
      subtitle: "Responder con un número suelto por chat invita al regateo. Envía en un clic una tarjeta visual PNG o un presupuesto PDF A4 con vista previa 3D, material, descuento y el logo de tu taller.",
      ctaLabel: "Crear presupuesto 3D ahora",
      highlights: [
        "Copia la tarjeta PNG (1080px) al portapapeles para pegar en WhatsApp, Telegram o Instagram",
        "Documento PDF A4 con el logotipo, nombre y contactos de tu estudio",
        "Oculta tus costos internos y porcentaje de ganancia frente al cliente",
        "Incluye automáticamente el render 3D del .STL o miniatura del .3MF"
      ],
      sections: [
        { heading: "Cierra más pedidos con imagen profesional", body: "Una cotización clara con vista 3D de la pieza, material y precio unitario genera confianza inmediata." },
        { heading: "Seguimiento de pedidos integrado", body: "Guarda cada presupuesto en Pedidos y controla su estado desde Cotización hasta Pagado." }
      ],
      faqs: [
        { q: "¿El cliente puede ver mi costo interno o margen?", a: "No. Las tarjetas PNG y PDF para clientes solo muestran especificaciones, cantidad, descuento y precio final." },
        { q: "¿Puedo subir el logo de mi taller?", a: "Sí, desde Ajustes puedes añadir tu logotipo, nombre comercial y redes/contacto." },
        { q: "¿Es gratuito?", a: "Sí, funciona gratis directamente en tu navegador." }
      ]
    },
    zh: {
      shortLabel: "3D打印客户报价单生成器 (PNG & PDF)",
      metaTitle: "免费 3D打印报价单生成器 — 一键复制高清 PNG 报价卡与 A4 PDF",
      metaDescription: "一键生成专业 3D打印客户报价单：复制 1080P PNG 报价卡片直发微信/Telegram，或导出带工作室 Logo 的 A4 PDF 正式报价单。",
      badge: "客户报价卡 & PDF 工具",
      h1: "免费 3D打印客户报价卡与 A4 PDF 生成器",
      subtitle: "私信只报一个干巴巴的数字最容易被砍价。一键生成带 3D 模型渲染图、材质颜色、批量折扣与工作室联系方式的精美 PNG 报价卡或 A4 PDF。",
      ctaLabel: "立即制作 3D打印报价单",
      highlights: [
        "一键复制高清 PNG 报价卡片到剪贴板，直接粘贴至微信、QQ、Telegram 或邮件",
        "支持自定义工作室 Logo、名称与联系方式的 A4 PDF 报价单",
        "客户视角自动隐藏您的内部电费、成本明细与利润率",
        "自动嵌入 .STL 3D 渲染快照或 .3MF 切片盘预览图"
      ],
      sections: [
        { heading: "用专业呈现减少客户砍价", body: "清晰展示零件预览、材质、数量单价与优惠明细，大幅提升个人玩家与企业采购的信任感。" },
        { heading: "报价即订单，状态轻松追踪", body: "一键将报价存入订单列表，跟进“已报价 → 打印中 → 待交付 → 已收款”全流程。" }
      ],
      faqs: [
        { q: "客户能在报价单上看到我的成本和利润率吗？", a: "完全看不到。客户版 PNG 与 PDF 仅展示项目规格、材质、数量、折扣与最终应付总额。" },
        { q: "如何添加我自己的工作室 Logo？", a: "点击右上角设置图标即可上传本地 Logo 图片并填写工作室名称与联系方式。" },
        { q: "需要付费或注册才能导出吗？", a: "无需注册，打开网页即可免费导出。" }
      ]
    }
  }
}

export const getLocalizedSeoCalculator = (
  slug: string,
  lang: LanguageCode
): SeoCalculatorPageConfig | undefined => {
  const baseEn = getSeoCalculatorBySlug(slug)
  if (!baseEn) return undefined
  if (lang === "en") return baseEn

  const nonEn = lang as NonEnSeoLocale
  const prof = SEO_LOCALE_PROFILES[nonEn]

  if (baseEn.category === "printer") {
    const seed = PRINTER_SEEDS.find((s) => s.slug === slug)
    if (!seed) return baseEn
    return buildLocalizedPrinterPage(seed, nonEn)
  }

  const translated =
    WORKFLOW_TRANSLATIONS[slug]?.[nonEn] ??
    EXTRA_WORKFLOW_TRANSLATIONS[slug]?.[nonEn as ExtraSeoLocale]
  if (!translated) return baseEn

  const ctaUrl = new URL(baseEn.ctaHref, "https://3dcostprofit.com")
  ctaUrl.searchParams.set("lang", nonEn)
  ctaUrl.searchParams.set("currency", prof.currencyCode)
  if (slug === "resin-3d-print-cost-calculator") {
    ctaUrl.searchParams.set("printerCost", String(formatLocalPrice(349, prof)))
  }

  return {
    ...baseEn,
    shortLabel: translated.shortLabel,
    metaTitle: translated.metaTitle,
    metaDescription: translated.metaDescription,
    badge: translated.badge,
    h1: translated.h1,
    subtitle: translated.subtitle,
    ctaHref: `${ctaUrl.pathname}${ctaUrl.search}`,
    ctaLabel: translated.ctaLabel,
    highlights: translated.highlights,
    sections: translated.sections,
    faqs: translated.faqs
  }
}

export interface SeoHubStrings {
  metaTitle: string
  metaDescription: string
  openStudioBtn: string
  heroBadge: string
  heroH1: string
  heroSubtitle: string
  workflowSectionTitle: string
  printerSectionTitle: string
  openCalcLink: string
  viewPresetLink: string
  faqHeading: string
  mainCalcLabel: string
  allCalculatorsLabel: string
}

export const SEO_HUB_STRINGS: Record<LanguageCode, SeoHubStrings> = {
  en: {
    metaTitle: "3D Printing Cost & Profit Calculators (FDM, Resin, Etsy, Bambu AMS)",
    metaDescription:
      "Browse 26 free 3D printing cost, hourly machine rate, Bambu AMS purge waste, Etsy seller fee, .3MF/.GCODE/.STL, and printer-specific pricing calculators.",
    openStudioBtn: "Open Main Studio",
    heroBadge: "Free Commercial Maker Tools",
    heroH1: "3D Printing Cost, Margin & Printer Hourly Rate Calculators",
    heroSubtitle:
      "Choose a specialized workflow or pre-calibrated printer profile below. Every calculator parses .STL, .3MF, and .GCODE files 100% locally in your browser and exports clean PNG/PDF client quotes in one click.",
    workflowSectionTitle: "Pricing, Marketplace Fees & File Parsers",
    printerSectionTitle: "Printer-Specific Hourly Cost & Quote Presets",
    openCalcLink: "Open calculator",
    viewPresetLink: "View preset",
    faqHeading: "Frequently Asked Questions",
    mainCalcLabel: "Main 3D Print Calculator",
    allCalculatorsLabel: "All Calculators"
  },
  ru: {
    metaTitle: "Калькуляторы себестоимости и цены 3D-печати (FDM, SLA, AMS, пресеты принтеров)",
    metaDescription:
      "26 бесплатных калькуляторов 3D-печати: расчёт цены по .STL/.3MF/.GCODE, отходы продувки Bambu AMS, комиссии площадок и готовые пресеты стоимости часа для популярных принтеров.",
    openStudioBtn: "Открыть калькулятор",
    heroBadge: "Бесплатные инструменты 3D-мастерской",
    heroH1: "Калькуляторы себестоимости, маржи и стоимости часа 3D-принтеров",
    heroSubtitle:
      "Выберите нужный сценарий расчёта или готовый профиль вашего 3D-принтера. Все файлы .STL, .3MF и .GCODE разбираются на 100% локально в браузере с экспортом КП в PNG и PDF.",
    workflowSectionTitle: "Расчёт цены, комиссии, форматы файлов и сметы",
    printerSectionTitle: "Готовые пресеты стоимости часа по моделям 3D-принтеров",
    openCalcLink: "Открыть калькулятор",
    viewPresetLink: "Открыть пресет",
    faqHeading: "FAQ — Частые вопросы",
    mainCalcLabel: "Главный калькулятор",
    allCalculatorsLabel: "Все калькуляторы"
  },
  be: {
    metaTitle: "Калькулятары сабекошту і цаны 3D-друку (FDM, SLA, AMS, прэсеты прынтараў)",
    metaDescription:
      "26 бясплатных калькулятараў 3D-друку: лакальны разлік .STL/.3MF/.GCODE, прадзьмуўка Bambu AMS, камісіі і гатовыя профілі прынтараў у Br.",
    openStudioBtn: "Адкрыць калькулятар",
    heroBadge: "Інструменты 3D-майстэрні",
    heroH1: "Калькулятары сабекошту, маржы і гадзіны працы 3D-прынтараў",
    heroSubtitle:
      "Выберыце патрэбны інструмент або гатовы профіль вашага прынтара. Парсінг .STL, .3MF і .GCODE працуе лакальна ў браўзеры з экспартам каштарысаў у PNG і PDF.",
    workflowSectionTitle: "Формулы цаны, фарматы файлаў і каштарысы",
    printerSectionTitle: "Прэсеты кошту гадзіны па мадэлях 3D-прынтараў",
    openCalcLink: "Адкрыць калькулятар",
    viewPresetLink: "Глядзець прэсет",
    faqHeading: "Частыя пытанні (FAQ)",
    mainCalcLabel: "Галоўны калькулятар",
    allCalculatorsLabel: "Усе калькулятары"
  },
  pl: {
    metaTitle: "Kalkulatory kosztów i wyceny druku 3D (FDM, Żywica SLA, Bambu AMS, Etsy)",
    metaDescription:
      "26 darmowych kalkulatorów druku 3D: stawka godzinowa drukarek, odpady Bambu AMS, prowizje Etsy/Allegro, parser .STL/.3MF/.GCODE oraz oferty PDF/PNG.",
    openStudioBtn: "Otwórz główny kalkulator",
    heroBadge: "Darmowe Narzędzia dla Drukarzy 3D",
    heroH1: "Kalkulatory kosztów druku 3D, marży i stawki godzinowej drukarek",
    heroSubtitle:
      "Wybierz kalkulator tematyczny lub gotowy profil swojej drukarki 3D. Analiza plików .STL, .3MF i .GCODE działa w 100% lokalnie w przeglądarce z eksportem ofert PNG/PDF.",
    workflowSectionTitle: "Wycena, prowizje marketplace i parsery plików",
    printerSectionTitle: "Profile kosztów godzinowych dla popularnych drukarek 3D",
    openCalcLink: "Otwórz kalkulator",
    viewPresetLink: "Zobacz profil",
    faqHeading: "Często zadawane pytania (FAQ)",
    mainCalcLabel: "Główny kalkulator",
    allCalculatorsLabel: "Wszystkie kalkulatory"
  },
  de: {
    metaTitle: "3D-Druck Kosten- & Gewinnrechner (FDM, Resin, Etsy, Bambu AMS, Drucker-Profile)",
    metaDescription:
      "26 kostenlose 3D-Druck-Rechner: Maschinenstundensätze, Bambu AMS Spülverlust, Etsy-Gebühren, lokaler .STL/.3MF/.GCODE-Parser und 1-Klick PDF/PNG-Angebote.",
    openStudioBtn: "Hauptrechner öffnen",
    heroBadge: "Kostenlose Tools für 3D-Druck-Profis",
    heroH1: "3D-Druck Kosten-, Margen- & Maschinenstundensatz-Rechner",
    heroSubtitle:
      "Wählen Sie einen Spezialrechner oder ein vorkalibriertes Druckerprofil. Alle .STL-, .3MF- und .GCODE-Dateien werden zu 100 % lokal im Browser ausgewertet.",
    workflowSectionTitle: "Preiskalkulation, Marktplatzgebühren & Datei-Parser",
    printerSectionTitle: "Druckerspezifische Stundensatz- & Angebotsprofile",
    openCalcLink: "Rechner öffnen",
    viewPresetLink: "Profil ansehen",
    faqHeading: "Häufig gestellte Fragen (FAQ)",
    mainCalcLabel: "Hauptrechner",
    allCalculatorsLabel: "Alle Rechner"
  },
  es: {
    metaTitle: "Calculadoras de Costos y Precios de Impresión 3D (FDM, Resina, Etsy, Bambu AMS)",
    metaDescription:
      "26 calculadoras gratuitas de impresión 3D: costo por hora de máquina, purga Bambu AMS, comisiones Etsy, lector .STL/.3MF/.GCODE y presupuestos PDF/PNG.",
    openStudioBtn: "Abrir estudio principal",
    heroBadge: "Herramientas Gratuitas para Makers",
    heroH1: "Calculadoras de Costos, Margen y Tarifa por Hora de Impresión 3D",
    heroSubtitle:
      "Elige un flujo de trabajo o el perfil preconfigurado de tu impresora 3D. Todos los archivos .STL, .3MF y .GCODE se procesan 100% localmente en tu navegador.",
    workflowSectionTitle: "Precios, comisiones y lectores de archivos",
    printerSectionTitle: "Perfiles de costo por hora según modelo de impresora",
    openCalcLink: "Abrir calculadora",
    viewPresetLink: "Ver perfil",
    faqHeading: "Preguntas Frecuentes (FAQ)",
    mainCalcLabel: "Calculadora principal",
    allCalculatorsLabel: "Todas las calculadoras"
  },
  zh: {
    metaTitle: "3D打印成本与报价计算器大全（FDM / 光固化 / 拓竹 AMS / 电商利润）",
    metaDescription:
      "26 款免费专业 3D打印计算器：涵盖主流机型每小时折旧与电费预设、拓竹 AMS 多色废料、电商佣金核算、本地 .STL/.3MF/.GCODE 解析及 PNG/PDF 报价单生成。",
    openStudioBtn: "打开主计算工作台",
    heroBadge: "创客与打印农场免费工具集",
    heroH1: "3D打印成本、利润率与机型工时费计算器中心",
    heroSubtitle:
      "选择下方的专项核算工具或预校准打印机配置。所有 .STL、.3MF 与 .GCODE 文件均 100% 在浏览器本地解析，一键导出高清 PNG/PDF 客户报价单。",
    workflowSectionTitle: "接单定价、平台佣金与切片文件解析",
    printerSectionTitle: "热门 3D打印机每小时成本与折旧预设",
    openCalcLink: "打开计算器",
    viewPresetLink: "查看机型预设",
    faqHeading: "常见问题解答 (FAQ)",
    mainCalcLabel: "返回主计算器",
    allCalculatorsLabel: "全部计算器"
  },
  fr: {
    metaTitle: "Calculateurs de Coût et Prix d'Impression 3D (FDM, Résine, Etsy, Bambu AMS)",
    metaDescription:
      "26 calculateurs gratuits d'impression 3D : tarif horaire par imprimante, purge Bambu AMS, frais Etsy, analyseur .STL/.3MF/.GCODE et devis PDF/PNG.",
    openStudioBtn: "Ouvrir le studio principal",
    heroBadge: "Outils Gratuits pour Ateliers 3D",
    heroH1: "Calculateurs de Coûts, Marge et Tarif Horaire d'Impression 3D",
    heroSubtitle:
      "Choisissez un outil spécialisé ou un profil d'imprimante précalibré. Tous les fichiers .STL, .3MF et .GCODE sont analysés à 100 % localement dans votre navigateur.",
    workflowSectionTitle: "Tarification, frais marketplace et analyseurs de fichiers",
    printerSectionTitle: "Profils de coût horaire par modèle d'imprimante 3D",
    openCalcLink: "Ouvrir le calculateur",
    viewPresetLink: "Voir le profil",
    faqHeading: "Questions fréquentes (FAQ)",
    mainCalcLabel: "Calculateur principal",
    allCalculatorsLabel: "Tous les calculateurs"
  },
  pt: {
    metaTitle: "Calculadoras de Custo e Preço de Impressão 3D (FDM, Resina, Etsy, Bambu AMS)",
    metaDescription:
      "26 calculadoras gratuitas de impressão 3D: hora-máquina por impressora, purga Bambu AMS, taxas de marketplace, leitor .STL/.3MF/.GCODE e orçamentos PDF/PNG.",
    openStudioBtn: "Abrir estúdio principal",
    heroBadge: "Ferramentas Gratuitas para Makers",
    heroH1: "Calculadoras de Custo, Margem e Hora-Máquina para Impressão 3D",
    heroSubtitle:
      "Escolha um fluxo específico ou o perfil pré-calibrado da sua impressora 3D. Todos os arquivos .STL, .3MF e .GCODE são processados 100% localmente no navegador.",
    workflowSectionTitle: "Precificação, taxas de marketplace e leitores de arquivos",
    printerSectionTitle: "Perfis de custo por hora para impressoras 3D populares",
    openCalcLink: "Abrir calculadora",
    viewPresetLink: "Ver perfil",
    faqHeading: "Perguntas Frequentes (FAQ)",
    mainCalcLabel: "Calculadora principal",
    allCalculatorsLabel: "Todas as calculadoras"
  },
  it: {
    metaTitle: "Calcolatori Costi e Prezzi Stampa 3D (FDM, Resina, Etsy, Bambu AMS)",
    metaDescription:
      "26 calcolatori gratuiti per la stampa 3D: costo orario per stampante, spurgo Bambu AMS, commissioni Etsy, parser .STL/.3MF/.GCODE e preventivi PDF/PNG.",
    openStudioBtn: "Apri studio principale",
    heroBadge: "Strumenti Gratuiti per Laboratori 3D",
    heroH1: "Calcolatori di Costi, Margine e Tariffa Oraria Stampa 3D",
    heroSubtitle:
      "Scegli un calcolatore dedicato o il profilo precalibrato della tua stampante 3D. Tutti i file .STL, .3MF e .GCODE sono elaborati al 100% localmente nel browser.",
    workflowSectionTitle: "Prezzi, commissioni marketplace e parser file",
    printerSectionTitle: "Profili costo orario per modelli di stampanti 3D",
    openCalcLink: "Apri calcolatore",
    viewPresetLink: "Vedi profilo",
    faqHeading: "Domande Frequenti (FAQ)",
    mainCalcLabel: "Calcolatore principale",
    allCalculatorsLabel: "Tutti i calcolatori"
  }
}

export const getLocalizedSeoCalculatorsForLang = (lang: LanguageCode): SeoCalculatorPageConfig[] =>
  SEO_CALCULATOR_PAGES.map((page) => getLocalizedSeoCalculator(page.slug, lang) ?? page)
