import { api } from "sdk"
import {
  buildClientQuoteUrl,
  buildMiniAppUrl,
  buildSetupPayload,
  calculateQuickQuote,
  formatMoney,
  getBotStrings,
  getLocale,
  getUserPrefs,
  parseQuickCalcInput
} from "../lib/calc.js"

const buildStartKeyboard = (locale, prefs) => {
  const s = getBotStrings(locale)
  return {
    inline_keyboard: [
      [
        {
          text: s.openFdm,
          web_app: { url: buildMiniAppUrl(locale, prefs, { utm_content: "chat_fdm" }) }
        }
      ],
      [
        {
          text: s.openSla,
          web_app: { url: buildMiniAppUrl(locale, prefs, { type: "SLA", utm_content: "chat_sla" }) }
        },
        {
          text: s.openAms,
          web_app: { url: buildMiniAppUrl(locale, prefs, { ams: 1, utm_content: "chat_ams" }) }
        }
      ],
      [
        {
          text: s.setupBtn,
          callback_data: "setup:open"
        }
      ]
    ]
  }
}

const handleMessage = async (message) => {
  if (!message?.chat?.id) return

  const chatId = message.chat.id
  const userId = message.from?.id
  const locale = getLocale(message.from?.language_code)
  const s = getBotStrings(locale)
  const prefs = await getUserPrefs(userId, locale)
  const text = (message.text ?? "").trim()

  if (text.startsWith("/start")) {
    // Configure localized Menu Button
    try {
      await api.setChatMenuButton({
        chat_id: chatId,
        menu_button: {
          type: "web_app",
          text: s.menuBtn,
          web_app: { url: buildMiniAppUrl(locale, prefs, { utm_content: "menu_button" }) }
        }
      })
    } catch {
      // Non-fatal
    }

    // Clear legacy Reply Keyboard only on /start so regular chat doesn't flicker
    try {
      const clearMsg = await api.sendMessage({
        chat_id: chatId,
        text: "…",
        disable_notification: true,
        reply_markup: { remove_keyboard: true }
      })
      if (clearMsg?.message_id) {
        await api.deleteMessage({ chat_id: chatId, message_id: clearMsg.message_id })
      }
    } catch {
      // Ignore cleanup errors
    }

    await api.sendMessage({
      chat_id: chatId,
      text: s.welcome,
      parse_mode: "HTML",
      disable_web_page_preview: true,
      reply_markup: buildStartKeyboard(locale, prefs)
    })
    return
  }

  if (text.startsWith("/setup")) {
    const setup = buildSetupPayload(locale, prefs)
    await api.sendMessage({
      chat_id: chatId,
      text: setup.text,
      parse_mode: "HTML",
      reply_markup: setup.reply_markup
    })
    return
  }

  if (text.startsWith("/help")) {
    await api.sendMessage({
      chat_id: chatId,
      text: s.help,
      parse_mode: "HTML",
      disable_web_page_preview: true,
      reply_markup: buildStartKeyboard(locale, prefs)
    })
    return
  }

  // Try instant quick calculation: "120г 4ч", "85 3.5", "120g 4h 30m 200%"
  const parsed = parseQuickCalcInput(text)
  if (parsed) {
    const result = calculateQuickQuote(parsed, prefs)
    const timeStr = parsed.minutes > 0
      ? `${parsed.hours}${s.hourShort} ${parsed.minutes}${s.minShort}`
      : `${parsed.hours}${s.hourShort}`

    const replyText = [
      `<b>${s.quickTitle}</b> (${parsed.weightGrams}${s.weightShort} · ${timeStr})`,
      "",
      `• ${s.costLabel}: <code>${formatMoney(result.totalCost, prefs.currency)}</code>`,
      `• ${s.profitLabel} (+${result.markup}%): <code>+${formatMoney(result.profit, prefs.currency)}</code>`,
      `• <b>${s.clientPriceLabel}: ${formatMoney(result.sellPrice, prefs.currency)}</b>`
    ].join("\n")

    const calcDeepLink = buildMiniAppUrl(locale, prefs, {
      weight: parsed.weightGrams,
      hours: parsed.hours,
      minutes: parsed.minutes,
      markup: result.markup,
      utm_content: "quick_calc"
    })
    const quoteUrl = buildClientQuoteUrl(locale, parsed, result, prefs)

    await api.sendMessage({
      chat_id: chatId,
      text: replyText,
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: [
          [{ text: s.openInCalcBtn, web_app: { url: calcDeepLink } }],
          [{ text: s.clientQuoteBtn, url: quoteUrl }]
        ]
      }
    })
    return
  }

  // Fallback: show welcome + menu
  await api.sendMessage({
    chat_id: chatId,
    text: s.welcome,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    reply_markup: buildStartKeyboard(locale, prefs)
  })
}

export default handleMessage
