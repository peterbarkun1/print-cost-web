import type { LanguageCode } from "@/types/calculator"

export interface UiExtrasStrings {
  tryDemoStl: string
  orderDetailsToggle: string
  orderDetailsSummaryEmpty: string
  extrasActiveCount: string
  shareQuoteLinkBtn: string
  shareQuoteLinkCopied: string
  quotePageTitle: string
  quotePageSubtitle: string
  quotePagePrintBtn: string
  quotePageContactBtn: string
  quotePageMaterialsTitle: string
  quotePageInvalidTitle: string
  quotePageInvalidDesc: string
  quotePageOpenCalcBtn: string
  quotePagePoweredBy: string
  quotePageCreateOwn: string
  quotePageUrgentBadge: string
  repeatOrderBtn: string
  orderRepeatedToast: string
}

const EXTRAS_BY_LANG: Record<LanguageCode, UiExtrasStrings> = {
  ru: {
    tryDemoStl: "Попробовать демо .STL",
    orderDetailsToggle: "Детали заказа",
    orderDetailsSummaryEmpty: "Название, клиент, тираж",
    extrasActiveCount: "активно",
    shareQuoteLinkBtn: "Ссылка клиенту",
    shareQuoteLinkCopied: "Ссылка для клиента скопирована!",
    quotePageTitle: "Расчёт стоимости 3D-печати",
    quotePageSubtitle: "Коммерческое предложение",
    quotePagePrintBtn: "Печать / PDF",
    quotePageContactBtn: "Связаться с мастерской",
    quotePageMaterialsTitle: "Материалы",
    quotePageInvalidTitle: "Ссылка на расчёт повреждена",
    quotePageInvalidDesc: "Проверьте, что ссылка скопирована полностью, или запросите новую у мастера.",
    quotePageOpenCalcBtn: "Открыть калькулятор",
    quotePagePoweredBy: "Рассчитано в 3D Cost & Profit",
    quotePageCreateOwn: "Создать свой расчёт →",
    quotePageUrgentBadge: "Срочный заказ",
    repeatOrderBtn: "Повторить",
    orderRepeatedToast: "Все параметры заказа перенесены в расчёт"
  },
  be: {
    tryDemoStl: "Паспрабаваць дэма .STL",
    orderDetailsToggle: "Дэталі замовы",
    orderDetailsSummaryEmpty: "Назва, кліент, тыраж",
    extrasActiveCount: "актыўна",
    shareQuoteLinkBtn: "Спасылка кліенту",
    shareQuoteLinkCopied: "Спасылка для кліента скапіравана!",
    quotePageTitle: "Разлік кошту 3D-друку",
    quotePageSubtitle: "Камерцыйная прапанова",
    quotePagePrintBtn: "Друк / PDF",
    quotePageContactBtn: "Звязацца з майстэрняй",
    quotePageMaterialsTitle: "Матэрыялы",
    quotePageInvalidTitle: "Спасылка на разлік пашкоджана",
    quotePageInvalidDesc: "Праверце, ці цалкам скапіравана спасылка, або запытайце новую ў майстра.",
    quotePageOpenCalcBtn: "Адкрыць калькулятар",
    quotePagePoweredBy: "Разлічана ў 3D Cost & Profit",
    quotePageCreateOwn: "Стварыць свой разлік →",
    quotePageUrgentBadge: "Тэрміновая замова",
    repeatOrderBtn: "Паўтарыць",
    orderRepeatedToast: "Усе параметры замовы перанесены ў разлік"
  },
  en: {
    tryDemoStl: "Try Demo .STL",
    orderDetailsToggle: "Order Details",
    orderDetailsSummaryEmpty: "Project, client, quantity",
    extrasActiveCount: "active",
    shareQuoteLinkBtn: "Client Link",
    shareQuoteLinkCopied: "Client quote link copied!",
    quotePageTitle: "3D Print Price Quote",
    quotePageSubtitle: "Client Estimate",
    quotePagePrintBtn: "Print / PDF",
    quotePageContactBtn: "Contact Workshop",
    quotePageMaterialsTitle: "Materials",
    quotePageInvalidTitle: "Invalid quote link",
    quotePageInvalidDesc: "Make sure the full link was copied, or ask the workshop for a fresh quote.",
    quotePageOpenCalcBtn: "Open Calculator",
    quotePagePoweredBy: "Calculated with 3D Cost & Profit",
    quotePageCreateOwn: "Create your own quote →",
    quotePageUrgentBadge: "Rush Order",
    repeatOrderBtn: "Repeat",
    orderRepeatedToast: "All order parameters loaded into calculator"
  },
  pl: {
    tryDemoStl: "Wypróbuj demo .STL",
    orderDetailsToggle: "Szczegóły zamówienia",
    orderDetailsSummaryEmpty: "Projekt, klient, nakład",
    extrasActiveCount: "aktywne",
    shareQuoteLinkBtn: "Link dla klienta",
    shareQuoteLinkCopied: "Link wyceny skopiowany!",
    quotePageTitle: "Wycena druku 3D",
    quotePageSubtitle: "Oferta dla klienta",
    quotePagePrintBtn: "Drukuj / PDF",
    quotePageContactBtn: "Kontakt z pracownią",
    quotePageMaterialsTitle: "Materiały",
    quotePageInvalidTitle: "Nieprawidłowy link do wyceny",
    quotePageInvalidDesc: "Sprawdź, czy skopiowano cały link, lub poproś pracownię o nowy.",
    quotePageOpenCalcBtn: "Otwórz kalkulator",
    quotePagePoweredBy: "Obliczono w 3D Cost & Profit",
    quotePageCreateOwn: "Stwórz własną wycenę →",
    quotePageUrgentBadge: "Pilne zamówienie",
    repeatOrderBtn: "Powtórz",
    orderRepeatedToast: "Wszystkie parametry zamówienia załadowane"
  },
  de: {
    tryDemoStl: "Demo .STL testen",
    orderDetailsToggle: "Auftragsdetails",
    orderDetailsSummaryEmpty: "Projekt, Kunde, Stückzahl",
    extrasActiveCount: "aktiv",
    shareQuoteLinkBtn: "Kunden-Link",
    shareQuoteLinkCopied: "Angebots-Link kopiert!",
    quotePageTitle: "3D-Druck-Angebot",
    quotePageSubtitle: "Kundenkalkulation",
    quotePagePrintBtn: "Drucken / PDF",
    quotePageContactBtn: "Werkstatt kontaktieren",
    quotePageMaterialsTitle: "Materialien",
    quotePageInvalidTitle: "Ungültiger Angebots-Link",
    quotePageInvalidDesc: "Bitte prüfe den vollständigen Link oder frage die Werkstatt nach einem neuen.",
    quotePageOpenCalcBtn: "Rechner öffnen",
    quotePagePoweredBy: "Berechnet mit 3D Cost & Profit",
    quotePageCreateOwn: "Eigenes Angebot erstellen →",
    quotePageUrgentBadge: "Eilauftrag",
    repeatOrderBtn: "Wiederholen",
    orderRepeatedToast: "Alle Auftragsparameter in den Rechner geladen"
  },
  es: {
    tryDemoStl: "Probar demo .STL",
    orderDetailsToggle: "Detalles del pedido",
    orderDetailsSummaryEmpty: "Proyecto, cliente, cantidad",
    extrasActiveCount: "activos",
    shareQuoteLinkBtn: "Enlace cliente",
    shareQuoteLinkCopied: "¡Enlace del presupuesto copiado!",
    quotePageTitle: "Presupuesto de impresión 3D",
    quotePageSubtitle: "Cotización para cliente",
    quotePagePrintBtn: "Imprimir / PDF",
    quotePageContactBtn: "Contactar taller",
    quotePageMaterialsTitle: "Materiales",
    quotePageInvalidTitle: "Enlace no válido",
    quotePageInvalidDesc: "Comprueba que el enlace esté completo o solicita uno nuevo al taller.",
    quotePageOpenCalcBtn: "Abrir calculadora",
    quotePagePoweredBy: "Calculado con 3D Cost & Profit",
    quotePageCreateOwn: "Crear tu presupuesto →",
    quotePageUrgentBadge: "Pedido urgente",
    repeatOrderBtn: "Repetir",
    orderRepeatedToast: "Todos los parámetros del pedido cargados"
  },
  zh: {
    tryDemoStl: "体验示例 .STL",
    orderDetailsToggle: "订单详情",
    orderDetailsSummaryEmpty: "项目名称、客户、数量",
    extrasActiveCount: "已启用",
    shareQuoteLinkBtn: "客户链接",
    shareQuoteLinkCopied: "客户报价链接已复制！",
    quotePageTitle: "3D 打印报价单",
    quotePageSubtitle: "客户专属报价",
    quotePagePrintBtn: "打印 / PDF",
    quotePageContactBtn: "联系工作室",
    quotePageMaterialsTitle: "耗材明细",
    quotePageInvalidTitle: "报价链接无效",
    quotePageInvalidDesc: "请确认链接完整无误，或联系打印工作室重新获取。",
    quotePageOpenCalcBtn: "打开计算器",
    quotePagePoweredBy: "由 3D Cost & Profit 生成",
    quotePageCreateOwn: "创建我的报价 →",
    quotePageUrgentBadge: "加急订单",
    repeatOrderBtn: "重复计算",
    orderRepeatedToast: "已将订单全部参数载入计算器"
  },
  fr: {
    tryDemoStl: "Essayer la démo .STL",
    orderDetailsToggle: "Détails de la commande",
    orderDetailsSummaryEmpty: "Projet, client, quantité",
    extrasActiveCount: "actifs",
    shareQuoteLinkBtn: "Lien client",
    shareQuoteLinkCopied: "Lien du devis copié !",
    quotePageTitle: "Devis d'impression 3D",
    quotePageSubtitle: "Estimation client",
    quotePagePrintBtn: "Imprimer / PDF",
    quotePageContactBtn: "Contacter l'atelier",
    quotePageMaterialsTitle: "Matériaux",
    quotePageInvalidTitle: "Lien de devis invalide",
    quotePageInvalidDesc: "Vérifiez que le lien a été copié en entier ou demandez un nouveau devis à l'atelier.",
    quotePageOpenCalcBtn: "Ouvrir le calculateur",
    quotePagePoweredBy: "Calculé avec 3D Cost & Profit",
    quotePageCreateOwn: "Créer votre propre devis →",
    quotePageUrgentBadge: "Commande urgente",
    repeatOrderBtn: "Répéter",
    orderRepeatedToast: "Tous les paramètres de la commande ont été chargés"
  },
  pt: {
    tryDemoStl: "Testar demo .STL",
    orderDetailsToggle: "Detalhes do pedido",
    orderDetailsSummaryEmpty: "Projeto, cliente, quantidade",
    extrasActiveCount: "ativos",
    shareQuoteLinkBtn: "Link do cliente",
    shareQuoteLinkCopied: "Link do orçamento copiado!",
    quotePageTitle: "Orçamento de impressão 3D",
    quotePageSubtitle: "Proposta para o cliente",
    quotePagePrintBtn: "Imprimir / PDF",
    quotePageContactBtn: "Falar com o estúdio",
    quotePageMaterialsTitle: "Materiais",
    quotePageInvalidTitle: "Link de orçamento inválido",
    quotePageInvalidDesc: "Verifique se o link foi copiado por completo ou peça um novo orçamento.",
    quotePageOpenCalcBtn: "Abrir calculadora",
    quotePagePoweredBy: "Calculado com 3D Cost & Profit",
    quotePageCreateOwn: "Criar seu próprio orçamento →",
    quotePageUrgentBadge: "Pedido urgente",
    repeatOrderBtn: "Repetir",
    orderRepeatedToast: "Todos os parâmetros do pedido foram carregados"
  },
  it: {
    tryDemoStl: "Prova demo .STL",
    orderDetailsToggle: "Dettagli ordine",
    orderDetailsSummaryEmpty: "Progetto, cliente, quantità",
    extrasActiveCount: "attivi",
    shareQuoteLinkBtn: "Link cliente",
    shareQuoteLinkCopied: "Link del preventivo copiato!",
    quotePageTitle: "Preventivo stampa 3D",
    quotePageSubtitle: "Offerta per il cliente",
    quotePagePrintBtn: "Stampa / PDF",
    quotePageContactBtn: "Contatta il laboratorio",
    quotePageMaterialsTitle: "Materiali",
    quotePageInvalidTitle: "Link preventivo non valido",
    quotePageInvalidDesc: "Verifica che il link sia stato copiato per intero oppure richiedine uno nuovo.",
    quotePageOpenCalcBtn: "Apri calcolatore",
    quotePagePoweredBy: "Calcolato con 3D Cost & Profit",
    quotePageCreateOwn: "Crea il tuo preventivo →",
    quotePageUrgentBadge: "Ordine urgente",
    repeatOrderBtn: "Ripeti",
    orderRepeatedToast: "Tutti i parametri dell'ordine sono stati caricati"
  }
}

export const getUiExtrasStrings = (lang: LanguageCode): UiExtrasStrings => {
  return EXTRAS_BY_LANG[lang] ?? EXTRAS_BY_LANG.en
}
