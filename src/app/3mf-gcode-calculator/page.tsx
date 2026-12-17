import type { Metadata } from "next"
import { SeoLandingShell } from "@/components/SeoLandingShell"

export const metadata: Metadata = {
  title: "Калькулятор .3MF и .GCODE с учётом AMS — Bambu Studio, OrcaSlicer, PrusaSlicer",
  description:
    "Автоматический расчёт себестоимости 3D-печати из .3MF и .GCODE файлов (Bambu Studio, OrcaSlicer, PrusaSlicer, Cura): автоподстановка веса, продувки AMS, времени печати и превью модели.",
  alternates: { canonical: "/3mf-gcode-calculator" }
}

const SlicerCalculatorPage = () => (
  <SeoLandingShell
    badge="Bambu Studio · OrcaSlicer · PrusaSlicer · Cura"
    h1="Калькулятор себестоимости 3D-печати из .3MF и .GCODE с учётом AMS"
    subtitle="Перетащите нарезанный файл из Bambu Studio, OrcaSlicer, PrusaSlicer или Cura — инструмент сам вытащит вес пластика, отходы продувки AMS, точное время печати, тип материала и 3D-превью пластины."
    ctaHref="/"
    ctaLabel="Рассчитать .3MF / .GCODE"
    highlights={[
      "Автоматический учёт отходов продувки / башни очистки AMS (Bambu Lab / MMU)",
      "Извлечение превью-картинки модели из .3MF прямо в клиентское КП",
      "Расчёт партий (тиража) и реального срока сдачи на нескольких принтерах",
      "Синхронизация катушек, брендов и заказов с Android и iOS (PWA)"
    ]}
    sections={[
      {
        heading: "Почему важно учитывать продувку AMS?",
        body: "На многоцветной печати (Bambu Lab A1/P1S/X1C с AMS) пластик, уходящий в башню очистки и «какашки» продувки, часто составляет 20–50% от веса самой детали. 3D Cost & Profit автоматически выделяет вес продувки и включает его в себестоимость."
      },
      {
        heading: "Идеально для мини-ферм (параллельная печать)",
        body: "Укажите тираж (например, 10 шт.) и количество принтеров в работе (например, 2): электричество и амортизация посчитаются за все машино-часы, а срок печати для клиента разделится на количество станков."
      }
    ]}
    faqs={[
      {
        q: "Какие слайсеры поддерживаются?",
        a: "Поддерживаются метаданные Bambu Studio, OrcaSlicer, PrusaSlicer, SuperSlicer и UltiMaker Cura в форматах .3mf и .gcode."
      },
      {
        q: "Можно ли скопировать готовую карточку КП в Telegram?",
        a: "Да! В правом блоке под спойлером «Превью карточки» нажмите иконку копирования — готовая 1080px PNG-смета с вашим логотипом и превью детали скопируется прямо в буфер обмена."
      }
    ]}
    currentPath="/3mf-gcode-calculator"
  />
)

export default SlicerCalculatorPage
