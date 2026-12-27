import { kv } from "sdk"

export const APP_URL = "https://3dcostprofit.com"
export const PRINTABLES_URL = "https://www.printables.com/app/BRXJXNn-3d-cost-profit-free-3d-print-cost-calculator-stl-3"
export const UTM_BASE = "utm_source=telegram&utm_medium=miniapp&utm_campaign=my_3d_print_calc_bot"

export const CURRENCY_PRESETS = {
  "$": { code: "USD", costPerKg: 22, kwhRate: 0.16, printerCost: 399, step: 2 },
  "€": { code: "EUR", costPerKg: 20, kwhRate: 0.3, printerCost: 379, step: 2 },
  "₽": { code: "RUB", costPerKg: 1600, kwhRate: 6, printerCost: 45000, step: 200 },
  "Br": { code: "BYN", costPerKg: 55, kwhRate: 0.25, printerCost: 1400, step: 5 },
  "zł": { code: "PLN", costPerKg: 75, kwhRate: 1.1, printerCost: 1600, step: 5 },
  "¥": { code: "CNY", costPerKg: 85, kwhRate: 0.6, printerCost: 2600, step: 10 }
}

const DEFAULT_CURRENCY_BY_LANG = {
  ru: "₽",
  be: "Br",
  en: "$",
  pl: "zł",
  de: "€",
  es: "€",
  zh: "¥",
  fr: "€",
  pt: "$",
  it: "€"
}

export const BOT_STRINGS = {
  ru: {
    menuBtn: "Калькулятор 3D",
    openFdm: "Открыть калькулятор (FDM)",
    openSla: "SLA (Смола)",
    openAms: "Bambu AMS",
    setupBtn: "⚙ Мои параметры",
    openInCalcBtn: "Докрутить в калькуляторе",
    clientQuoteBtn: "Ссылка КП клиенту",
    welcome: [
      "<b>3D Cost &amp; Profit</b> — бесплатный калькулятор себестоимости и прибыли 3D-печати.",
      "",
      "• Парсинг <code>.STL</code>, <code>.3MF</code> (вкл. MakerWorld) и <code>.GCODE</code>",
      "• 3D-просмотр модели, учёт AMS, брака, налогов и скидок",
      "• Готовые КП в PNG, PDF и <b>ссылка для клиента</b> (без себестоимости)",
      "",
      "⚡ <b>Быстрый расчёт прямо в чате:</b> напишите вес и время, например <code>120г 4ч</code> или <code>85 3.5</code>",
      "💬 <b>В любом чате с клиентом:</b> наберите <code>@my_3d_print_calc_bot 120 4</code>"
    ].join("\n"),
    help: [
      "<b>Команды и фишки бота:</b>",
      "• <code>120г 4ч</code> или <code>120 4.5 200%</code> — мгновенный расчёт в чате",
      "• <code>@my_3d_print_calc_bot 120 4</code> — отправка КП прямо в чат клиенту (Inline)",
      "• /setup — настроить валюту, цену катушки и наценку по умолчанию",
      "",
      `Веб-версия: ${APP_URL}`,
      `Printables: ${PRINTABLES_URL}`
    ].join("\n"),
    quickTitle: "⚡ Быстрый расчёт",
    costLabel: "Себестоимость",
    profitLabel: "Прибыль",
    clientPriceLabel: "Цена клиенту",
    setupTitle: "⚙ <b>Параметры для быстрых расчётов</b>",
    currencyLabel: "Валюта",
    spoolPriceLabel: "Цена за 1 кг",
    markupLabel: "Наценка",
    savedHint: "Сохранено!",
    inlineClientTitle: "Отправить КП клиенту",
    inlineClientDesc: "Только итоговая цена + ссылка (без себестоимости)",
    inlineSelfTitle: "Расчёт для себя (с себестоимостью)",
    inlineEmptyTitle: "Введите вес (г) и время (ч)",
    inlineEmptyDesc: "Например: @my_3d_print_calc_bot 120 4",
    clientQuoteTitle: "Расчёт стоимости 3D-печати",
    weightShort: "г",
    hourShort: "ч",
    minShort: "м",
    toPay: "Итого к оплате"
  },
  be: {
    menuBtn: "Калькулятар 3D",
    openFdm: "Адкрыць калькулятар (FDM)",
    openSla: "SLA (Смала)",
    openAms: "Bambu AMS",
    setupBtn: "⚙ Мае параметры",
    openInCalcBtn: "Дапрацаваць у калькулятары",
    clientQuoteBtn: "Спасылка КП кліенту",
    welcome: [
      "<b>3D Cost &amp; Profit</b> — бясплатны калькулятар сабекошту і прыбытку 3D-друку.",
      "",
      "• Парсінг <code>.STL</code>, <code>.3MF</code> і <code>.GCODE</code>",
      "• Гатовыя КП у PNG, PDF і <b>спасылка для кліента</b>",
      "",
      "⚡ <b>Хуткі разлік у чаце:</b> напішыце вагу і час, напрыклад <code>120г 4г</code> або <code>85 3.5</code>",
      "💬 <b>У любым чаце:</b> набярыце <code>@my_3d_print_calc_bot 120 4</code>"
    ].join("\n"),
    help: [
      "<b>Каманды бота:</b>",
      "• <code>120г 4г</code> або <code>120 4.5 200%</code> — хуткі разлік",
      "• <code>@my_3d_print_calc_bot 120 4</code> — адправіць КП у чат кліенту",
      "• /setup — валюта, цана шпулі і нацэнка",
      "",
      `Вэб-версія: ${APP_URL}`
    ].join("\n"),
    quickTitle: "⚡ Хуткі разлік",
    costLabel: "Сабекошт",
    profitLabel: "Прыбытак",
    clientPriceLabel: "Цана кліенту",
    setupTitle: "⚙ <b>Параметры хуткага разліку</b>",
    currencyLabel: "Валюта",
    spoolPriceLabel: "Цана за 1 кг",
    markupLabel: "Нацэнка",
    savedHint: "Захавана!",
    inlineClientTitle: "Адправіць КП кліенту",
    inlineClientDesc: "Толькі выніковая цана + спасылка (без сабекошту)",
    inlineSelfTitle: "Разлік для сябе (з сабекоштам)",
    inlineEmptyTitle: "Увядзіце вагу (г) і час (г)",
    inlineEmptyDesc: "Напрыклад: @my_3d_print_calc_bot 120 4",
    clientQuoteTitle: "Разлік кошту 3D-друку",
    weightShort: "г",
    hourShort: "г",
    minShort: "хв",
    toPay: "Да аплаты"
  },
  en: {
    menuBtn: "3D Calculator",
    openFdm: "Open Calculator (FDM)",
    openSla: "SLA (Resin)",
    openAms: "Bambu AMS",
    setupBtn: "⚙ My Defaults",
    openInCalcBtn: "Fine-tune in Calculator",
    clientQuoteBtn: "Client Quote Link",
    welcome: [
      "<b>3D Cost &amp; Profit</b> — free 3D printing cost &amp; profit calculator (FDM &amp; SLA).",
      "",
      "• Local <code>.STL</code>, <code>.3MF</code> (incl. MakerWorld) &amp; <code>.GCODE</code> parsing",
      "• Live 3D preview, AMS purge, electricity, depreciation, taxes &amp; discounts",
      "• Branded PNG/PDF quotes &amp; <b>shareable client links</b> (hides your cost/profit)",
      "",
      "⚡ <b>Quick chat estimate:</b> just send weight &amp; time, e.g. <code>120g 4h</code> or <code>85 3.5</code>",
      "💬 <b>Inline in any chat:</b> type <code>@my_3d_print_calc_bot 120 4</code>"
    ].join("\n"),
    help: [
      "<b>Bot shortcuts:</b>",
      "• <code>120g 4h</code> or <code>120 4.5 200%</code> — instant cost &amp; price estimate",
      "• <code>@my_3d_print_calc_bot 120 4</code> — send a clean quote in any client chat",
      "• /setup — set your default currency, filament price &amp; markup %",
      "",
      `Web app: ${APP_URL}`,
      `Printables: ${PRINTABLES_URL}`
    ].join("\n"),
    quickTitle: "⚡ Quick Estimate",
    costLabel: "Cost",
    profitLabel: "Profit",
    clientPriceLabel: "Client Price",
    setupTitle: "⚙ <b>Quick Estimate Defaults</b>",
    currencyLabel: "Currency",
    spoolPriceLabel: "Price / kg",
    markupLabel: "Markup",
    savedHint: "Saved!",
    inlineClientTitle: "Send Client Quote",
    inlineClientDesc: "Client price + quote link only (hides your profit)",
    inlineSelfTitle: "Private Breakdown (with cost & profit)",
    inlineEmptyTitle: "Type weight (g) and time (h)",
    inlineEmptyDesc: "Example: @my_3d_print_calc_bot 120 4",
    clientQuoteTitle: "3D Print Price Quote",
    weightShort: "g",
    hourShort: "h",
    minShort: "m",
    toPay: "Total"
  },
  pl: {
    menuBtn: "Kalkulator 3D",
    openFdm: "Otwórz kalkulator (FDM)",
    openSla: "SLA (Żywica)",
    openAms: "Bambu AMS",
    setupBtn: "⚙ Ustawienia",
    openInCalcBtn: "Otwórz w kalkulatorze",
    clientQuoteBtn: "Link wyceny klienta",
    welcome: [
      "<b>3D Cost &amp; Profit</b> — darmowy kalkulator kosztów i zysku druku 3D.",
      "",
      "⚡ <b>Szybka wycena w czacie:</b> wyślij wagę i czas, np. <code>120g 4h</code> lub <code>85 3.5</code>",
      "💬 <b>W dowolnym czacie:</b> wpisz <code>@my_3d_print_calc_bot 120 4</code>"
    ].join("\n"),
    help: `Wpisz <code>120g 4h</code> dla szybkiej wyceny lub /setup dla ustawień.\nWeb: ${APP_URL}`,
    quickTitle: "⚡ Szybka wycena",
    costLabel: "Koszt",
    profitLabel: "Zysk",
    clientPriceLabel: "Cena dla klienta",
    setupTitle: "⚙ <b>Ustawienia domyślne</b>",
    currencyLabel: "Waluta",
    spoolPriceLabel: "Cena / kg",
    markupLabel: "Marża",
    savedHint: "Zapisano!",
    inlineClientTitle: "Wyślij ofertę klientowi",
    inlineClientDesc: "Tylko cena końcowa + link (bez kosztów)",
    inlineSelfTitle: "Podgląd własny (koszt + zysk)",
    inlineEmptyTitle: "Wpisz wagę (g) i czas (h)",
    inlineEmptyDesc: "Przykład: @my_3d_print_calc_bot 120 4",
    clientQuoteTitle: "Wycena druku 3D",
    weightShort: "g",
    hourShort: "g",
    minShort: "m",
    toPay: "Razem"
  },
  de: {
    menuBtn: "3D-Rechner",
    openFdm: "Rechner öffnen (FDM)",
    openSla: "SLA (Resin)",
    openAms: "Bambu AMS",
    setupBtn: "⚙ Einstellungen",
    openInCalcBtn: "Im Rechner öffnen",
    clientQuoteBtn: "Kunden-Link",
    welcome: [
      "<b>3D Cost &amp; Profit</b> — kostenloser 3D-Druck-Kosten- &amp; Gewinnrechner.",
      "",
      "⚡ <b>Schnellrechnung im Chat:</b> sende Gewicht &amp; Zeit, z.B. <code>120g 4h</code>",
      "💬 <b>Inline in jedem Chat:</b> tippe <code>@my_3d_print_calc_bot 120 4</code>"
    ].join("\n"),
    help: `Sende <code>120g 4h</code> für eine Schnellrechnung oder /setup.\nWeb: ${APP_URL}`,
    quickTitle: "⚡ Schnellrechnung",
    costLabel: "Selbstkosten",
    profitLabel: "Gewinn",
    clientPriceLabel: "Kundenpreis",
    setupTitle: "⚙ <b>Standardwerte</b>",
    currencyLabel: "Währung",
    spoolPriceLabel: "Preis / kg",
    markupLabel: "Aufschlag",
    savedHint: "Gespeichert!",
    inlineClientTitle: "Kundenangebot senden",
    inlineClientDesc: "Nur Endpreis + Link (ohne Selbstkosten)",
    inlineSelfTitle: "Eigene Kalkulation (Kosten + Gewinn)",
    inlineEmptyTitle: "Gewicht (g) und Zeit (h) eingeben",
    inlineEmptyDesc: "Beispiel: @my_3d_print_calc_bot 120 4",
    clientQuoteTitle: "3D-Druck-Angebot",
    weightShort: "g",
    hourShort: "h",
    minShort: "m",
    toPay: "Gesamt"
  },
  es: {
    menuBtn: "Calculadora 3D",
    openFdm: "Abrir calculadora (FDM)",
    openSla: "SLA (Resina)",
    openAms: "Bambu AMS",
    setupBtn: "⚙ Ajustes",
    openInCalcBtn: "Abrir en calculadora",
    clientQuoteBtn: "Enlace cliente",
    welcome: [
      "<b>3D Cost &amp; Profit</b> — calculadora gratuita de costes y beneficios de impresión 3D.",
      "",
      "⚡ <b>Cálculo rápido:</b> envía peso y tiempo, ej. <code>120g 4h</code>",
      "💬 <b>En cualquier chat:</b> escribe <code>@my_3d_print_calc_bot 120 4</code>"
    ].join("\n"),
    help: `Envía <code>120g 4h</code> para cálculo rápido o /setup.\nWeb: ${APP_URL}`,
    quickTitle: "⚡ Cálculo rápido",
    costLabel: "Coste",
    profitLabel: "Beneficio",
    clientPriceLabel: "Precio cliente",
    setupTitle: "⚙ <b>Ajustes rápidos</b>",
    currencyLabel: "Moneda",
    spoolPriceLabel: "Precio / kg",
    markupLabel: "Margen",
    savedHint: "¡Guardado!",
    inlineClientTitle: "Enviar presupuesto al cliente",
    inlineClientDesc: "Solo precio final + enlace (sin costes)",
    inlineSelfTitle: "Desglose privado (coste + beneficio)",
    inlineEmptyTitle: "Escribe peso (g) y tiempo (h)",
    inlineEmptyDesc: "Ejemplo: @my_3d_print_calc_bot 120 4",
    clientQuoteTitle: "Presupuesto de impresión 3D",
    weightShort: "g",
    hourShort: "h",
    minShort: "m",
    toPay: "Total"
  },
  zh: {
    menuBtn: "3D 计算器",
    openFdm: "打开计算器 (FDM)",
    openSla: "SLA 光固化",
    openAms: "Bambu AMS",
    setupBtn: "⚙ 默认参数",
    openInCalcBtn: "在计算器中微调",
    clientQuoteBtn: "客户报价链接",
    welcome: [
      "<b>3D Cost &amp; Profit</b> — 免费 3D 打印成本与利润计算器。",
      "",
      "⚡ <b>聊天快捷计算：</b>直接发送克重与时长，如 <code>120g 4h</code> 或 <code>85 3.5</code>",
      "💬 <b>任意聊天内联报价：</b>输入 <code>@my_3d_print_calc_bot 120 4</code>"
    ].join("\n"),
    help: `发送 <code>120g 4h</code> 快速报价，或输入 /setup 修改默认参数。\n网页版: ${APP_URL}`,
    quickTitle: "⚡ 快速估算",
    costLabel: "成本",
    profitLabel: "利润",
    clientPriceLabel: "建议报价",
    setupTitle: "⚙ <b>快速计算默认参数</b>",
    currencyLabel: "货币",
    spoolPriceLabel: "耗材单价/kg",
    markupLabel: "加价率",
    savedHint: "已保存！",
    inlineClientTitle: "发送客户报价",
    inlineClientDesc: "仅含最终报价和链接（隐藏成本利润）",
    inlineSelfTitle: "内部明细（含成本与利润）",
    inlineEmptyTitle: "输入重量(g)与时间(h)",
    inlineEmptyDesc: "示例：@my_3d_print_calc_bot 120 4",
    clientQuoteTitle: "3D 打印报价单",
    weightShort: "g",
    hourShort: "h",
    minShort: "m",
    toPay: "合计"
  },
  fr: {
    menuBtn: "Calculateur 3D",
    openFdm: "Ouvrir le calculateur (FDM)",
    openSla: "SLA (Résine)",
    openAms: "Bambu AMS",
    setupBtn: "⚙ Paramètres",
    openInCalcBtn: "Ouvrir dans le calculateur",
    clientQuoteBtn: "Lien devis client",
    welcome: [
      "<b>3D Cost &amp; Profit</b> — calculateur gratuit de coûts et marges d'impression 3D.",
      "",
      "⚡ <b>Estimation rapide :</b> envoyez poids et durée, ex. <code>120g 4h</code>",
      "💬 <b>Mode inline :</b> tapez <code>@my_3d_print_calc_bot 120 4</code>"
    ].join("\n"),
    help: `Envoyez <code>120g 4h</code> pour un calcul rapide ou /setup.\nWeb: ${APP_URL}`,
    quickTitle: "⚡ Estimation rapide",
    costLabel: "Coût",
    profitLabel: "Bénéfice",
    clientPriceLabel: "Prix client",
    setupTitle: "⚙ <b>Paramètres par défaut</b>",
    currencyLabel: "Devise",
    spoolPriceLabel: "Prix / kg",
    markupLabel: "Marge",
    savedHint: "Enregistré !",
    inlineClientTitle: "Envoyer le devis au client",
    inlineClientDesc: "Prix final + lien uniquement (coût masqué)",
    inlineSelfTitle: "Détail privé (coût + bénéfice)",
    inlineEmptyTitle: "Saisissez le poids (g) et la durée (h)",
    inlineEmptyDesc: "Exemple : @my_3d_print_calc_bot 120 4",
    clientQuoteTitle: "Devis impression 3D",
    weightShort: "g",
    hourShort: "h",
    minShort: "m",
    toPay: "Total"
  },
  pt: {
    menuBtn: "Calculadora 3D",
    openFdm: "Abrir calculadora (FDM)",
    openSla: "SLA (Resina)",
    openAms: "Bambu AMS",
    setupBtn: "⚙ Configurações",
    openInCalcBtn: "Abrir na calculadora",
    clientQuoteBtn: "Link do orçamento",
    welcome: [
      "<b>3D Cost &amp; Profit</b> — calculadora gratuita de custos e lucro de impressão 3D.",
      "",
      "⚡ <b>Cálculo rápido:</b> envie peso e tempo, ex. <code>120g 4h</code>",
      "💬 <b>Em qualquer chat:</b> digite <code>@my_3d_print_calc_bot 120 4</code>"
    ].join("\n"),
    help: `Envie <code>120g 4h</code> para cálculo rápido ou /setup.\nWeb: ${APP_URL}`,
    quickTitle: "⚡ Cálculo rápido",
    costLabel: "Custo",
    profitLabel: "Lucro",
    clientPriceLabel: "Preço cliente",
    setupTitle: "⚙ <b>Configurações padrão</b>",
    currencyLabel: "Moeda",
    spoolPriceLabel: "Preço / kg",
    markupLabel: "Margem",
    savedHint: "Salvo!",
    inlineClientTitle: "Enviar orçamento ao cliente",
    inlineClientDesc: "Apenas preço final + link (sem custos)",
    inlineSelfTitle: "Cálculo privado (custo + lucro)",
    inlineEmptyTitle: "Digite peso (g) e tempo (h)",
    inlineEmptyDesc: "Exemplo: @my_3d_print_calc_bot 120 4",
    clientQuoteTitle: "Orçamento de impressão 3D",
    weightShort: "g",
    hourShort: "h",
    minShort: "m",
    toPay: "Total"
  },
  it: {
    menuBtn: "Calcolatore 3D",
    openFdm: "Apri calcolatore (FDM)",
    openSla: "SLA (Resina)",
    openAms: "Bambu AMS",
    setupBtn: "⚙ Impostazioni",
    openInCalcBtn: "Apri nel calcolatore",
    clientQuoteBtn: "Link preventivo",
    welcome: [
      "<b>3D Cost &amp; Profit</b> — calcolatore gratuito di costi e profitti per stampa 3D.",
      "",
      "⚡ <b>Stima rapida:</b> invia peso e tempo, es. <code>120g 4h</code>",
      "💬 <b>In qualsiasi chat:</b> scrivi <code>@my_3d_print_calc_bot 120 4</code>"
    ].join("\n"),
    help: `Invia <code>120g 4h</code> per una stima rapida o /setup.\nWeb: ${APP_URL}`,
    quickTitle: "⚡ Stima rapida",
    costLabel: "Costo",
    profitLabel: "Profitto",
    clientPriceLabel: "Prezzo cliente",
    setupTitle: "⚙ <b>Impostazioni rapide</b>",
    currencyLabel: "Valuta",
    spoolPriceLabel: "Prezzo / kg",
    markupLabel: "Ricarico",
    savedHint: "Salvato!",
    inlineClientTitle: "Invia preventivo al cliente",
    inlineClientDesc: "Solo prezzo finale + link (senza costi)",
    inlineSelfTitle: "Dettaglio privato (costo + profitto)",
    inlineEmptyTitle: "Inserisci peso (g) e tempo (h)",
    inlineEmptyDesc: "Esempio: @my_3d_print_calc_bot 120 4",
    clientQuoteTitle: "Preventivo stampa 3D",
    weightShort: "g",
    hourShort: "h",
    minShort: "m",
    toPay: "Totale"
  }
}

export const getLocale = (languageCode) => {
  const code = (languageCode ?? "").toLowerCase().slice(0, 2)
  if (BOT_STRINGS[code]) return code
  return "en"
}

export const getBotStrings = (locale) => BOT_STRINGS[locale] ?? BOT_STRINGS.en

export const getDefaultPrefs = (locale) => {
  const currency = DEFAULT_CURRENCY_BY_LANG[locale] ?? "$"
  const preset = CURRENCY_PRESETS[currency] ?? CURRENCY_PRESETS.$
  return {
    currency,
    costPerKg: preset.costPerKg,
    markupPercent: 100
  }
}

export const getUserPrefs = async (userId, locale) => {
  const defaults = getDefaultPrefs(locale)
  if (!userId) return defaults
  try {
    const saved = await kv.get(`prefs:${userId}`)
    if (saved && typeof saved === "object") {
      return {
        currency: CURRENCY_PRESETS[saved.currency] ? saved.currency : defaults.currency,
        costPerKg: Number(saved.costPerKg) > 0 ? Number(saved.costPerKg) : defaults.costPerKg,
        markupPercent: Number(saved.markupPercent) >= 0 ? Number(saved.markupPercent) : defaults.markupPercent
      }
    }
  } catch {
    // Fallback to defaults if KV unavailable
  }
  return defaults
}

export const saveUserPrefs = async (userId, prefs) => {
  if (!userId) return
  try {
    await kv.set(`prefs:${userId}`, prefs)
  } catch {
    // Ignore KV write error
  }
}

export const buildMiniAppUrl = (locale, prefs, extra = {}) => {
  const preset = CURRENCY_PRESETS[prefs.currency] ?? CURRENCY_PRESETS.$
  const parts = [
    UTM_BASE,
    `lang=${locale}`,
    `currency=${preset.code}`
  ]
  for (const [k, v] of Object.entries(extra)) {
    if (v !== undefined && v !== null && v !== "") {
      parts.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    }
  }
  return `${APP_URL}/?${parts.join("&")}`
}

// Parses compact user messages like "120г 4ч", "120g 4h 30m", "85 3.5", "120 4 200%"
export const parseQuickCalcInput = (rawText) => {
  const cleaned = (rawText ?? "").trim().replace(/,/g, ".")
  if (!cleaned || cleaned.startsWith("/")) return null

  let markupPercent = null
  const markupMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*%/)
  if (markupMatch) {
    markupPercent = Math.min(10000, Math.max(0, Number.parseFloat(markupMatch[1])))
  }
  const withoutMarkup = cleaned.replace(/(\d+(?:\.\d+)?)\s*%/g, " ").trim()

  let weightGrams = null
  let totalHours = null

  const weightMatch = withoutMarkup.match(/(\d+(?:\.\d+)?)\s*(?:g|г|гр|ml|мл)\b/i)
  const hourMatch = withoutMarkup.match(/(\d+(?:\.\d+)?)\s*(?:h|ч|г(?=\s*\d|\s*$))/i)
  const minMatch = withoutMarkup.match(/(\d+(?:\.\d+)?)\s*(?:m|м|min|мин|хв)\b/i)

  if (weightMatch) {
    weightGrams = Number.parseFloat(weightMatch[1])
  }
  if (hourMatch || minMatch) {
    const h = hourMatch ? Number.parseFloat(hourMatch[1]) : 0
    const m = minMatch ? Number.parseFloat(minMatch[1]) : 0
    totalHours = h + m / 60
  }

  // Pure numeric fallback: "120 4" -> 120g, 4h (or "120 4 30" -> 120g, 4h 30m)
  if (weightGrams === null || totalHours === null) {
    const nums = withoutMarkup.match(/\d+(?:\.\d+)?/g)
    if (!nums || nums.length < 2) return null
    if (weightGrams === null) weightGrams = Number.parseFloat(nums[0])
    if (totalHours === null) {
      const h = Number.parseFloat(nums[1])
      const m = nums.length >= 3 ? Number.parseFloat(nums[2]) : 0
      totalHours = h + m / 60
    }
  }

  if (!Number.isFinite(weightGrams) || weightGrams <= 0 || weightGrams > 100000) return null
  if (!Number.isFinite(totalHours) || totalHours < 0 || totalHours > 10000) return null

  const totalMins = Math.round(totalHours * 60)
  return {
    weightGrams: Number(weightGrams.toFixed(2)),
    hours: Math.floor(totalMins / 60),
    minutes: totalMins % 60,
    totalHours,
    markupPercent
  }
}

export const calculateQuickQuote = (parsed, prefs) => {
  const preset = CURRENCY_PRESETS[prefs.currency] ?? CURRENCY_PRESETS.$
  const markup = parsed.markupPercent !== null ? parsed.markupPercent : prefs.markupPercent

  const matCost = (parsed.weightGrams / 1000) * prefs.costPerKg
  const energyCost = (150 / 1000) * parsed.totalHours * preset.kwhRate
  const depCost = (preset.printerCost / 3000) * parsed.totalHours
  const subtotal = matCost + energyCost + depCost
  const wasteCost = subtotal * 0.05
  const totalCost = subtotal + wasteCost
  const sellPrice = totalCost * (1 + markup / 100)
  const profit = sellPrice - totalCost

  return {
    totalCost: Number(totalCost.toFixed(2)),
    profit: Number(profit.toFixed(2)),
    sellPrice: Number(sellPrice.toFixed(2)),
    markup
  }
}

export const formatMoney = (val, currency) => {
  const formatted = Number(val).toFixed(2)
  return currency === "$" || currency === "¥" ? `${currency}${formatted}` : `${formatted} ${currency}`
}

// Pure JS UTF-8 -> base64url (compatible with src/lib/quoteShare.ts on 3dcostprofit.com/quote)
const BASE64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"

const encodeBase64Url = (str) => {
  const bytes = new TextEncoder().encode(str)
  let out = ""
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i]
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0
    out += BASE64_CHARS[b0 >> 2]
    out += BASE64_CHARS[((b0 & 3) << 4) | (b1 >> 4)]
    if (i + 1 < bytes.length) out += BASE64_CHARS[((b1 & 15) << 2) | (b2 >> 6)]
    if (i + 2 < bytes.length) out += BASE64_CHARS[b2 & 63]
  }
  return out
}

export const buildClientQuoteUrl = (locale, parsed, result, prefs) => {
  const safeLang = ["ru", "be", "en", "pl", "de", "es", "zh"].includes(locale) ? locale : "en"
  const payload = {
    v: 1,
    lang: safeLang,
    cur: prefs.currency,
    type: "FDM",
    qty: 1,
    hours: Number(parsed.totalHours.toFixed(2)),
    weight: parsed.weightGrams,
    mats: [{ name: "PLA / PETG", color: "#22C58B", weight: parsed.weightGrams }],
    total: result.sellPrice,
    date: new Date().toISOString().slice(0, 10)
  }
  return `${APP_URL}/quote?d=${encodeBase64Url(JSON.stringify(payload))}`
}

export const buildSetupPayload = (locale, prefs) => {
  const s = getBotStrings(locale)
  const preset = CURRENCY_PRESETS[prefs.currency] ?? CURRENCY_PRESETS.$
  const text = [
    s.setupTitle,
    "",
    `${s.currencyLabel}: <b>${prefs.currency}</b>`,
    `${s.spoolPriceLabel}: <b>${formatMoney(prefs.costPerKg, prefs.currency)}</b>`,
    `${s.markupLabel}: <b>+${prefs.markupPercent}%</b>`
  ].join("\n")

  const currencies = ["₽", "Br", "$", "€", "zł", "¥"]
  const markups = [100, 150, 200, 300]

  return {
    text,
    reply_markup: {
      inline_keyboard: [
        currencies.map((c) => ({
          text: c === prefs.currency ? `✓ ${c}` : c,
          callback_data: `setup:cur:${c}`
        })),
        [
          { text: `−${preset.step} ${prefs.currency}/kg`, callback_data: `setup:cost:-${preset.step}` },
          { text: `+${preset.step} ${prefs.currency}/kg`, callback_data: `setup:cost:${preset.step}` }
        ],
        markups.map((m) => ({
          text: m === prefs.markupPercent ? `✓ +${m}%` : `+${m}%`,
          callback_data: `setup:markup:${m}`
        })),
        [
          { text: s.openFdm, web_app: { url: buildMiniAppUrl(locale, prefs, { utm_content: "setup" }) } }
        ]
      ]
    }
  }
}
