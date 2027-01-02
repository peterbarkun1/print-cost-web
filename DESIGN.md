# DESIGN.md — 3D Cost & Profit (Emerald Atmospheric Glass)

## 1. Visual Theme & Atmosphere
- **Brand:** 3D Cost & Profit (`https://3dcostprofit.com`) — professional 3D printing cost, profit margin, and client quote studio for FDM & SLA makers, Etsy sellers, and print farms.
- **Aesthetic Direction:** **Emerald Atmospheric Glass** — inspired by tactile precision hardware (Bambu Lab X1C / Klipper telemetry) blended with serene, high-craft frosted glassmorphism. Dense pricing numbers feel calm, spacious, and luminous rather than spreadsheet-like.
- **Depth Strategy:** Deep obsidian-emerald atmospheric canvas with soft, localized emerald (`#22C58B`) and warm brass-nozzle amber (`#F59E0B`) ambient glows behind elevated translucent glass surfaces (`backdrop-blur-xl`, crisp 1px specular top edge).

## 2. Color Palette & Roles

### Dark Mode (Primary Hero Experience)
- **Canvas Background:** `#090D10` with radial ambient glows (`rgba(34, 197, 139, 0.14)` top-right, `rgba(245, 158, 11, 0.08)` bottom-left)
- **Glass Surface (Primary Card):** `rgba(21, 27, 32, 0.72)` with `backdrop-filter: blur(18px)` and border `rgba(255, 255, 255, 0.09)` + subtle top inset highlight `inset 0 1px 0 rgba(255, 255, 255, 0.08)`
- **Glass Surface (Nested Input / Pill):** `rgba(13, 17, 20, 0.65)` with border `rgba(255, 255, 255, 0.10)`, focus ring `#22C58B`
- **Primary Accent (Emerald):** `#22C58B` (hover `#34D399`, soft tint `rgba(16, 51, 39, 0.75)`)
- **Secondary Accent (Heated Nozzle Amber):** `#F59E0B` (used sparingly for AMS purge, urgency, warnings, and Founder Pro perks)
- **Typography:** Primary `#F2F6F5`, Secondary `#93A3AE`, Muted `#64748B`

### Light Mode (Clean Daylight Studio)
- **Canvas Background:** `#EEF3F1` with subtle cool-mint radial wash (`rgba(14, 138, 99, 0.08)`)
- **Glass Surface (Primary Card):** `rgba(255, 255, 255, 0.78)` with `backdrop-filter: blur(16px)` and border `rgba(16, 27, 24, 0.08)`
- **Primary Accent:** `#0E8A63` (hover `#0B7352`, soft tint `#D9F3E8`)
- **Typography:** Primary `#101B18`, Secondary `#5D6F6A`

## 3. Typography & Numeric Hierarchy
- **Primary UI Font:** `Inter`, system-ui, sans-serif
- **Numeric / Telemetry Treatment:** Always apply `font-variant-numeric: tabular-nums` on all prices, weights, print times, percentages, and breakdown rows.
- **Scale:**
  - Hero Client Price: `2.25rem`–`2.75rem`, weight `900`, tight tracking (`-0.03em`)
  - Section Headings: `0.875rem` (`14px`), weight `700`, paired with compact emerald icon badges
  - Telemetry / Format Badges (`.STL`, `.3MF`, `.GCODE`): `0.6875rem` (`11px`), `font-mono`, uppercase, bold

## 4. Layout & Information Architecture
- **Desktop Grid:** `max-w-6xl`, 12-column asymmetric split:
  - Left (`col-span-7` / `col-span-8`): Interactive Slicer Dropzone (with 3D illustration + 1-click Demo `.STL`), collapsible Order Details strip, unified Material + Print Time/Printer glass card, collapsible Extras strip, Pricing & Discount card.
  - Right (`col-span-5` / `col-span-4`, sticky): Hero Selling Price glass card with emerald-gradient header, interactive stacked cost-breakdown bar, primary Save CTA, Client Link + PNG Card pair, compact segmented export bar (`Text | Report | PDF`), and collapsible Live Client Card preview.
- **Mobile & Telegram Mini App:** Clean single-column flow, floating bottom price bar when summary is off-screen, bottom 4-tab navigation bar.

## 5. Component & Motion Principles
- **Radii:** Cards `20px`–`24px` (`rounded-2xl` / `rounded-3xl`), inputs & buttons `12px` (`rounded-xl`), pills `9999px`.
- **Micro-Interactions:** Spring-eased sliding tab/mode indicators (`cubic-bezier(0.34, 1.45, 0.64, 1)`), rolling odometer digits on price changes, subtle hover border illumination (`hover:border-[#22C58B]/50`), zero heavy blocking animations.
- **Performance Guardrail:** Must remain 60fps on mid-range mobile devices and inside Telegram Mini App WebView.
