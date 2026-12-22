import { api } from "sdk"

const APP_URL = "https://3dcostprofit.com"
const UTM_BASE = "utm_source=telegram&utm_medium=miniapp&utm_campaign=my_3d_print_calc_bot"
const MENU_APP_URL = `${APP_URL}/?${UTM_BASE}&utm_content=menu_button`
const CHAT_APP_URL = `${APP_URL}/?${UTM_BASE}&utm_content=chat_button`
const PRINTABLES_URL = "https://www.printables.com/app/BRXJXNn-3d-cost-profit-free-3d-print-cost-calculator-stl-3"

const getLocale = (languageCode) => {
  const normalized = (languageCode ?? "").toLowerCase()
  if (normalized.startsWith("ru") || normalized.startsWith("be")) {
    return "ru"
  }
  return "en"
}

const buildMainKeyboard = (locale) => {
  const openLabel = locale === "ru"
    ? "Открыть калькулятор 3D Cost"
    : "Open 3D Cost Calculator"

  return {
    inline_keyboard: [
      [
        {
          text: openLabel,
          web_app: { url: CHAT_APP_URL }
        }
      ]
    ]
  }
}

const getWelcomeText = (locale) => {
  if (locale === "ru") {
    return [
      "<b>3D Cost &amp; Profit</b> — бесплатный калькулятор себестоимости и прибыли 3D-печати (FDM и SLA).",
      "",
      "• Парсинг <code>.STL</code>, <code>.3MF</code> и <code>.GCODE</code> прямо на устройстве",
      "• 3D-просмотр <code>.STL</code> в цвете катушки",
      "• Учёт AMS-продувки, электроэнергии, амортизации, брака и налогов",
      "• Готовые КП для клиента в PNG, PDF и текстом + облачная синхронизация",
      "",
      "Нажмите кнопку ниже, чтобы открыть калькулятор прямо в Telegram:"
    ].join("\n")
  }

  return [
    "<b>3D Cost &amp; Profit</b> — free 3D printing cost &amp; profit calculator (FDM &amp; SLA).",
    "",
    "• Local <code>.STL</code>, <code>.3MF</code> &amp; <code>.GCODE</code> parsing",
    "• Interactive 3D <code>.STL</code> preview in spool color",
    "• AMS purge waste, electricity, depreciation, failure rate &amp; taxes",
    "• Branded PNG/PDF/text client quotes + cloud sync",
    "",
    "Tap the button below to launch the calculator inside Telegram:"
  ].join("\n")
}

const getHelpText = (locale) => {
  if (locale === "ru") {
    return [
      "<b>Как пользоваться:</b>",
      "1. Нажмите <b>«Открыть калькулятор 3D Cost»</b> ниже или кнопку меню слева от поля ввода.",
      "2. Загрузите <code>.stl</code>, <code>.3mf</code> или <code>.gcode</code> — либо введите вес и время вручную.",
      "3. Скопируйте готовый расчёт для клиента (текст, PNG-карточка или PDF).",
      "",
      `Веб-версия: ${APP_URL}`,
      `Printables: ${PRINTABLES_URL}`
    ].join("\n")
  }

  return [
    "<b>How to use:</b>",
    "1. Tap <b>Open 3D Cost Calculator</b> below or use the Menu button.",
    "2. Drop a <code>.stl</code>, <code>.3mf</code>, or <code>.gcode</code> file — or enter weight &amp; print time manually.",
    "3. Export a branded client quote as text, PNG card, or PDF.",
    "",
    `Web app: ${APP_URL}`,
    `Printables: ${PRINTABLES_URL}`
  ].join("\n")
}

const handleMessage = async (message) => {
  if (!message?.chat?.id) return

  const chatId = message.chat.id
  const locale = getLocale(message.from?.language_code)
  const text = (message.text ?? "").trim()
  const isHelp = text.startsWith("/help")

  // Automatically configure the chat Menu Button to open the Mini App
  try {
    await api.setChatMenuButton({
      chat_id: chatId,
      menu_button: {
        type: "web_app",
        text: locale === "ru" ? "Калькулятор 3D" : "3D Calculator",
        web_app: { url: MENU_APP_URL }
      }
    })
  } catch {
    // Non-fatal if chat type does not support custom menu button
  }

  // Clear legacy Reply Keyboard from the previous bot version
  try {
    const clearMsg = await api.sendMessage({
      chat_id: chatId,
      text: "…",
      disable_notification: true,
      reply_markup: { remove_keyboard: true }
    })
    if (clearMsg?.message_id) {
      await api.deleteMessage({
        chat_id: chatId,
        message_id: clearMsg.message_id
      })
    }
  } catch {
    // Ignore cleanup errors
  }

  await api.sendMessage({
    chat_id: chatId,
    text: isHelp ? getHelpText(locale) : getWelcomeText(locale),
    parse_mode: "HTML",
    disable_web_page_preview: true,
    reply_markup: buildMainKeyboard(locale)
  })
}

export default handleMessage
