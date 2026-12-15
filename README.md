# 3D Cost & Profit — Web

Web pricing studio for 3D print shops (FDM & SLA), built as the desktop/web companion to **3D Cost & Profit (Android)**.

## Key Features
- **Client-side `.3mf` & `.gcode` parser**: drag & drop sliced files from Bambu Studio, OrcaSlicer, PrusaSlicer, or Cura to auto-fill weight, AMS flush/purge waste, print time, material type, and 3MF plate preview — 100% locally in the browser.
- **Complete commercial cost model**: multi-material cart, AMS purge, electricity, printer depreciation, manual labor, hardware/inserts, failure/risk buffer, markup %, margin %, and batch quantity.
- **Client quote exporters**:
  - 1-click short text quote for Telegram / Avito / WhatsApp
  - Full internal cost breakdown report
  - 1080px branded **Studio Quote Card (PNG)** with workshop logo & 3MF preview
  - Printable **A4 PDF Commercial Proposal**
- **Workshop management**:
  - Filament/resin library with visual spool remaining weight & low-spool warning
  - Popular printer presets (Bambu Lab A1/P1S, Ender-3 V3, Prusa MK4S, Elegoo Mars 5 Ultra, Anycubic Photon Mono)
  - Order history with statuses (`Quote` / `Printing` / `Ready` / `Paid`), 1-click spool deduction, and paid revenue/profit stats
- **Localization & Theme**: RU / BE / EN, currencies (`Br`, `₽`, `$`, `€`), Dark & Light mode, JSON backup/restore.

## Getting Started

```bash
npm install
npm run dev
```

Run tests:

```bash
npm test
```

Production build:

```bash
npm run build
```
