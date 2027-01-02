"use client"

import { useEffect, useState } from "react"
import { History, Sparkles, X } from "lucide-react"
import type { LanguageCode } from "@/types/calculator"

interface ChangelogSectionProps {
  language: LanguageCode
}

interface ReleaseEntry {
  version: string
  date: string
  isNew?: boolean
  items: string[]
}

interface ChangelogContent {
  title: string
  subtitle: string
  allVersionsBtn: string
  modalTitle: string
  entries: ReleaseEntry[]
}

const RELEASES_BY_LANG: Record<LanguageCode, ChangelogContent> = {
  ru: {
    title: "Что нового",
    subtitle: "Последнее обновление",
    allVersionsBtn: "Вся история версий",
    modalTitle: "История обновлений",
    entries: [
      {
        version: "v2.0",
        date: "2 янв",
        isNew: true,
        items: [
          "Новый дизайн Spatial Atmospheric Glass: стеклянные карточки, мягкие студийные свечения и обновлённая светлая тема",
          "Загрузка больших .STL / .3MF / .GCODE файлов до 150 МБ с мгновенным кусочным парсингом .GCODE",
          "Поиск, фильтры по типу пластика, показ остатка и кнопка «Дублировать» для удобной работы с 50+ катушками"
        ]
      },
      {
        version: "v1.10",
        date: "25 дек",
        items: [
          "Поддержка всех .3MF (включая неслайсенные проекты с MakerWorld и Bambu Studio) с 3D-просмотром и выбором заполнения",
          "Кнопка «Повторить» в заказах — точный перенос всех параметров расчёта, принтера, наценки и исторической цены материала",
          "Чистый старт калькулятора с нуля и автосохранение черновика при обновлении страницы"
        ]
      },
      {
        version: "v1.9",
        date: "24 дек",
        items: [
          "Публичная ссылка на расчёт для клиента («Ссылка клиенту») — красивая карточка КП без раскрытия себестоимости и прибыли",
          "Разгруженный интерфейс калькулятора: компактные сворачиваемые блоки и обновлённая панель экспорта",
          "Кнопка «Попробовать демо .STL» в 1 клик с живым 3D-просмотром в цвете катушки"
        ]
      },
      {
        version: "v1.6",
        date: "22 дек",
        items: [
          "Запущен Telegram Mini App и бот @my_3d_print_calc_bot — открывайте калькулятор прямо внутри Telegram",
          "Автоматическая синхронизация темы и полноэкранный режим внутри Telegram WebApp"
        ]
      },
      {
        version: "v1.5",
        date: "19 дек",
        items: [
          "3 режима расчёта цены: «Наценка %», «Цена вручную» и «Целевая прибыль»",
          "Скидка клиенту (% или фиксированная сумма) с отображением в PNG, PDF и текстовом КП",
          "Быстрые пресеты налога (0% / 6% / 10% / 20%) в один клик"
        ]
      },
      {
        version: "v1.4",
        date: "19 дек",
        items: [
          "Автоопределение валюты (₽ / Br / € / $ / zł) и стартовых цен по региону",
          "Налог (%), комиссия площадки/эквайринга, срочность (×1.25–×2), минимальный заказ и округление цены",
          "Точная оценка времени .STL для SLA по высоте модели (Z)"
        ]
      },
      {
        version: "v1.3",
        date: "18 дек",
        items: [
          "Интерактивный 3D-просмотрщик .STL в браузере с синхронизацией цвета катушки и авто-скриншотом в КП",
          "Одометр цены, интерактивная полоска себестоимости и плавные анимации"
        ]
      },
      {
        version: "v1.2",
        date: "17 дек",
        items: [
          "7 языков (включая беларускую мову и китайский) и 8 валют",
          "Тираж + параллельная печать на нескольких принтерах, бренды филаментов и Undo при удалении"
        ]
      },
      {
        version: "v1.1",
        date: "16 дек",
        items: [
          "Облачная синхронизация (ПК ↔ Android ↔ iOS PWA) через Email и Google",
          "Экспорт PNG-карточки в буфер обмена в 1 клик и КП в A4 PDF"
        ]
      }
    ]
  },
  be: {
    title: "Што новага",
    subtitle: "Апошняе абнаўленне",
    allVersionsBtn: "Уся гісторыя версій",
    modalTitle: "Гісторыя абнаўленняў",
    entries: [
      {
        version: "v2.0",
        date: "2 студз",
        isNew: true,
        items: [
          "Новы дызайн Spatial Atmospheric Glass: шкляныя карткі, мяккае студыйнае свячэнне і абноўленая светлая тэма",
          "Загрузка вялікіх файлаў .STL / .3MF / .GCODE да 150 МБ з імгненным парсінгам .GCODE",
          "Пошук, фільтры па тыпе пластыку, рэшта ў грамах і кнопка «Дубляваць» для 50+ шпуль"
        ]
      },
      {
        version: "v1.10",
        date: "25 снеж",
        items: [
          "Падтрымка ўсіх .3MF (уключаючы неслайсаныя праекты з MakerWorld і Bambu Studio) з 3D-праглядам і выбарам запаўнення",
          "Кнопка «Паўтарыць» у замовах — дакладны перанос усіх параметраў разліку, прынтара, нацэнкі і цаны матэрыялу",
          "Чысты старт калькулятара з нуля і аўтазахаванне чарнавіка пры абнаўленні старонкі"
        ]
      },
      {
        version: "v1.9",
        date: "24 снеж",
        items: [
          "Публічная спасылка на разлік для кліента («Спасылка кліенту») — картка КП без сабекошту і прыбытку",
          "Абноўлены лёгкі інтэрфейс калькулятара: кампактныя блокі і зручная панэль экспарту",
          "Кнопка «Паспрабаваць дэма .STL» у 1 клік з 3D-праглядам у колеры шпулі"
        ]
      },
      {
        version: "v1.6",
        date: "22 снеж",
        items: [
          "Запушчаны Telegram Mini App і бот @my_3d_print_calc_bot — адкрывайце калькулятар прама ў Telegram",
          "Аўтаматычная сінхранізацыя тэмы і поўнаэкранны рэжым у Telegram WebApp"
        ]
      },
      {
        version: "v1.5",
        date: "19 снеж",
        items: [
          "3 рэжымы разліку цаны: «Нацэнка %», «Цана ўручную» і «Мэтавы прыбытак»",
          "Зніжка кліенту (% або фіксаваная сума) з адлюстраваннем у PNG, PDF і тэкставым КП",
          "Хуткія прэсеты падатку (0% / 6% / 10% / 20%) у адзін клік"
        ]
      },
      {
        version: "v1.4",
        date: "19 снеж",
        items: [
          "Аўтавызначэнне валюты (Br / ₽ / € / $ / zł) і стартавых цэн па рэгіёне",
          "Падатак (%), камісія пляцоўкі, тэрміновасць (×1.25–×2), мінімальная замова і акругленне цаны",
          "Дакладная ацэнка часу .STL для SLA па вышыні мадэлі (Z)"
        ]
      },
      {
        version: "v1.3",
        date: "18 снеж",
        items: [
          "Інтэрактыўны 3D-прагляднік .STL у браўзеры з колерам шпулі і аўта-скрыншотам у КП",
          "Адометр цаны, інтэрактыўная паласа сабекошту і плаўныя анімацыі"
        ]
      },
      {
        version: "v1.2",
        date: "17 снеж",
        items: [
          "7 моў (уключаючы беларускую і кітайскую) і 8 валют",
          "Тыраж + паралельны друк на некалькіх прынтарах, брэнды філаментаў і Undo пры выдаленні"
        ]
      },
      {
        version: "v1.1",
        date: "16 снеж",
        items: [
          "Воблачная сінхранізацыя (ПК ↔ Android ↔ iOS PWA) праз Email і Google",
          "Экспарт PNG-карткі ў буфер абмену ў 1 клік і КП у A4 PDF"
        ]
      }
    ]
  },
  en: {
    title: "What’s New",
    subtitle: "Latest update",
    allVersionsBtn: "Full version history",
    modalTitle: "Release History",
    entries: [
      {
        version: "v2.0",
        date: "Jan 2",
        isNew: true,
        items: [
          "Spatial Atmospheric Glass redesign: frosted glass cards, soft studio ambient glows & refined light mode",
          "Large .STL / .3MF / .GCODE file support up to 150 MB with instant head+tail .GCODE parsing",
          "Search, material-type filter chips, remaining grams & 1-click Duplicate button for 50+ spool libraries"
        ]
      },
      {
        version: "v1.10",
        date: "Dec 25",
        items: [
          "Full .3MF support (including unsliced MakerWorld & Bambu Studio projects) with live 3D viewer & infill selector",
          "Repeat Order button — restores every calculation setting, printer, markup & historical filament price",
          "Clean empty start on first visit with automatic draft saving across page reloads"
        ]
      },
      {
        version: "v1.9",
        date: "Dec 24",
        items: [
          "Shareable Client Quote Link — send a clean interactive price quote without exposing your cost or profit",
          "Streamlined calculator UI with collapsible order/extra panels and a compact export bar",
          "1-click Try Demo .STL button with live 3D viewer in spool color"
        ]
      },
      {
        version: "v1.6",
        date: "Dec 22",
        items: [
          "Launched Telegram Mini App & bot @my_3d_print_calc_bot — run the calculator directly inside Telegram",
          "Automatic theme sync and full-height expansion in Telegram WebApp"
        ]
      },
      {
        version: "v1.5",
        date: "Dec 19",
        items: [
          "3 pricing modes: Markup %, Manual Client Price & Target Net Profit",
          "Client discount (% or fixed amount) included in PNG, PDF & text quotes",
          "1-click quick tax rate presets (0% / 6% / 10% / 20%)"
        ]
      },
      {
        version: "v1.4",
        date: "Dec 19",
        items: [
          "Auto-detected regional currency (€ / $ / ₽ / Br / zł) with realistic starter prices",
          "Tax & marketplace fee gross-up, urgency multiplier (×1.25–×2), minimum order & price rounding",
          "Z-height based print time estimation for SLA resin .STL files"
        ]
      },
      {
        version: "v1.3",
        date: "Dec 18",
        items: [
          "Interactive WebGL 3D .STL viewer synced with spool color + automatic PNG/PDF quote snapshot",
          "Rolling odometer price digits, interactive cost breakdown bar & spring micro-interactions"
        ]
      },
      {
        version: "v1.2",
        date: "Dec 17",
        items: [
          "7 interface languages & 8 currencies",
          "Batch quantity, parallel printers wall-clock time, filament brands & 5s Undo delete toast"
        ]
      },
      {
        version: "v1.1",
        date: "Dec 16",
        items: [
          "Cross-platform Cloud Sync (Web ↔ Android ↔ iOS PWA) via Email & Google",
          "1-click clipboard PNG quote cards & A4 PDF export"
        ]
      }
    ]
  },
  pl: {
    title: "Co nowego",
    subtitle: "Ostatnia aktualizacja",
    allVersionsBtn: "Pełna historia wersji",
    modalTitle: "Historia zmian",
    entries: [
      {
        version: "v2.0",
        date: "2 sty",
        isNew: true,
        items: [
          "Nowy design Spatial Atmospheric Glass: szklane karty, subtelne poświaty i odświeżony jasny motyw",
          "Obsługa dużych plików .STL / .3MF / .GCODE do 150 MB z błyskawicznym parsowaniem .GCODE",
          "Wyszukiwarka, filtry typu filamentu, stan szpuli i przycisk «Duplikuj» dla 50+ szpul"
        ]
      },
      {
        version: "v1.10",
        date: "25 gru",
        items: [
          "Obsługa wszystkich plików .3MF (także niepociętych projektów z MakerWorld i Bambu Studio) z podglądem 3D i wypełnieniem",
          "Przycisk «Powtórz» w zamówieniach — pełne odtworzenie parametrów, drukarki, marży i historycznej ceny materiału",
          "Czysty start kalkulatora od zera i automatyczne zapisywanie wersji roboczej po odświeżeniu"
        ]
      },
      {
        version: "v1.9",
        date: "24 gru",
        items: [
          "Publiczny link wyceny dla klienta — przejrzysta karta oferty bez ujawniania kosztów i marży",
          "Uproszczony interfejs kalkulatora: zwijane sekcje i kompaktowy pasek eksportu",
          "Przycisk «Wypróbuj demo .STL» jednym kliknięciem z podglądem 3D w kolorze szpuli"
        ]
      },
      {
        version: "v1.6",
        date: "22 gru",
        items: [
          "Uruchomiono Telegram Mini App i bota @my_3d_print_calc_bot — otwieraj kalkulator bezpośrednio w Telegramie",
          "Automatyczna synchronizacja motywu i tryb pełnoekranowy w Telegram WebApp"
        ]
      },
      {
        version: "v1.5",
        date: "19 gru",
        items: [
          "3 tryby wyceny: Marża %, Cena ręczna i Docelowy zysk netto",
          "Rabat dla klienta (% lub kwota) widoczny w PNG, PDF i tekście oferty",
          "Szybkie stawki podatku (0% / 6% / 10% / 20%) jednym kliknięciem"
        ]
      },
      {
        version: "v1.4",
        date: "19 gru",
        items: [
          "Automatyczne wykrywanie waluty i cen startowych dla regionu",
          "Podatki i prowizje platform, pilność (×1.25–×2), minimalne zamówienie i zaokrąglanie ceny",
          "Szacowanie czasu druku SLA dla plików .STL na podstawie wysokości Z"
        ]
      },
      {
        version: "v1.3",
        date: "18 gru",
        items: [
          "Interaktywny podgląd 3D .STL w przeglądarce z kolorem szpuli i automatycznym zrzutem do oferty",
          "Animowane cyfry ceny, interaktywny pasek kosztów i płynne mikro-animacje"
        ]
      },
      {
        version: "v1.2",
        date: "17 gru",
        items: [
          "7 języków interfejsu i 8 walut",
          "Nakład, równoległy druk na wielu drukarkach, marki filamentów i cofanie usuwania (Undo)"
        ]
      },
      {
        version: "v1.1",
        date: "16 gru",
        items: [
          "Synchronizacja w chmurze (Web ↔ Android ↔ iOS PWA) przez Email i Google",
          "Kopiowanie karty PNG jednym kliknięciem i eksport oferty A4 PDF"
        ]
      }
    ]
  },
  de: {
    title: "Neuigkeiten",
    subtitle: "Letztes Update",
    allVersionsBtn: "Vollständiger Verlauf",
    modalTitle: "Versionsverlauf",
    entries: [
      {
        version: "v2.0",
        date: "2. Jan",
        isNew: true,
        items: [
          "Neues Spatial Atmospheric Glass Design: Milchglas-Karten, dezente Studio-Glows & verfeinerter Hellmodus",
          "Große .STL- / .3MF- / .GCODE-Dateien bis 150 MB mit blitzschnellem .GCODE-Parsing",
          "Suche, Materialtyp-Filter, Restgewicht-Anzeige & 1-Klick-Duplizieren für 50+ Spulen"
        ]
      },
      {
        version: "v1.10",
        date: "25. Dez",
        items: [
          "Unterstützung für alle .3MF-Dateien (auch ungeslicte MakerWorld- & Bambu-Studio-Projekte) inkl. 3D-Vorschau & Infill",
          "«Wiederholen»-Button in Aufträgen — stellt alle Parameter, Drucker, Aufschlag & damaligen Materialpreis exakt wieder her",
          "Sauberer Start bei Null mit automatischer Entwurfsspeicherung beim Neuladen"
        ]
      },
      {
        version: "v1.9",
        date: "24. Dez",
        items: [
          "Öffentlicher Kunden-Link — professionelles Angebot teilen, ohne Selbstkosten oder Gewinn preiszugeben",
          "Aufgeräumtes Kalkulator-UI mit einklappbaren Bereichen und kompakter Export-Leiste",
          "1-Klick-Button «Demo .STL testen» mit Live-3D-Vorschau in Spulenfarbe"
        ]
      },
      {
        version: "v1.6",
        date: "22. Dez",
        items: [
          "Telegram Mini App & Bot @my_3d_print_calc_bot gestartet — Rechner direkt in Telegram nutzen",
          "Automatische Theme-Synchronisierung und Vollbildmodus in Telegram WebApp"
        ]
      },
      {
        version: "v1.5",
        date: "19. Dez",
        items: [
          "3 Preismodi: Aufschlag %, Festpreis & Zielgewinn",
          "Kundenrabatt (% oder Betrag) in PNG-, PDF- und Text-Angeboten",
          "Schnellauswahl für Steuersätze (0 % / 6 % / 10 % / 20 %) mit 1 Klick"
        ]
      },
      {
        version: "v1.4",
        date: "19. Dez",
        items: [
          "Automatische Währungs- und Startpreis-Erkennung nach Region",
          "Steuer- & Plattformgebühren, Eilzuschlag (×1,25–×2), Mindestbestellwert & Preisrundung",
          "Z-Höhen-basierte Druckzeitschätzung für SLA-.STL-Dateien"
        ]
      },
      {
        version: "v1.3",
        date: "18. Dez",
        items: [
          "Interaktiver 3D-.STL-Viewer im Browser in Spulenfarbe + automatischer Angebots-Screenshot",
          "Animierte Preisziffern, interaktive Kostenleiste & flüssige Mikro-Animationen"
        ]
      },
      {
        version: "v1.2",
        date: "17. Dez",
        items: [
          "7 Sprachen & 8 Währungen",
          "Stückzahl, Paralleldruck auf mehreren Druckern, Filament-Marken & 5s-Rückgängig beim Löschen"
        ]
      },
      {
        version: "v1.1",
        date: "16. Dez",
        items: [
          "Cloud-Synchronisierung (Web ↔ Android ↔ iOS PWA) via E-Mail & Google",
          "1-Klick-PNG-Angebotskarte in die Zwischenablage & A4-PDF-Export"
        ]
      }
    ]
  },
  es: {
    title: "Novedades",
    subtitle: "Última actualización",
    allVersionsBtn: "Historial completo",
    modalTitle: "Historial de versiones",
    entries: [
      {
        version: "v2.0",
        date: "2 ene",
        isNew: true,
        items: [
          "Nuevo diseño Spatial Atmospheric Glass: tarjetas de cristal esmerilado, brillos suaves y modo claro renovado",
          "Soporte para archivos .STL / .3MF / .GCODE de hasta 150 MB con lectura instantánea de .GCODE",
          "Búsqueda, filtros por material, gramos restantes y botón «Duplicar» para gestionar 50+ bobinas"
        ]
      },
      {
        version: "v1.10",
        date: "25 dic",
        items: [
          "Soporte completo de .3MF (incluidos proyectos sin laminar de MakerWorld y Bambu Studio) con visor 3D y relleno",
          "Botón «Repetir» en pedidos — restaura todos los parámetros, impresora, margen y precio histórico del material",
          "Inicio limpio en cero y autoguardado de borrador al recargar la página"
        ]
      },
      {
        version: "v1.9",
        date: "24 dic",
        items: [
          "Enlace público de presupuesto para clientes — comparte una tarjeta limpia sin mostrar tu coste ni beneficio",
          "Interfaz más limpia con secciones plegables y barra compacta de exportación",
          "Botón «Probar demo .STL» en 1 clic con visor 3D en el color de la bobina"
        ]
      },
      {
        version: "v1.6",
        date: "22 dic",
        items: [
          "Lanzamiento de Telegram Mini App y bot @my_3d_print_calc_bot — usa la calculadora directamente en Telegram",
          "Sincronización automática de tema y modo de pantalla completa en Telegram WebApp"
        ]
      },
      {
        version: "v1.5",
        date: "19 dic",
        items: [
          "3 modos de precio: Margen %, Precio manual y Beneficio neto objetivo",
          "Descuento al cliente (% o importe fijo) incluido en PNG, PDF y texto",
          "Accesos rápidos de impuestos (0% / 6% / 10% / 20%) en un clic"
        ]
      },
      {
        version: "v1.4",
        date: "19 dic",
        items: [
          "Detección automática de moneda y precios iniciales según tu región",
          "Impuestos y comisiones de plataforma, urgencia (×1.25–×2), pedido mínimo y redondeo",
          "Estimación de tiempo SLA para archivos .STL según la altura Z"
        ]
      },
      {
        version: "v1.3",
        date: "18 dic",
        items: [
          "Visor 3D .STL interactivo con el color de tu bobina y captura automática en el presupuesto",
          "Contador animado de precios, barra interactiva de costes y micro-animaciones"
        ]
      },
      {
        version: "v1.2",
        date: "17 dic",
        items: [
          "7 idiomas y 8 monedas",
          "Tirada en lote, impresión en paralelo en varias impresoras, marcas de filamento y Deshacer"
        ]
      },
      {
        version: "v1.1",
        date: "16 dic",
        items: [
          "Sincronización en la nube (Web ↔ Android ↔ iOS PWA) con Email y Google",
          "Tarjeta PNG al portapapeles en 1 clic y exportación a PDF A4"
        ]
      }
    ]
  },
  zh: {
    title: "更新日志",
    subtitle: "最新版本",
    allVersionsBtn: "查看全部版本历史",
    modalTitle: "版本更新历史",
    entries: [
      {
        version: "v2.0",
        date: "1月2日",
        isNew: true,
        items: [
          "全新 Spatial Atmospheric Glass 视觉设计：磨砂玻璃卡片、柔和氛围光晕与焕新浅色主题",
          "支持高达 150 MB 的大型 .STL / .3MF / .GCODE 文件，超大 .GCODE 毫秒级解析",
          "新增耗材搜索、材质筛选标签、剩余克重显示及一键复制，轻松管理 50+ 卷耗材"
        ]
      },
      {
        version: "v1.10",
        date: "12月25日",
        items: [
          "全面支持所有 .3MF（含 MakerWorld 与 Bambu Studio 未切片工程文件），自带 3D 预览与填充率切换",
          "订单新增“重复计算”按钮 — 完整还原所有参数、打印机、加价率与历史耗材单价",
          "首次进入清爽归零，页面刷新自动保存当前草稿"
        ]
      },
      {
        version: "v1.9",
        date: "12月24日",
        items: [
          "新增客户专属报价链接 — 一键分享精美报价页，自动隐藏成本与利润",
          "全新清爽界面：可折叠订单与附加项面板，以及紧凑导出工具栏",
          "一键“体验示例 .STL”按钮，即时预览耗材配色 3D 模型"
        ]
      },
      {
        version: "v1.6",
        date: "12月22日",
        items: [
          "上线 Telegram Mini App 与机器人 @my_3d_print_calc_bot，可直接在 Telegram 内使用计算器",
          "支持 Telegram WebApp 自动主题同步与全屏展开"
        ]
      },
      {
        version: "v1.5",
        date: "12月19日",
        items: [
          "新增 3 种定价模式：加价率 %、手动定价、目标净利润",
          "支持客户折扣（百分比或固定金额），自动展示在 PNG、PDF 和文本报价单中",
          "税率一键快捷预设（0% / 6% / 10% / 20%）"
        ]
      },
      {
        version: "v1.4",
        date: "12月19日",
        items: [
          "根据地区自动识别默认货币与本地参考价格",
          "新增税费与平台抽成反推、加急倍率（×1.25–×2）、最低起订价与报价向上取整",
          "基于模型 Z 轴高度精准估算 SLA 光固化 .STL 打印时间"
        ]
      },
      {
        version: "v1.3",
        date: "12月18日",
        items: [
          "内置 WebGL 3D .STL 预览器，实时同步耗材颜色并自动生成报价单预览图",
          "价格滚动数字动效、交互式成本占比条与弹簧微交互"
        ]
      },
      {
        version: "v1.2",
        date: "12月17日",
        items: [
          "支持 7 种界面语言与 8 种货币",
          "支持批量打印、多机并行工期计算、耗材品牌管理及 5 秒删除撤销"
        ]
      },
      {
        version: "v1.1",
        date: "12月16日",
        items: [
          "支持邮箱与 Google 登录，跨平台云同步（网页 ↔ Android ↔ iOS PWA）",
          "一键复制 PNG 报价卡片到剪贴板，支持导出 A4 PDF"
        ]
      }
    ]
  },
  fr: {
    title: "Nouveautés",
    subtitle: "Dernière mise à jour",
    allVersionsBtn: "Historique complet",
    modalTitle: "Historique des versions",
    entries: [
      {
        version: "v2.0",
        date: "2 janv.",
        isNew: true,
        items: [
          "Nouveau design Spatial Atmospheric Glass : cartes en verre dépoli, lueurs douces et mode clair repensé",
          "Fichiers .STL / .3MF / .GCODE jusqu'à 150 Mo avec analyse instantanée des gros .GCODE",
          "Recherche, filtres par matériau, stock restant et bouton « Dupliquer » pour 50+ bobines"
        ]
      },
      {
        version: "v1.10",
        date: "25 déc.",
        items: [
          "Prise en charge complète de tous les .3MF (y compris les projets non tranchés MakerWorld et Bambu Studio) avec aperçu 3D et remplissage",
          "Bouton « Répéter » dans les commandes — restaure tous les paramètres, l'imprimante, la marge et le prix historique du filament",
          "Démarrage propre à zéro et sauvegarde automatique du brouillon lors du rechargement"
        ]
      },
      {
        version: "v1.9",
        date: "24 déc.",
        items: [
          "Lien public de devis client — carte propre sans dévoiler votre coût de revient ni votre marge",
          "Interface allégée avec sections repliables et barre d'export repensée",
          "Bouton « Essayer la démo .STL » en 1 clic avec aperçu 3D en direct"
        ]
      },
      {
        version: "v1.6",
        date: "22 déc.",
        items: [
          "Lancement de la Mini App Telegram et du bot @my_3d_print_calc_bot",
          "Synchronisation automatique du thème et mode plein écran dans Telegram"
        ]
      },
      {
        version: "v1.5",
        date: "19 déc.",
        items: [
          "3 modes de tarification : Marge %, Prix manuel et Bénéfice cible",
          "Remise client (% ou montant fixe) incluse dans les devis PNG, PDF et texte"
        ]
      }
    ]
  },
  pt: {
    title: "Novidades",
    subtitle: "Última atualização",
    allVersionsBtn: "Histórico completo",
    modalTitle: "Histórico de versões",
    entries: [
      {
        version: "v2.0",
        date: "2 jan",
        isNew: true,
        items: [
          "Novo design Spatial Atmospheric Glass: cartões translúcidos, brilho ambiente e tema claro refinado",
          "Suporte a arquivos .STL / .3MF / .GCODE de até 150 MB com leitura instantânea de .GCODE",
          "Busca, filtros por tipo de plástico, estoque restante e botão «Duplicar» para 50+ bobinas"
        ]
      },
      {
        version: "v1.10",
        date: "25 dez",
        items: [
          "Suporte completo a todos os .3MF (incluindo projetos não fatiados do MakerWorld e Bambu Studio) com visualização 3D e preenchimento",
          "Botão «Repetir» nos pedidos — restaura todos os parâmetros, impressora, margem e preço histórico do filamento",
          "Início limpo do zero e salvamento automático de rascunho ao recarregar a página"
        ]
      },
      {
        version: "v1.9",
        date: "24 dez",
        items: [
          "Link público de orçamento para o cliente — proposta limpa sem revelar custo interno ou margem",
          "Interface mais leve com blocos recolhíveis e painel de exportação renovado",
          "Botão «Testar demo .STL» em 1 clique com visualização 3D na cor do filamento"
        ]
      },
      {
        version: "v1.6",
        date: "22 dez",
        items: [
          "Lançamento do Telegram Mini App e bot @my_3d_print_calc_bot",
          "Sincronização automática de tema e tela cheia no Telegram WebApp"
        ]
      },
      {
        version: "v1.5",
        date: "19 dez",
        items: [
          "3 modos de preço: Margem %, Preço manual e Lucro desejado",
          "Desconto para o cliente (% ou valor fixo) exibido no PNG, PDF e texto"
        ]
      }
    ]
  },
  it: {
    title: "Novità",
    subtitle: "Ultimo aggiornamento",
    allVersionsBtn: "Cronologia completa",
    modalTitle: "Cronologia versioni",
    entries: [
      {
        version: "v2.0",
        date: "2 gen",
        isNew: true,
        items: [
          "Nuovo design Spatial Atmospheric Glass: schede in vetro satinato, bagliori studio e tema chiaro rinnovato",
          "Supporto per file .STL / .3MF / .GCODE fino a 150 MB con lettura istantanea dei .GCODE",
          "Ricerca, filtri per materiale, grammi residui e pulsante «Duplica» per oltre 50 bobine"
        ]
      },
      {
        version: "v1.10",
        date: "25 dic",
        items: [
          "Supporto completo per tutti i .3MF (inclusi i progetti non affettati da MakerWorld e Bambu Studio) con anteprima 3D e riempimento",
          "Pulsante «Ripeti» negli ordini — ripristina tutti i parametri, la stampante, il ricarico e il prezzo storico del filamento",
          "Avvio pulito da zero e salvataggio automatico della bozza al ricaricamento della pagina"
        ]
      },
      {
        version: "v1.9",
        date: "24 dic",
        items: [
          "Link pubblico preventivo cliente — scheda pulita senza mostrare costi interni e margine",
          "Interfaccia più snella con sezioni richiudibili e pannello export aggiornato",
          "Pulsante «Prova demo .STL» in 1 clic con anteprima 3D dal vivo"
        ]
      },
      {
        version: "v1.6",
        date: "22 dic",
        items: [
          "Lancio della Telegram Mini App e del bot @my_3d_print_calc_bot",
          "Sincronizzazione automatica del tema e schermo intero in Telegram"
        ]
      },
      {
        version: "v1.5",
        date: "19 dic",
        items: [
          "3 modalità prezzo: Ricarico %, Prezzo manuale e Profitto target",
          "Sconto cliente (% o importo fisso) visibile in PNG, PDF e testo"
        ]
      }
    ]
  }
}

export const ChangelogSection = ({ language }: ChangelogSectionProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const content = RELEASES_BY_LANG[language] ?? RELEASES_BY_LANG.en
  const latest = content.entries[0]

  useEffect(() => {
    if (!isModalOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsModalOpen(false)
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isModalOpen])

  return (
    <>
      <section
        aria-label={content.title}
        className="glass-card flex h-full flex-col rounded-2xl p-6"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#D9F3E8] text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-extrabold leading-tight text-[#101B18] dark:text-[#F2F6F5]">
                {content.title}
              </h2>
              <p className="text-[11px] text-[#5D6F6A] dark:text-[#93A3AE]">{content.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-extrabold text-[#101B18] dark:text-[#F2F6F5]">
              {latest.version}
            </span>
            <span className="rounded-full bg-[#D9F3E8] px-1.5 py-0.5 text-[10px] font-bold text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
              NEW
            </span>
          </div>
        </div>

        <div className="mt-4 flex-1">
          <div className="mb-2 text-[11px] font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
            {latest.date}
          </div>
          <ul className="space-y-2 text-xs leading-relaxed text-[#5D6F6A] dark:text-[#93A3AE]">
            {latest.items.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0E8A63] dark:bg-[#22C58B]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 border-t border-[#DFE8E5] pt-3.5 dark:border-[#242E36]">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#DFE8E5] bg-white px-3 py-2 text-xs font-semibold text-[#5D6F6A] transition hover:border-[#0E8A63] hover:text-[#101B18] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#93A3AE] dark:hover:border-[#22C58B] dark:hover:text-[#F2F6F5]"
          >
            <History className="h-3.5 w-3.5" />
            <span>
              {content.allVersionsBtn} ({content.entries.length})
            </span>
          </button>
        </div>
      </section>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={content.modalTitle}
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#DFE8E5] bg-white shadow-xl dark:border-[#242E36] dark:bg-[#151B20]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-[#DFE8E5] px-5 py-4 dark:border-[#242E36]">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#0E8A63] dark:text-[#22C58B]" />
                <h3 className="text-base font-extrabold text-[#101B18] dark:text-[#F2F6F5]">
                  {content.modalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close"
                className="rounded-xl p-1.5 text-[#5D6F6A] transition hover:bg-[#ECF2F0] dark:text-[#93A3AE] dark:hover:bg-[#1C242B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              {content.entries.map((entry) => (
                <div
                  key={entry.version}
                  className="relative border-l-2 border-[#DFE8E5] pl-4 dark:border-[#242E36]"
                >
                  <span
                    className={`absolute -left-[5px] top-1.5 h-2 w-2 rounded-full ${
                      entry.isNew ? "bg-[#0E8A63] dark:bg-[#22C58B]" : "bg-[#C8D6D1] dark:bg-[#323E48]"
                    }`}
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-[#101B18] dark:text-[#F2F6F5]">
                      {entry.version}
                    </span>
                    <span className="text-xs text-[#5D6F6A] dark:text-[#93A3AE]">{entry.date}</span>
                    {entry.isNew && (
                      <span className="rounded-full bg-[#D9F3E8] px-1.5 py-0.5 text-[10px] font-bold text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
                        NEW
                      </span>
                    )}
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#5D6F6A] dark:text-[#93A3AE]">
                    {entry.items.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="text-[#0E8A63] dark:text-[#22C58B]">·</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
