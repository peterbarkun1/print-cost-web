"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronDown } from "lucide-react"
import type { LanguageCode } from "@/types/calculator"

interface SeoFaqSectionProps {
  language: LanguageCode
}

interface FaqItem {
  q: string
  a: string
}

interface FaqContent {
  title: string
  subtitle: string
  items: FaqItem[]
}

const FAQ_BY_LANG: Record<LanguageCode, FaqContent> = {
  ru: {
    title: "Калькулятор себестоимости 3D-печати онлайн (STL, 3MF, GCODE)",
    subtitle:
      "Бесплатный инструмент для 3D-мастерских и мини-ферм: точный расчёт FDM и SLA печати с учётом AMS-продувки, электроэнергии, амортизации принтера, ручной обработки и процента брака.",
    items: [
      {
        q: "Как рассчитать стоимость 3D-печати из .STL, .3MF или .GCODE файла?",
        a: "Просто перетащите файл из Bambu Studio, OrcaSlicer, PrusaSlicer, Cura или сырой .STL в область загрузки. Вес пластика, вес AMS-продувки, время печати, габариты и превью модели извлекаются локально прямо в браузере — ваши 3D-модели никуда не отправляются."
      },
      {
        q: "Учитывает ли калькулятор продувку AMS и многоцветную печать?",
        a: "Да. Вы можете добавить несколько катушек/цветов в мульти-сборку и указать вес отходов продувки (AMS / MMU flush tower) — он автоматически включается в себестоимость материала."
      },
      {
        q: "Как отправить коммерческое предложение (КП) клиенту?",
        a: "В правой панели нажмите «Текст клиенту» для вставки в Telegram/Avito/Куфар, «КП в PDF» для печатного документа или скопируйте готовую PNG-карточку в буфер обмена в 1 клик. В настройках можно добавить логотип и контакты вашей мастерской."
      },
      {
        q: "Можно ли синхронизировать катушки и заказы с телефоном (Android / iPhone)?",
        a: "Да. Войдите по Email или через Google в правом верхнем углу — ваши катушки, принтеры и история заказов синхронизируются между ПК, Android-приложением 3D Cost & Profit и iPhone (устанавливается как PWA через Safari → На экран Домой)."
      }
    ]
  },
  be: {
    title: "Калькулятар сабекошту 3D-друку анлайн (STL, 3MF, GCODE)",
    subtitle:
      "Бясплатны інструмент для 3D-майстэрняў і міні-фермаў: дакладны разлік FDM і SLA друку з улікам AMS-прадзьмуўкі, электраэнергіі, амартызацыі прынтара, ручной апрацоўкі і працэнта браку.",
    items: [
      {
        q: "Як разлічыць кошт 3D-друку з файла .STL, .3MF або .GCODE?",
        a: "Проста перацягніце файл з Bambu Studio, OrcaSlicer, PrusaSlicer, Cura або сыры .STL у зону загрузкі. Вага пластыку, вага AMS-прадзьмуўкі, час друку, габарыты і прэўю мадэлі здабываюцца лакальна прама ў браўзеры — вашы 3D-мадэлі нікуды не адпраўляюцца."
      },
      {
        q: "Ці ўлічвае калькулятар прадзьмуўку AMS і шматколерны друк?",
        a: "Так. Вы можаце дадаць некалькі шпуль/колераў у мульты-зборку і пазначыць вагу адходаў прадзьмуўкі (AMS / MMU flush tower) — яна аўтаматычна ўключаецца ў сабекошт матэрыялу."
      },
      {
        q: "Як адправіць камерцыйную прапанову (КП) кліенту?",
        a: "У правай панэлі націсніце «Тэкст кліенту» для ўстаўкі ў Telegram/Куфар, «КП у PDF» для друкаванага дакумента або скапіруйце гатовую PNG-картку ў буфер абмену ў 1 клік. У наладах можна дадаць лагатып і кантакты вашай майстэрні."
      },
      {
        q: "Ці можна сінхранізаваць шпулі і замовы з тэлефонам (Android / iPhone)?",
        a: "Так. Увайдзіце праз Email або Google у правым верхнім куце — вашы шпулі, прынтары і гісторыя замоў сінхранізуюцца паміж ПК, Android-праграмай 3D Cost & Profit і iPhone (ставіцца як PWA праз Safari → На экран Дадому)."
      }
    ]
  },
  en: {
    title: "Free Online 3D Print Cost Calculator (.STL, .3MF, .GCODE)",
    subtitle:
      "Built for 3D printing businesses, print farms, and makers: calculate FDM & SLA costs including AMS purge waste, electricity, printer depreciation, labor, hardware, and failure risk.",
    items: [
      {
        q: "How do I calculate 3D printing cost from an .STL, .3MF, or .GCODE file?",
        a: "Drag and drop any sliced .3mf or .gcode file (Bambu Studio, OrcaSlicer, PrusaSlicer, Cura) or raw .stl mesh into the dropzone. Weight, AMS flush waste, print time, dimensions, and model previews are parsed 100% locally in your browser."
      },
      {
        q: "Does it support multi-color AMS purge waste and SLA resin?",
        a: "Yes. Switch between FDM and SLA anytime, add multiple spools to a multi-part order, and enable the AMS Purge add-on to include flush tower waste in your exact cost."
      },
      {
        q: "How can I send a branded quote to my client?",
        a: "Copy a clean client text receipt, export an A4 PDF quote, or copy the 1080px Studio PNG Quote Card straight to your clipboard with your workshop logo and contacts."
      },
      {
        q: "Does it sync across PC, Android, and iOS?",
        a: "Yes. Sign in optionally with Email or Google to sync your filaments, printers, and order history between this Web app, our Android app on Google Play, and iOS (installable as a standalone PWA via Safari)."
      }
    ]
  },
  pl: {
    title: "Darmowy kalkulator kosztów druku 3D online (.STL, .3MF, .GCODE)",
    subtitle:
      "Narzędzie dla pracowni i farm druku 3D: dokładna wycena FDM i SLA z uwzględnieniem odpadów AMS, prądu, amortyzacji drukarki, robocizny i ryzyka nieudanego wydruku.",
    items: [
      {
        q: "Jak obliczyć koszt druku 3D z pliku .STL, .3MF lub .GCODE?",
        a: "Przeciągnij plik z Bambu Studio, OrcaSlicer, PrusaSlicer, Cura lub surowy .STL do strefy ładowania. Waga, odpady AMS, czas druku, wymiary i podgląd modelu są odczytywane w 100% lokalnie w przeglądarce."
      },
      {
        q: "Czy kalkulator obsługuje odpady AMS (druk wielokolorowy) i żywicę SLA?",
        a: "Tak. Możesz przełączać się między FDM i SLA, dodać wiele szpul do jednego projektu oraz włączyć opcję odpadów AMS / wieży czyszczącej."
      },
      {
        q: "Jak wysłać wycenę klientowi?",
        a: "Skopiuj gotowy tekst do wiadomości, wyeksportuj ofertę A4 PDF lub skopiuj kartę PNG z logo pracowni i podglądem 3D jednym kliknięciem."
      },
      {
        q: "Czy dane synchronizują się między PC, Androidem i iPhone’em?",
        a: "Tak. Zaloguj się przez Email lub Google, aby synchronizować szpule, drukarki i historię zamówień między wersją webową, aplikacją Android i iOS PWA."
      }
    ]
  },
  de: {
    title: "Kostenloser Online-3D-Druck-Kostenrechner (.STL, .3MF, .GCODE)",
    subtitle:
      "Für 3D-Druck-Werkstätten, Print-Farms und Maker: präzise FDM- & SLA-Kalkulation inkl. AMS-Spülabfall, Strom, Drucker-Abschreibung, Arbeitszeit und Ausschussrisiko.",
    items: [
      {
        q: "Wie berechne ich 3D-Druckkosten aus einer .STL-, .3MF- oder .GCODE-Datei?",
        a: "Ziehe einfach eine geslicte .3mf- oder .gcode-Datei (Bambu Studio, OrcaSlicer, PrusaSlicer, Cura) oder eine rohe .stl-Datei in das Feld. Gewicht, AMS-Abfall, Druckzeit und Vorschau werden zu 100 % lokal im Browser ausgelesen."
      },
      {
        q: "Werden AMS-Mehrfarbdruck und SLA-Resin unterstützt?",
        a: "Ja. Wechsle jederzeit zwischen FDM und SLA, kombiniere mehrere Spulen in einem Auftrag und aktiviere den AMS-Spülabfall für exakte Materialkosten."
      },
      {
        q: "Wie sende ich meinem Kunden ein professionelles Angebot?",
        a: "Kopiere einen kompakten Angebotstext, exportiere ein A4-PDF oder kopiere die 1080px-PNG-Angebotskarte mit deinem Werkstatt-Logo direkt in die Zwischenablage."
      },
      {
        q: "Gibt es eine Synchronisierung zwischen PC, Android und iPhone?",
        a: "Ja. Melde dich optional per E-Mail oder Google an, um Spulen, Drucker und Aufträge zwischen Web, Android-App und iOS-PWA zu synchronisieren."
      }
    ]
  },
  es: {
    title: "Calculadora online gratuita de costes de impresión 3D (.STL, .3MF, .GCODE)",
    subtitle:
      "Creada para talleres, granjas 3D y makers: calcula costes de FDM y SLA incluyendo purga AMS, electricidad, amortización de impresora, mano de obra y porcentaje de fallos.",
    items: [
      {
        q: "¿Cómo calcular el precio de impresión 3D desde un archivo .STL, .3MF o .GCODE?",
        a: "Arrastra cualquier archivo de Bambu Studio, OrcaSlicer, PrusaSlicer, Cura o un .STL sin laminar. El peso, purga AMS, tiempo de impresión y vista previa se procesan 100 % localmente en tu navegador."
      },
      {
        q: "¿Incluye purga multicolor AMS e impresión en resina SLA?",
        a: "Sí. Cambia entre FDM y SLA cuando quieras, añade varias bobinas al mismo pedido y activa el campo de purga AMS para incluir el desperdicio en el coste."
      },
      {
        q: "¿Cómo envío un presupuesto bonito al cliente?",
        a: "Copia el resumen de texto para WhatsApp/Telegram, exporta un presupuesto en PDF A4 o copia una tarjeta PNG con el logotipo de tu taller en 1 clic."
      },
      {
        q: "¿Se sincroniza entre PC, Android y iPhone?",
        a: "Sí. Inicia sesión opcionalmente con Email o Google para sincronizar bobinas, impresoras y pedidos entre la web, la app de Android y iOS (PWA desde Safari)."
      }
    ]
  },
  zh: {
    title: "免费在线 3D 打印成本计算器 (.STL / .3MF / .GCODE)",
    subtitle:
      "专为 3D 打印工作室、农场和创客打造：精准计算 FDM 与 SLA 成本，支持 AMS 换料废料、电费、机器折旧、人工后处理、废品率及税费。",
    items: [
      {
        q: "如何通过 .STL、.3MF 或 .GCODE 文件计算 3D 打印价格？",
        a: "直接将 Bambu Studio、OrcaSlicer、PrusaSlicer、Cura 切片文件或原始 .STL 拖入上传区即可。重量、AMS 冲刷废料、打印时间与 3D 预览 100% 在浏览器本地解析，模型不会上传到服务器。"
      },
      {
        q: "支持多色 AMS 换料废料和 SLA 光固化树脂吗？",
        a: "支持。可随时切换 FDM / SLA 模式，在同一订单中添加多卷耗材，并开启 AMS 冲刷废料选项自动计入材料成本。"
      },
      {
        q: "如何快速给客户发送报价单？",
        a: "一键复制简洁文本发给微信/Telegram 客户，导出 A4 PDF 报价单，或一键复制带工作室 Logo 和 3D 预览图的高清 PNG 报价卡片。"
      },
      {
        q: "支持电脑、Android 和 iPhone 跨设备同步吗？",
        a: "支持。可使用邮箱或 Google 账号登录，在网页版、Android 客户端和 iPhone（Safari 添加到主屏幕 PWA）之间实时同步耗材、打印机和订单记录。"
      }
    ]
  },
  fr: {
    title: "Calculateur gratuit de coût d'impression 3D en ligne (.STL, .3MF, .GCODE)",
    subtitle:
      "Conçu pour les ateliers et fermes d'impression 3D : calcul précis FDM et SLA incluant la purge AMS, l'électricité, l'amortissement imprimante, la main-d'œuvre et le taux de rebut.",
    items: [
      {
        q: "Comment calculer le coût d'impression 3D depuis un fichier .STL, .3MF ou .GCODE ?",
        a: "Glissez-déposez un fichier slicé depuis Bambu Studio, OrcaSlicer, PrusaSlicer, Cura ou un .STL brut. Le poids, la purge AMS, le temps d'impression et l'aperçu 3D sont extraits à 100 % localement dans votre navigateur."
      },
      {
        q: "Le calculateur prend-il en charge la purge multicolore AMS et la résine SLA ?",
        a: "Oui. Passez de FDM à SLA à tout moment, ajoutez plusieurs bobines sur une commande et activez l'option Purge AMS pour inclure les déchets de changement de couleur."
      },
      {
        q: "Comment envoyer un devis professionnel au client ?",
        a: "Copiez un texte clair pour WhatsApp/Telegram, exportez un devis PDF A4 ou copiez une carte PNG HD prête à l'emploi avec votre logo et vos coordonnées."
      },
      {
        q: "La synchronisation fonctionne-t-elle entre PC, Android et iPhone ?",
        a: "Oui. Connectez-vous par e-mail ou Google pour synchroniser vos bobines, imprimantes et commandes entre le Web, l'application Android Google Play et iOS (PWA)."
      }
    ]
  },
  pt: {
    title: "Calculadora Gratuita de Custo de Impressão 3D Online (.STL, .3MF, .GCODE)",
    subtitle:
      "Feita para estúdios, makers e print farms: calcule custos reais de FDM e SLA incluindo purga AMS, energia elétrica, depreciação da impressora, mão de obra e taxa de falhas.",
    items: [
      {
        q: "Como calcular o preço de impressão 3D a partir de um arquivo .STL, .3MF ou .GCODE?",
        a: "Arraste qualquer arquivo fatiado do Bambu Studio, OrcaSlicer, PrusaSlicer, Cura ou .STL bruto. Peso, purga AMS, tempo de impressão e prévia 3D são processados 100% localmente no navegador."
      },
      {
        q: "Funciona com impressão multicolorida AMS e resina SLA?",
        a: "Sim. Alterne entre FDM e SLA a qualquer momento, combine vários filamentos no mesmo pedido e ative a opção Purga AMS para incluir o desperdício de troca de cor."
      },
      {
        q: "Como enviar um orçamento profissional para o cliente?",
        a: "Copie um texto limpo para WhatsApp, gere um orçamento PDF A4 ou copie um cartão PNG com o logo e os contatos do seu estúdio em 1 clique."
      },
      {
        q: "Os dados sincronizam entre PC, Android e iPhone?",
        a: "Sim. Entre com e-mail ou Google para sincronizar seus filamentos, impressoras e pedidos entre a versão Web, o app Android no Google Play e o iPhone (PWA)."
      }
    ]
  },
  it: {
    title: "Calcolatore Gratuito Costi Stampa 3D Online (.STL, .3MF, .GCODE)",
    subtitle:
      "Progettato per laboratori e print farm: calcola costi FDM e SLA includendo spurgo AMS, elettricità, ammortamento stampante, manodopera, ferramenta e rischio scarti.",
    items: [
      {
        q: "Come calcolare il costo di stampa 3D da un file .STL, .3MF o .GCODE?",
        a: "Trascina un file da Bambu Studio, OrcaSlicer, PrusaSlicer, Cura o un .STL grezzo. Peso, spurgo AMS, tempo di stampa e anteprima 3D vengono calcolati al 100% localmente nel browser."
      },
      {
        q: "Supporta la stampa multicolore AMS e la resina SLA?",
        a: "Sì. Passa da FDM a SLA in qualsiasi momento, aggiungi più bobine nello stesso ordine e attiva l'opzione Spurgo AMS per includere gli scarti di cambio colore."
      },
      {
        q: "Come inviare un preventivo professionale al cliente?",
        a: "Copia un testo rapido per WhatsApp/Telegram, esporta un preventivo PDF A4 oppure copia la scheda PNG HD con il logo e i contatti del tuo laboratorio."
      },
      {
        q: "Si sincronizza tra PC, Android e iPhone?",
        a: "Sì. Accedi con email o Google per sincronizzare bobine, stampanti e storico ordini tra Web, app Android su Google Play e iOS (PWA)."
      }
    ]
  }
}

export const SeoFaqSection = ({ language }: SeoFaqSectionProps) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0)
  const content = FAQ_BY_LANG[language] ?? FAQ_BY_LANG.en

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a
      }
    }))
  }

  return (
    <section aria-label="FAQ" className="h-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="h-full rounded-2xl border border-[#DFE8E5] bg-white/70 p-6 dark:border-[#242E36] dark:bg-[#151B20]/70">
        <h2 className="text-base font-extrabold text-[#101B18] dark:text-[#F2F6F5]">
          {content.title}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[#5D6F6A] dark:text-[#93A3AE]">
          {content.subtitle}
        </p>

        <div className="mt-4 divide-y divide-[#DFE8E5] dark:divide-[#242E36]">
          {content.items.map((item, idx) => {
            const isOpen = openIdx === idx
            return (
              <div key={item.q} className="py-2.5">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 text-left text-xs font-bold text-[#101B18] transition hover:text-[#0E8A63] sm:text-sm dark:text-[#F2F6F5] dark:hover:text-[#22C58B]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#5D6F6A] transition-transform duration-150 dark:text-[#93A3AE] ${
                      isOpen ? "rotate-180 text-[#0E8A63] dark:text-[#22C58B]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2 pr-6 text-xs leading-relaxed text-[#5D6F6A] dark:text-[#93A3AE]">
                    {item.a}
                  </p>
                )}
              </div>
            )
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#DFE8E5] pt-4 text-xs dark:border-[#242E36]">
          <Link
            href="/stl-calculator"
            className="rounded-lg border border-[#DFE8E5] bg-[#F3F6F5] px-2.5 py-1 font-semibold text-[#5D6F6A] transition hover:border-[#0E8A63] hover:text-[#101B18] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#93A3AE] dark:hover:border-[#22C58B] dark:hover:text-[#F2F6F5]"
          >
            STL Calculator
          </Link>
          <Link
            href="/3mf-gcode-calculator"
            className="rounded-lg border border-[#DFE8E5] bg-[#F3F6F5] px-2.5 py-1 font-semibold text-[#5D6F6A] transition hover:border-[#0E8A63] hover:text-[#101B18] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#93A3AE] dark:hover:border-[#22C58B] dark:hover:text-[#F2F6F5]"
          >
            3MF / GCODE + AMS
          </Link>
          <Link
            href="/sla-resin-calculator"
            className="rounded-lg border border-[#DFE8E5] bg-[#F3F6F5] px-2.5 py-1 font-semibold text-[#5D6F6A] transition hover:border-[#0E8A63] hover:text-[#101B18] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#93A3AE] dark:hover:border-[#22C58B] dark:hover:text-[#F2F6F5]"
          >
            SLA Resin Calculator
          </Link>
        </div>
      </div>
    </section>
  )
}
