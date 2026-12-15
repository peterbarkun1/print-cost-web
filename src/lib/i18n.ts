import type { LanguageCode, OrderStatus } from "../types/calculator"

export interface AppStrings {
  appName: string
  appSubtitle: string
  tabCalc: string
  tabMaterials: string
  tabPrinters: string
  tabHistory: string
  typeFdm: string
  typeSla: string
  dropzoneTitle: string
  dropzoneSubtitle: string
  dropzoneParsed: string
  dropzoneError: string
  dropzoneClear: string
  stlInfillLabel: string
  stlEstimatedHint: string
  livePreviewTitle: string
  livePreviewShow: string
  livePreviewHide: string
  projectNameLabel: string
  projectNamePlaceholder: string
  clientNameLabel: string
  clientNamePlaceholder: string
  quantityLabel: string
  materialGroup: string
  selectMat: string
  customMat: string
  pricePerUnit: string
  weight: string
  addAnotherMaterial: string
  addedMaterialsLabel: string
  totalWeightLabel: string
  orderParamsTitle: string
  printTime: string
  hoursShort: string
  minutesShort: string
  gramsShort: string
  wattsShort: string
  perHourShort: string
  printerGroup: string
  selectPrinter: string
  customPrinter: string
  power: string
  printerPrice: string
  lifespan: string
  priceKwh: string
  extrasTitle: string
  chipAms: string
  chipLabor: string
  chipHardware: string
  chipWaste: string
  purgeLabel: string
  purgeCostLabel: string
  laborRateLabel: string
  laborMinutesLabel: string
  laborCostLabel: string
  hardwareLabel: string
  hardwareCostLabel: string
  wasteLabel: string
  wasteCostLabel: string
  markupTitle: string
  resultGroup: string
  materialCostLabel: string
  electricity: string
  depreciation: string
  costPrice: string
  profit: string
  sellPrice: string
  marginLabel: string
  perUnitLabel: string
  saveBtn: string
  resetBtn: string
  copiedToast: string
  savedToast: string
  shortReceiptBtn: string
  fullReceiptBtn: string
  shareCardPngBtn: string
  exportPdfBtn: string
  shareCardTitle: string
  receiptHeader: string
  receiptProject: string
  receiptClient: string
  receiptQuantity: string
  receiptToPay: string
  quoteGeneratedFooter: string
  emptyMaterials: string
  dialogNewMatTitle: string
  dialogEditMatTitle: string
  dialogMatName: string
  materialTypeLabel: string
  spoolWeightLabel: string
  remainingGramsLabel: string
  lowSpoolWarning: string
  colorLabel: string
  dialogAdd: string
  dialogSave: string
  dialogCancel: string
  emptyPrinters: string
  dialogNewPrinterTitle: string
  dialogEditPrinterTitle: string
  dialogPrinterName: string
  presetsLabel: string
  filterAll: string
  emptyHistory: string
  loadInCalcBtn: string
  deductSpoolBtn: string
  spoolDeductedBadge: string
  historyTotalQuotes: string
  historyPaidRevenue: string
  historyTotalProfit: string
  statuses: Record<OrderStatus, string>
  settingsTitle: string
  settingsBusinessSection: string
  settingsWorkshopSection: string
  settingsAppearanceSection: string
  settingsBackupSection: string
  workshopNameLabel: string
  workshopContactsLabel: string
  workshopLogoLabel: string
  workshopLogoClear: string
  showWatermarkLabel: string
  langLabel: string
  currencyLabel: string
  darkThemeLabel: string
  exportJsonBtn: string
  importJsonBtn: string
  importSuccessToast: string
  importErrorToast: string
}

const ruStrings: AppStrings = {
  appName: "3D Cost & Profit",
  appSubtitle: "Веб-калькулятор для 3D-мастерских",
  tabCalc: "Расчёт",
  tabMaterials: "Материалы",
  tabPrinters: "Принтеры",
  tabHistory: "Заказы",
  typeFdm: "FDM",
  typeSla: "SLA",
  dropzoneTitle: "Перетащите .stl, .3mf или .gcode сюда",
  dropzoneSubtitle: "Bambu Studio, OrcaSlicer, PrusaSlicer, Cura и сырые .STL — объём, вес, AMS-продувка, время и превью считаются локально в браузере",
  dropzoneParsed: "Файл распознан",
  dropzoneError: "Не удалось извлечь данные из файла. Проверьте формат .stl, .3mf или .gcode.",
  dropzoneClear: "Очистить файл",
  stlInfillLabel: "Заполнение STL",
  stlEstimatedHint: "Оценка по объёму",
  livePreviewTitle: "Живой превью карточки клиента",
  livePreviewShow: "Показать превью КП",
  livePreviewHide: "Скрыть превью КП",
  projectNameLabel: "Название заказа / детали",
  projectNamePlaceholder: "Например: Корпус датчика v2",
  clientNameLabel: "Клиент (необязательно)",
  clientNamePlaceholder: "Имя или @telegram",
  quantityLabel: "Тираж (шт.)",
  materialGroup: "Материал",
  selectMat: "Катушка / смола",
  customMat: "Своя цена",
  pricePerUnit: "Цена за кг/л",
  weight: "Вес детали (г)",
  addAnotherMaterial: "+ В мульти-сборку",
  addedMaterialsLabel: "Материалы в заказе",
  totalWeightLabel: "Общий вес",
  orderParamsTitle: "Параметры печати",
  printTime: "Время печати",
  hoursShort: "ч",
  minutesShort: "м",
  gramsShort: "г",
  wattsShort: "Вт",
  perHourShort: "/ч",
  printerGroup: "Принтер",
  selectPrinter: "Профиль принтера",
  customPrinter: "Свой профиль",
  power: "Мощность (Вт)",
  printerPrice: "Цена принтера",
  lifespan: "Ресурс (ч)",
  priceKwh: "Тариф кВт/ч",
  extrasTitle: "Дополнительно",
  chipAms: "AMS продувка",
  chipLabor: "Ручной труд",
  chipHardware: "Фурнитура",
  chipWaste: "Риск / брак",
  purgeLabel: "Продувка / башня AMS (г)",
  purgeCostLabel: "Продувка AMS",
  laborRateLabel: "Ставка в час",
  laborMinutesLabel: "Время работы (мин)",
  laborCostLabel: "Ручной труд",
  hardwareLabel: "Фурнитура и расходники",
  hardwareCostLabel: "Фурнитура",
  wasteLabel: "Риск / брак (%)",
  wasteCostLabel: "Риски и брак",
  markupTitle: "Наценка",
  resultGroup: "Детализация расчёта",
  materialCostLabel: "Материалы",
  electricity: "Электричество",
  depreciation: "Амортизация",
  costPrice: "Себестоимость",
  profit: "Чистая прибыль",
  sellPrice: "Цена клиенту",
  marginLabel: "Маржа",
  perUnitLabel: "за 1 шт.",
  saveBtn: "Сохранить заказ",
  resetBtn: "Сброс",
  copiedToast: "Скопировано в буфер обмена",
  savedToast: "Заказ сохранён в историю",
  shortReceiptBtn: "Текст клиенту",
  fullReceiptBtn: "Полный отчёт",
  shareCardPngBtn: "Карточка PNG",
  exportPdfBtn: "КП в PDF",
  shareCardTitle: "Коммерческое предложение",
  receiptHeader: "СМЕТА НА 3D-ПЕЧАТЬ",
  receiptProject: "Проект",
  receiptClient: "Клиент",
  receiptQuantity: "Тираж",
  receiptToPay: "К ОПЛАТЕ",
  quoteGeneratedFooter: "Рассчитано в 3D Cost & Profit",
  emptyMaterials: "Добавьте свои катушки и смолы, чтобы выбирать их в один клик и следить за остатком",
  dialogNewMatTitle: "Новый материал",
  dialogEditMatTitle: "Редактировать материал",
  dialogMatName: "Название / цвет",
  materialTypeLabel: "Тип (PLA, PETG, ABS, Resin...)",
  spoolWeightLabel: "Вес полной катушки (г)",
  remainingGramsLabel: "Остаток сейчас (г)",
  lowSpoolWarning: "Мало пластика",
  colorLabel: "Цвет катушки / смолы",
  dialogAdd: "Добавить",
  dialogSave: "Сохранить",
  dialogCancel: "Отмена",
  emptyPrinters: "Добавьте принтер из пресета или вручную для точной амортизации",
  dialogNewPrinterTitle: "Новый принтер",
  dialogEditPrinterTitle: "Редактировать принтер",
  dialogPrinterName: "Модель принтера",
  presetsLabel: "Популярные модели (быстрое заполнение)",
  filterAll: "Все",
  emptyHistory: "Здесь появятся ваши сохранённые расчёты и заказы клиентов",
  loadInCalcBtn: "В расчёт",
  deductSpoolBtn: "Списать с катушек",
  spoolDeductedBadge: "Списано",
  historyTotalQuotes: "Заказов",
  historyPaidRevenue: "Оплачено",
  historyTotalProfit: "Прибыль (оплач.)",
  statuses: {
    quote: "Расчёт",
    printing: "В печати",
    ready: "Готов",
    paid: "Оплачен"
  },
  settingsTitle: "Настройки",
  settingsBusinessSection: "Базовые ставки",
  settingsWorkshopSection: "Брендинг мастерской (для PNG и PDF)",
  settingsAppearanceSection: "Оформление и язык",
  settingsBackupSection: "Резервная копия (JSON)",
  workshopNameLabel: "Название мастерской",
  workshopContactsLabel: "Контакты (Telegram, телефон, сайт)",
  workshopLogoLabel: "Логотип (PNG / SVG / JPG)",
  workshopLogoClear: "Удалить лого",
  showWatermarkLabel: "Показывать подпись «Рассчитано в 3D Cost & Profit»",
  langLabel: "Язык",
  currencyLabel: "Валюта",
  darkThemeLabel: "Тёмная тема",
  exportJsonBtn: "Скачать бэкап (.json)",
  importJsonBtn: "Восстановить из .json",
  importSuccessToast: "Данные успешно восстановлены",
  importErrorToast: "Некорректный файл бэкапа"
}

const enStrings: AppStrings = {
  appName: "3D Cost & Profit",
  appSubtitle: "Web pricing studio for 3D print shops",
  tabCalc: "Calculator",
  tabMaterials: "Materials",
  tabPrinters: "Printers",
  tabHistory: "Orders",
  typeFdm: "FDM",
  typeSla: "SLA",
  dropzoneTitle: "Drop .stl, .3mf or .gcode file here",
  dropzoneSubtitle: "Bambu Studio, OrcaSlicer, PrusaSlicer, Cura & raw .STL — volume, weight, AMS purge, time & preview computed locally in your browser",
  dropzoneParsed: "File parsed",
  dropzoneError: "Could not extract print metadata. Please check the .stl, .3mf, or .gcode file.",
  dropzoneClear: "Clear file",
  stlInfillLabel: "STL Infill",
  stlEstimatedHint: "Volume estimate",
  livePreviewTitle: "Live Client Quote Card",
  livePreviewShow: "Show Quote Preview",
  livePreviewHide: "Hide Quote Preview",
  projectNameLabel: "Project / Part name",
  projectNamePlaceholder: "e.g. Sensor enclosure v2",
  clientNameLabel: "Client (optional)",
  clientNamePlaceholder: "Name or @handle",
  quantityLabel: "Quantity (pcs)",
  materialGroup: "Material",
  selectMat: "Spool / Resin",
  customMat: "Custom price",
  pricePerUnit: "Price per kg/L",
  weight: "Part weight (g)",
  addAnotherMaterial: "+ Add to multi-part",
  addedMaterialsLabel: "Materials in order",
  totalWeightLabel: "Total weight",
  orderParamsTitle: "Print Parameters",
  printTime: "Print time",
  hoursShort: "h",
  minutesShort: "m",
  gramsShort: "g",
  wattsShort: "W",
  perHourShort: "/h",
  printerGroup: "Printer",
  selectPrinter: "Printer profile",
  customPrinter: "Custom profile",
  power: "Power (W)",
  printerPrice: "Printer price",
  lifespan: "Lifespan (h)",
  priceKwh: "Energy rate (kWh)",
  extrasTitle: "Add-ons",
  chipAms: "AMS Purge",
  chipLabor: "Labor",
  chipHardware: "Hardware",
  chipWaste: "Risk / Scrap",
  purgeLabel: "AMS/MMU Purge Waste (g)",
  purgeCostLabel: "AMS Purge",
  laborRateLabel: "Hourly rate",
  laborMinutesLabel: "Labor time (min)",
  laborCostLabel: "Labor",
  hardwareLabel: "Hardware & inserts",
  hardwareCostLabel: "Hardware",
  wasteLabel: "Risk / Scrap (%)",
  wasteCostLabel: "Risk & Scrap",
  markupTitle: "Markup",
  resultGroup: "Cost Breakdown",
  materialCostLabel: "Materials",
  electricity: "Electricity",
  depreciation: "Depreciation",
  costPrice: "Total Cost",
  profit: "Net Profit",
  sellPrice: "Client Price",
  marginLabel: "Margin",
  perUnitLabel: "per unit",
  saveBtn: "Save Order",
  resetBtn: "Reset",
  copiedToast: "Copied to clipboard",
  savedToast: "Order saved to history",
  shortReceiptBtn: "Client Text",
  fullReceiptBtn: "Full Report",
  shareCardPngBtn: "Quote PNG",
  exportPdfBtn: "Invoice PDF",
  shareCardTitle: "3D Print Estimate",
  receiptHeader: "3D PRINT QUOTE",
  receiptProject: "Project",
  receiptClient: "Client",
  receiptQuantity: "Qty",
  receiptToPay: "TOTAL",
  quoteGeneratedFooter: "Calculated with 3D Cost & Profit",
  emptyMaterials: "Add your filaments and resins for one-click quoting and spool tracking",
  dialogNewMatTitle: "New Material",
  dialogEditMatTitle: "Edit Material",
  dialogMatName: "Name / Color",
  materialTypeLabel: "Type (PLA, PETG, ABS, Resin...)",
  spoolWeightLabel: "Full spool weight (g)",
  remainingGramsLabel: "Remaining now (g)",
  lowSpoolWarning: "Low spool",
  colorLabel: "Spool / Resin color",
  dialogAdd: "Add",
  dialogSave: "Save",
  dialogCancel: "Cancel",
  emptyPrinters: "Add a printer from presets or custom profile for accurate depreciation",
  dialogNewPrinterTitle: "New Printer",
  dialogEditPrinterTitle: "Edit Printer",
  dialogPrinterName: "Printer model",
  presetsLabel: "Popular printers (quick fill)",
  filterAll: "All",
  emptyHistory: "Your saved quotes and client orders will appear here",
  loadInCalcBtn: "Load",
  deductSpoolBtn: "Deduct filament",
  spoolDeductedBadge: "Deducted",
  historyTotalQuotes: "Orders",
  historyPaidRevenue: "Paid revenue",
  historyTotalProfit: "Paid profit",
  statuses: {
    quote: "Quote",
    printing: "Printing",
    ready: "Ready",
    paid: "Paid"
  },
  settingsTitle: "Settings",
  settingsBusinessSection: "Business Defaults",
  settingsWorkshopSection: "Workshop Branding (PNG & PDF)",
  settingsAppearanceSection: "Appearance & Language",
  settingsBackupSection: "Backup & Restore (JSON)",
  workshopNameLabel: "Workshop name",
  workshopContactsLabel: "Contacts (Telegram, phone, website)",
  workshopLogoLabel: "Logo (PNG / SVG / JPG)",
  workshopLogoClear: "Remove logo",
  showWatermarkLabel: "Show «Calculated with 3D Cost & Profit» footer",
  langLabel: "Language",
  currencyLabel: "Currency",
  darkThemeLabel: "Dark theme",
  exportJsonBtn: "Download backup (.json)",
  importJsonBtn: "Restore from .json",
  importSuccessToast: "Backup restored successfully",
  importErrorToast: "Invalid backup file"
}

const beStrings: AppStrings = {
  appName: "3D Cost & Profit",
  appSubtitle: "Вэб-калькулятар для 3D-майстэрняў",
  tabCalc: "Разлік",
  tabMaterials: "Матэрыялы",
  tabPrinters: "Прынтары",
  tabHistory: "Замовы",
  typeFdm: "FDM",
  typeSla: "SLA",
  dropzoneTitle: "Перацягніце .stl, .3mf або .gcode сюды",
  dropzoneSubtitle: "Bambu Studio, OrcaSlicer, PrusaSlicer, Cura і сырыя .STL — аб'ём, вага, AMS-прадуўка, час і прэв'ю лічацца ў браўзеры",
  dropzoneParsed: "Файл распазнаны",
  dropzoneError: "Не ўдалося выцягнуць даныя з файла. Праверце фармат .stl, .3mf або .gcode.",
  dropzoneClear: "Ачысціць файл",
  stlInfillLabel: "Запаўненне STL",
  stlEstimatedHint: "Ацэнка па аб'ёме",
  livePreviewTitle: "Жывое прэв'ю карткі кліента",
  livePreviewShow: "Паказаць прэв'ю КП",
  livePreviewHide: "Схаваць прэв'ю КП",
  projectNameLabel: "Назва замовы / дэталі",
  projectNamePlaceholder: "Напрыклад: Корпус датчыка v2",
  clientNameLabel: "Кліент (неабавязкова)",
  clientNamePlaceholder: "Імя або @telegram",
  quantityLabel: "Тыраж (шт.)",
  materialGroup: "Матэрыял",
  selectMat: "Катушка / смала",
  customMat: "Свая цана",
  pricePerUnit: "Цана за кг/л",
  weight: "Вага дэталі (г)",
  addAnotherMaterial: "+ У мульты-зборку",
  addedMaterialsLabel: "Матэрыялы ў замове",
  totalWeightLabel: "Агульная вага",
  orderParamsTitle: "Параметры друку",
  printTime: "Час друку",
  hoursShort: "г",
  minutesShort: "хв",
  gramsShort: "г",
  wattsShort: "Вт",
  perHourShort: "/г",
  printerGroup: "Прынтар",
  selectPrinter: "Профіль прынтара",
  customPrinter: "Свой профіль",
  power: "Магутнасць (Вт)",
  printerPrice: "Цана прынтара",
  lifespan: "Рэсурс (г)",
  priceKwh: "Тарыф кВт/г",
  extrasTitle: "Дадаткова",
  chipAms: "AMS прадуўка",
  chipLabor: "Ручная праца",
  chipHardware: "Фурнітура",
  chipWaste: "Рызыка / брак",
  purgeLabel: "Прадуўка / вежа AMS (г)",
  purgeCostLabel: "Прадуўка AMS",
  laborRateLabel: "Стаўка за гадзіну",
  laborMinutesLabel: "Час працы (хв)",
  laborCostLabel: "Ручная праца",
  hardwareLabel: "Фурнітура і расходнікі",
  hardwareCostLabel: "Фурнітура",
  wasteLabel: "Рызыка / брак (%)",
  wasteCostLabel: "Рызыкі і брак",
  markupTitle: "Нацэнка",
  resultGroup: "Дэталізацыя разліку",
  materialCostLabel: "Матэрыялы",
  electricity: "Электрычнасць",
  depreciation: "Амартызацыя",
  costPrice: "Сабекошт",
  profit: "Чысты прыбытак",
  sellPrice: "Цана кліенту",
  marginLabel: "Маржа",
  perUnitLabel: "за 1 шт.",
  saveBtn: "Захаваць замову",
  resetBtn: "Скід",
  copiedToast: "Скапіявана ў буфер абмену",
  savedToast: "Замова захавана ў гісторыю",
  shortReceiptBtn: "Тэкст кліенту",
  fullReceiptBtn: "Поўная справаздача",
  shareCardPngBtn: "Картка PNG",
  exportPdfBtn: "КП у PDF",
  shareCardTitle: "Камерцыйная прапанова",
  receiptHeader: "КАШТАРЫС НА 3D-ДРУК",
  receiptProject: "Праект",
  receiptClient: "Кліент",
  receiptQuantity: "Тыраж",
  receiptToPay: "ДА АПЛАТЫ",
  quoteGeneratedFooter: "Разлічана ў 3D Cost & Profit",
  emptyMaterials: "Дадайце свае катушкі і смолы, каб выбіраць іх адным клікам і сачыць за рэшткамі",
  dialogNewMatTitle: "Новы матэрыял",
  dialogEditMatTitle: "Рэдагаваць матэрыял",
  dialogMatName: "Назва / колер",
  materialTypeLabel: "Тып (PLA, PETG, ABS, Resin...)",
  spoolWeightLabel: "Вага поўнай катушкі (г)",
  remainingGramsLabel: "Рэшта зараз (г)",
  lowSpoolWarning: "Мала пластыку",
  colorLabel: "Колер катушкі / смалы",
  dialogAdd: "Дадаць",
  dialogSave: "Захаваць",
  dialogCancel: "Адмена",
  emptyPrinters: "Дадайце прынтар з прэсета або ўручную для дакладнай амартызацыі",
  dialogNewPrinterTitle: "Новы прынтар",
  dialogEditPrinterTitle: "Рэдагаваць прынтар",
  dialogPrinterName: "Мадэль прынтара",
  presetsLabel: "Папулярныя мадэлі (хуткае запаўненне)",
  filterAll: "Усе",
  emptyHistory: "Тут з'явяцца вашы захаваныя разлікі і замовы кліентаў",
  loadInCalcBtn: "У разлік",
  deductSpoolBtn: "Спісаць з катушак",
  spoolDeductedBadge: "Спісана",
  historyTotalQuotes: "Замоваў",
  historyPaidRevenue: "Аплачана",
  historyTotalProfit: "Прыбытак (аплач.)",
  statuses: {
    quote: "Разлік",
    printing: "У друку",
    ready: "Гатова",
    paid: "Аплачана"
  },
  settingsTitle: "Налады",
  settingsBusinessSection: "Базавыя стаўкі",
  settingsWorkshopSection: "Брэндынг майстэрні (для PNG і PDF)",
  settingsAppearanceSection: "Афармленне і мова",
  settingsBackupSection: "Рэзервовая копія (JSON)",
  workshopNameLabel: "Назва майстэрні",
  workshopContactsLabel: "Кантакты (Telegram, тэлефон, сайт)",
  workshopLogoLabel: "Лагатып (PNG / SVG / JPG)",
  workshopLogoClear: "Выдаліць лагатып",
  showWatermarkLabel: "Паказваць подпіс «Разлічана ў 3D Cost & Profit»",
  langLabel: "Мова",
  currencyLabel: "Валюта",
  darkThemeLabel: "Цёмная тэма",
  exportJsonBtn: "Спампаваць бэкап (.json)",
  importJsonBtn: "Аднавіць з .json",
  importSuccessToast: "Даныя паспяхова адноўлены",
  importErrorToast: "Некарэктны файл бэкапа"
}

export const getStrings = (lang: LanguageCode): AppStrings => {
  if (lang === "en") return enStrings
  if (lang === "be") return beStrings
  return ruStrings
}
