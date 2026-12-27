import { api } from "sdk"
import {
  APP_URL,
  buildClientQuoteUrl,
  calculateQuickQuote,
  formatMoney,
  getBotStrings,
  getLocale,
  getUserPrefs,
  parseQuickCalcInput
} from "../lib/calc.js"

const handleInlineQuery = async (inlineQuery) => {
  const queryText = (inlineQuery?.query ?? "").trim()
  const userId = inlineQuery?.from?.id
  const locale = getLocale(inlineQuery?.from?.language_code)
  const s = getBotStrings(locale)
  const prefs = await getUserPrefs(userId, locale)

  const parsed = parseQuickCalcInput(queryText)
  if (!parsed) {
    await api.answerInlineQuery({
      inline_query_id: inlineQuery.id,
      cache_time: 10,
      results: [
        {
          type: "article",
          id: "help",
          title: s.inlineEmptyTitle,
          description: s.inlineEmptyDesc,
          input_message_content: {
            message_text: `<b>3D Cost &amp; Profit</b>\n${APP_URL}`,
            parse_mode: "HTML"
          }
        }
      ]
    })
    return
  }

  const result = calculateQuickQuote(parsed, prefs)
  const timeStr = parsed.minutes > 0
    ? `${parsed.hours}${s.hourShort} ${parsed.minutes}${s.minShort}`
    : `${parsed.hours}${s.hourShort}`
  const quoteUrl = buildClientQuoteUrl(locale, parsed, result, prefs)
  const priceStr = formatMoney(result.sellPrice, prefs.currency)

  const clientMessage = [
    `<b>${s.clientQuoteTitle}</b>`,
    `• ${parsed.weightGrams}${s.weightShort} · ${timeStr}`,
    `• <b>${s.toPay}: ${priceStr}</b>`
  ].join("\n")

  const privateMessage = [
    `<b>${s.quickTitle}</b> (${parsed.weightGrams}${s.weightShort} · ${timeStr})`,
    `• ${s.costLabel}: <code>${formatMoney(result.totalCost, prefs.currency)}</code>`,
    `• ${s.profitLabel} (+${result.markup}%): <code>+${formatMoney(result.profit, prefs.currency)}</code>`,
    `• <b>${s.clientPriceLabel}: ${priceStr}</b>`
  ].join("\n")

  await api.answerInlineQuery({
    inline_query_id: inlineQuery.id,
    cache_time: 5,
    is_personal: true,
    results: [
      {
        type: "article",
        id: "client_quote",
        title: `${s.inlineClientTitle}: ${priceStr}`,
        description: `${parsed.weightGrams}${s.weightShort} · ${timeStr} — ${s.inlineClientDesc}`,
        input_message_content: {
          message_text: clientMessage,
          parse_mode: "HTML"
        },
        reply_markup: {
          inline_keyboard: [
            [{ text: s.clientQuoteBtn, url: quoteUrl }]
          ]
        }
      },
      {
        type: "article",
        id: "private_breakdown",
        title: `${s.inlineSelfTitle}: ${priceStr}`,
        description: `${s.costLabel} ${formatMoney(result.totalCost, prefs.currency)} · +${formatMoney(result.profit, prefs.currency)}`,
        input_message_content: {
          message_text: privateMessage,
          parse_mode: "HTML"
        }
      }
    ]
  })
}

export default handleInlineQuery
