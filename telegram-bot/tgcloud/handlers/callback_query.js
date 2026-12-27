import { api } from "sdk"
import {
  buildSetupPayload,
  CURRENCY_PRESETS,
  getBotStrings,
  getLocale,
  getUserPrefs,
  saveUserPrefs
} from "../lib/calc.js"

const handleCallbackQuery = async (callbackQuery) => {
  const data = callbackQuery?.data ?? ""
  const userId = callbackQuery?.from?.id
  const chatId = callbackQuery?.message?.chat?.id
  const messageId = callbackQuery?.message?.message_id
  const locale = getLocale(callbackQuery?.from?.language_code)
  const s = getBotStrings(locale)

  if (!data.startsWith("setup:") || !chatId) {
    await api.answerCallbackQuery({ callback_query_id: callbackQuery.id })
    return
  }

  const prefs = await getUserPrefs(userId, locale)
  const parts = data.split(":")
  const action = parts[1]
  const value = parts[2]

  if (action === "open") {
    const setup = buildSetupPayload(locale, prefs)
    await api.answerCallbackQuery({ callback_query_id: callbackQuery.id })
    await api.sendMessage({
      chat_id: chatId,
      text: setup.text,
      parse_mode: "HTML",
      reply_markup: setup.reply_markup
    })
    return
  }

  const nextPrefs = { ...prefs }
  if (action === "cur" && CURRENCY_PRESETS[value]) {
    nextPrefs.currency = value
    nextPrefs.costPerKg = CURRENCY_PRESETS[value].costPerKg
  } else if (action === "markup") {
    const pct = Number.parseInt(value, 10)
    if (Number.isFinite(pct) && pct >= 0 && pct <= 1000) {
      nextPrefs.markupPercent = pct
    }
  } else if (action === "cost") {
    const delta = Number.parseFloat(value)
    if (Number.isFinite(delta)) {
      nextPrefs.costPerKg = Math.max(1, Number((prefs.costPerKg + delta).toFixed(2)))
    }
  }

  await saveUserPrefs(userId, nextPrefs)
  await api.answerCallbackQuery({
    callback_query_id: callbackQuery.id,
    text: s.savedHint
  })

  if (messageId) {
    const updated = buildSetupPayload(locale, nextPrefs)
    try {
      await api.editMessageText({
        chat_id: chatId,
        message_id: messageId,
        text: updated.text,
        parse_mode: "HTML",
        reply_markup: updated.reply_markup
      })
    } catch {
      // Ignore "message is not modified" error
    }
  }
}

export default handleCallbackQuery
