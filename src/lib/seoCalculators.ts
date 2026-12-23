import type { SeoFaqEntry } from "@/components/SeoLandingShell"

export type SeoCalculatorCategory = "workflow" | "printer"

export interface SeoSpecCard {
  label: string
  value: string
}

export interface SeoCalculatorPageConfig {
  slug: string
  category: SeoCalculatorCategory
  shortLabel: string
  metaTitle: string
  metaDescription: string
  badge: string
  h1: string
  subtitle: string
  ctaHref: string
  ctaLabel: string
  highlights: string[]
  specCards: SeoSpecCard[]
  sections: { heading: string; body: string }[]
  faqs: SeoFaqEntry[]
  relatedSlugs: string[]
}

export interface PrinterSeed {
  slug: string
  name: string
  brand: string
  tech: "FDM" | "SLA"
  avgWatts: number
  priceUsd: number
  lifespanHours: number
  supportsAms?: boolean
  slicerLabel: string
  useCaseNote: string
  relatedSlugs: string[]
}

export const PRINTER_SEEDS: PrinterSeed[] = [
  {
    slug: "bambu-lab-p1s",
    name: "Bambu Lab P1S",
    brand: "Bambu Lab",
    tech: "FDM",
    avgWatts: 250,
    priceUsd: 699,
    lifespanHours: 4000,
    supportsAms: true,
    slicerLabel: "Bambu Studio & OrcaSlicer (.3mf / .gcode)",
    useCaseNote:
      "Enclosed CoreXY workhorse for PLA, PETG, ASA, and multicolor AMS print farms selling on Etsy and local markets.",
    relatedSlugs: [
      "bambu-ams-purge-waste-calculator",
      "bambu-lab-a1",
      "bambu-lab-x1-carbon",
      "etsy-3d-print-profit-calculator"
    ]
  },
  {
    slug: "bambu-lab-a1",
    name: "Bambu Lab A1",
    brand: "Bambu Lab",
    tech: "FDM",
    avgWatts: 150,
    priceUsd: 399,
    lifespanHours: 3500,
    supportsAms: true,
    slicerLabel: "Bambu Studio & OrcaSlicer (.3mf / .gcode)",
    useCaseNote:
      "High-speed bed-slinger with AMS Lite multicolor support and low 150W average PLA/PETG power draw for high-margin batch orders.",
    relatedSlugs: [
      "bambu-lab-a1-mini",
      "bambu-lab-p1s",
      "bambu-ams-purge-waste-calculator",
      "3mf-print-cost-calculator"
    ]
  },
  {
    slug: "bambu-lab-a1-mini",
    name: "Bambu Lab A1 Mini",
    brand: "Bambu Lab",
    tech: "FDM",
    avgWatts: 120,
    priceUsd: 249,
    lifespanHours: 3000,
    supportsAms: true,
    slicerLabel: "Bambu Studio & OrcaSlicer (.3mf / .gcode)",
    useCaseNote:
      "Compact 180mm print-farm favorite with ultra-low electricity draw ($0.02/hr at $0.15/kWh) and ~$0.08/hr machine depreciation.",
    relatedSlugs: [
      "bambu-lab-a1",
      "bambu-ams-purge-waste-calculator",
      "etsy-3d-print-profit-calculator",
      "3d-print-pricing-calculator"
    ]
  },
  {
    slug: "bambu-lab-x1-carbon",
    name: "Bambu Lab X1 Carbon",
    brand: "Bambu Lab",
    tech: "FDM",
    avgWatts: 300,
    priceUsd: 1199,
    lifespanHours: 5000,
    supportsAms: true,
    slicerLabel: "Bambu Studio & OrcaSlicer (.3mf / .gcode)",
    useCaseNote:
      "Flagship engineering printer for PA-CF, PC, ASA, and multi-material AMS prototypes requiring accurate nozzle wear and depreciation pricing.",
    relatedSlugs: [
      "bambu-lab-p1s",
      "bambu-lab-h2d",
      "bambu-ams-purge-waste-calculator",
      "3d-print-quote-generator"
    ]
  },
  {
    slug: "bambu-lab-h2d",
    name: "Bambu Lab H2D",
    brand: "Bambu Lab",
    tech: "FDM",
    avgWatts: 350,
    priceUsd: 1899,
    lifespanHours: 5000,
    supportsAms: true,
    slicerLabel: "Bambu Studio & OrcaSlicer (.3mf / .gcode)",
    useCaseNote:
      "Dual-nozzle large-format production machine where accurate hourly amortization ($0.38/hr) and heated-chamber power costs protect B2B margins.",
    relatedSlugs: [
      "bambu-lab-x1-carbon",
      "bambu-ams-purge-waste-calculator",
      "creality-k2-plus",
      "3d-print-quote-generator"
    ]
  },
  {
    slug: "prusa-mk4s",
    name: "Prusa MK4S",
    brand: "Prusa Research",
    tech: "FDM",
    avgWatts: 180,
    priceUsd: 999,
    lifespanHours: 5000,
    slicerLabel: "PrusaSlicer & OrcaSlicer (.3mf / .gcode)",
    useCaseNote:
      "High-reliability commercial farm machine with 360-degree cooling and long 5,000+ hour service intervals.",
    relatedSlugs: [
      "prusa-core-one",
      "prusa-mini-plus",
      "gcode-cost-calculator",
      "3d-print-pricing-calculator"
    ]
  },
  {
    slug: "prusa-core-one",
    name: "Prusa CORE One",
    brand: "Prusa Research",
    tech: "FDM",
    avgWatts: 220,
    priceUsd: 1199,
    lifespanHours: 5000,
    slicerLabel: "PrusaSlicer & OrcaSlicer (.3mf / .gcode)",
    useCaseNote:
      "Enclosed CoreXY Prusa engineered for industrial repeatability, active chamber temperature control, and functional client parts.",
    relatedSlugs: [
      "prusa-mk4s",
      "bambu-lab-p1s",
      "3d-print-quote-generator",
      "3mf-print-cost-calculator"
    ]
  },
  {
    slug: "prusa-mini-plus",
    name: "Prusa MINI+",
    brand: "Prusa Research",
    tech: "FDM",
    avgWatts: 130,
    priceUsd: 459,
    lifespanHours: 4000,
    slicerLabel: "PrusaSlicer (.3mf / .gcode)",
    useCaseNote:
      "Compact, low-wattage secondary farm printer ideal for small functional brackets, keychains, and rapid PLA/PETG batches.",
    relatedSlugs: [
      "prusa-mk4s",
      "bambu-lab-a1-mini",
      "gcode-cost-calculator",
      "etsy-3d-print-profit-calculator"
    ]
  },
  {
    slug: "creality-k1-max",
    name: "Creality K1 Max",
    brand: "Creality",
    tech: "FDM",
    avgWatts: 300,
    priceUsd: 749,
    lifespanHours: 3500,
    slicerLabel: "Creality Print & OrcaSlicer (.3mf / .gcode)",
    useCaseNote:
      "300×300×300mm high-speed helmet, cosplay, and prop machine where long 20+ hour prints make electricity and failure risk critical.",
    relatedSlugs: [
      "creality-k2-plus",
      "creality-ender-3-v3",
      "stl-weight-and-cost-calculator",
      "3d-print-quote-generator"
    ]
  },
  {
    slug: "creality-k2-plus",
    name: "Creality K2 Plus",
    brand: "Creality",
    tech: "FDM",
    avgWatts: 380,
    priceUsd: 1299,
    lifespanHours: 4500,
    supportsAms: true,
    slicerLabel: "Creality Print & OrcaSlicer (.3mf / .gcode)",
    useCaseNote:
      "350mm CFS multicolor flagship — factor both flush/purge filament waste and 380W heated-bed draw on large multicolor jobs.",
    relatedSlugs: [
      "creality-k1-max",
      "bambu-ams-purge-waste-calculator",
      "bambu-lab-h2d",
      "3mf-print-cost-calculator"
    ]
  },
  {
    slug: "creality-ender-3-v3",
    name: "Creality Ender-3 V3",
    brand: "Creality",
    tech: "FDM",
    avgWatts: 200,
    priceUsd: 229,
    lifespanHours: 2500,
    slicerLabel: "OrcaSlicer, Creality Print & Cura (.gcode / .3mf)",
    useCaseNote:
      "Budget CoreXZ speed printer with low upfront cost — make sure your quotes still price post-processing labor and failure margin.",
    relatedSlugs: [
      "creality-k1-max",
      "bambu-lab-a1-mini",
      "gcode-cost-calculator",
      "3d-print-pricing-calculator"
    ]
  },
  {
    slug: "qidi-q1-pro",
    name: "Qidi Q1 Pro",
    brand: "Qidi Tech",
    tech: "FDM",
    avgWatts: 320,
    priceUsd: 469,
    lifespanHours: 3500,
    slicerLabel: "Qidi Studio & OrcaSlicer (.3mf / .gcode)",
    useCaseNote:
      "Actively heated chamber printer for ABS, ASA, Nylon, and CF filaments — active chamber heating raises real kWh usage vs PLA prints.",
    relatedSlugs: [
      "qidi-plus-4",
      "bambu-lab-p1s",
      "3d-print-pricing-calculator",
      "3d-print-quote-generator"
    ]
  },
  {
    slug: "qidi-plus-4",
    name: "Qidi Plus 4",
    brand: "Qidi Tech",
    tech: "FDM",
    avgWatts: 380,
    priceUsd: 799,
    lifespanHours: 4000,
    slicerLabel: "Qidi Studio & OrcaSlicer (.3mf / .gcode)",
    useCaseNote:
      "305mm high-temp industrial-grade desktop printer built for engineering plastics and high-margin functional parts.",
    relatedSlugs: [
      "qidi-q1-pro",
      "bambu-lab-x1-carbon",
      "voron-2-4",
      "3d-print-quote-generator"
    ]
  },
  {
    slug: "voron-2-4",
    name: "Voron 2.4",
    brand: "Voron Design",
    tech: "FDM",
    avgWatts: 350,
    priceUsd: 1400,
    lifespanHours: 5000,
    slicerLabel: "OrcaSlicer, SuperSlicer & PrusaSlicer (.gcode / .3mf)",
    useCaseNote:
      "Custom Klipper CoreXY gantry machine — price AC bed heating watts, BOM build investment, and high-temp ABS/ASA margins accurately.",
    relatedSlugs: [
      "qidi-plus-4",
      "bambu-lab-x1-carbon",
      "gcode-cost-calculator",
      "3d-print-pricing-calculator"
    ]
  },
  {
    slug: "flashforge-adventurer-5m-pro",
    name: "Flashforge Adventurer 5M Pro",
    brand: "Flashforge",
    tech: "FDM",
    avgWatts: 240,
    priceUsd: 499,
    lifespanHours: 3500,
    slicerLabel: "Orca-Flashforge & OrcaSlicer (.3mf / .gcode)",
    useCaseNote:
      "Enclosed CoreXY desktop machine popular with small studios, schools, and rapid prototyping shops.",
    relatedSlugs: [
      "bambu-lab-p1s",
      "qidi-q1-pro",
      "3mf-print-cost-calculator",
      "3d-print-pricing-calculator"
    ]
  },
  {
    slug: "elegoo-saturn-4-ultra",
    name: "Elegoo Saturn 4 Ultra",
    brand: "Elegoo",
    tech: "SLA",
    avgWatts: 95,
    priceUsd: 399,
    lifespanHours: 2500,
    slicerLabel: "Chitubox & Lychee Slicer (.stl)",
    useCaseNote:
      "Tilt-release MSLA resin workhorse for tabletop miniatures and figurines — include LCD screen lifespan, IPA wash, and glove/support waste.",
    relatedSlugs: [
      "resin-3d-print-cost-calculator",
      "elegoo-mars-5-ultra",
      "anycubic-photon-mono-m7",
      "etsy-3d-print-profit-calculator"
    ]
  },
  {
    slug: "elegoo-mars-5-ultra",
    name: "Elegoo Mars 5 Ultra",
    brand: "Elegoo",
    tech: "SLA",
    avgWatts: 72,
    priceUsd: 269,
    lifespanHours: 2000,
    slicerLabel: "Chitubox & Lychee Slicer (.stl)",
    useCaseNote:
      "High-detail 9K MSLA printer for jewelry patterns, dental models, and wargaming minis with fast tilt-release layers.",
    relatedSlugs: [
      "elegoo-saturn-4-ultra",
      "resin-3d-print-cost-calculator",
      "stl-weight-and-cost-calculator",
      "3d-print-quote-generator"
    ]
  },
  {
    slug: "anycubic-photon-mono-m7",
    name: "Anycubic Photon Mono M7",
    brand: "Anycubic",
    tech: "SLA",
    avgWatts: 105,
    priceUsd: 429,
    lifespanHours: 2500,
    slicerLabel: "Anycubic Photon Workshop, Chitubox & Lychee (.stl)",
    useCaseNote:
      "14K high-speed resin printer — track bottle cost per kg/liter, support resin loss, UV curing labor, and screen replacement amortization.",
    relatedSlugs: [
      "resin-3d-print-cost-calculator",
      "elegoo-saturn-4-ultra",
      "elegoo-mars-5-ultra",
      "3d-print-pricing-calculator"
    ]
  }
]

const buildPrinterCalculatorConfig = (seed: PrinterSeed): SeoCalculatorPageConfig => {
  const hourlyDepreciation = (seed.priceUsd / seed.lifespanHours).toFixed(2)
  const hourlyPowerAt15Cents = ((seed.avgWatts / 1000) * 0.15).toFixed(3)
  const amsQuery = seed.supportsAms ? "&ams=1" : ""
  const ctaHref = `/?lang=en&currency=USD&type=${seed.tech}&watts=${seed.avgWatts}&printerCost=${seed.priceUsd}&lifespan=${seed.lifespanHours}${amsQuery}`

  return {
    slug: seed.slug,
    category: "printer",
    shortLabel: `${seed.name} Cost Calculator`,
    metaTitle: `${seed.name} 3D Print Cost & Hourly Rate Calculator`,
    metaDescription: `Free ${seed.name} cost & profit calculator: pre-loaded ${seed.avgWatts}W power draw, $${hourlyDepreciation}/hr depreciation, ${seed.supportsAms ? "AMS purge waste, " : ""}and 1-click PDF/PNG client quotes.`,
    badge: `${seed.brand} · ${seed.tech} Pricing Preset`,
    h1: `${seed.name} 3D Print Cost & Quote Calculator`,
    subtitle: `Stop guessing what to charge for ${seed.name} prints. Launch the calculator pre-loaded with ${seed.name} wattage (${seed.avgWatts}W), machine amortization ($${seed.priceUsd} / ${seed.lifespanHours.toLocaleString("en-US")} hrs = $${hourlyDepreciation}/hr), failure risk, and profit margin.`,
    ctaHref,
    ctaLabel: `Open ${seed.name} Calculator ($ USD)`,
    highlights: [
      `Pre-filled ${seed.name} profile: ${seed.avgWatts}W avg draw & $${hourlyDepreciation}/hr machine wear`,
      `100% private browser parsing for ${seed.slicerLabel}`,
      seed.supportsAms
        ? "Built-in multicolor AMS / flush purge waste cost tracking"
        : `Accurate ${seed.tech === "SLA" ? "resin support waste, IPA consumables & curing labor" : "infill, support material, hardware & post-processing labor"}`,
      "Export clean 1-click PNG quote cards & A4 PDF invoices for clients"
    ],
    specCards: [
      { label: "Technology", value: seed.tech === "SLA" ? "MSLA Resin" : "FDM Filament" },
      { label: "Avg Power Draw", value: `${seed.avgWatts} W (~$${hourlyPowerAt15Cents}/hr)` },
      { label: "Machine Amortization", value: `$${hourlyDepreciation}/hr ($${seed.priceUsd})` },
      { label: "Lifespan Baseline", value: `${seed.lifespanHours.toLocaleString("en-US")} print hrs` }
    ],
    sections: [
      {
        heading: `True Hourly Operating Cost on ${seed.name}`,
        body: `${seed.useCaseNote} At a US average electricity rate of $0.15/kWh, ${seed.name} consumes roughly $${hourlyPowerAt15Cents}/hr in power plus $${hourlyDepreciation}/hr in hardware depreciation — before adding material, failed-print buffer, and your labor.`
      },
      {
        heading: "From Slicer File to Client Quote in 10 Seconds",
        body: `Drag and drop your ${seed.tech === "SLA" ? ".STL mesh" : ".3MF, .GCODE, or .STL file"} straight into the browser. Everything parses locally on your device (client NDAs stay safe), calculates exact unit cost and profit margin, and generates a shareable PNG or PDF quote.`
      }
    ],
    faqs: [
      {
        q: `How much electricity does a ${seed.name} use per hour?`,
        a: `During active printing, a ${seed.name} averages around ${seed.avgWatts}W (${(seed.avgWatts / 1000).toFixed(2)} kWh per hour). At $0.15/kWh that equals about $${hourlyPowerAt15Cents} per print hour, or $${(Number(hourlyPowerAt15Cents) * 24).toFixed(2)} for a 24-hour job — you can customize your exact local kWh rate in one click.`
      },
      {
        q: `How do you calculate depreciation for the ${seed.name}?`,
        a: `Divide the replacement cost (~$${seed.priceUsd} plus routine nozzles, build plates, or ${seed.tech === "SLA" ? "LCD screens/FEP films" : "belts/hotends"}) by a conservative ${seed.lifespanHours.toLocaleString("en-US")}-hour commercial lifespan, giving ~$${hourlyDepreciation} per print hour.`
      },
      {
        q: "Are my client 3D models uploaded to any server?",
        a: "Never. All .STL, .3MF, and .GCODE parsing runs 100% locally in your browser using WebAssembly/JavaScript and WebGL."
      }
    ],
    relatedSlugs: seed.relatedSlugs
  }
}

const WORKFLOW_CALCULATORS: SeoCalculatorPageConfig[] = [
  {
    slug: "etsy-3d-print-profit-calculator",
    category: "workflow",
    shortLabel: "Etsy 3D Print Fee & Profit Calculator",
    metaTitle: "Etsy 3D Print Pricing, Fee & Profit Margin Calculator",
    metaDescription:
      "Calculate real Etsy 3D printing profit after 6.5% transaction fees, payment processing, AMS waste, electricity, printer wear, and failed prints.",
    badge: "Etsy Seller Margin Tool",
    h1: "Etsy 3D Print Cost, Fee & Profit Margin Calculator",
    subtitle:
      "Charging 3× filament weight on Etsy often leaves zero profit once marketplace fees, multicolor purge waste, packaging labor, and reprints hit. Drop your .3MF, .GCODE, or .STL to see your real net margin per order.",
    ctaHref: "/?lang=en&currency=USD&fee=9.5&ams=1",
    ctaLabel: "Calculate Etsy 3D Print Profit ($ USD)",
    highlights: [
      "Pre-enabled marketplace fee field (6.5% Etsy transaction + ~3% payment processing)",
      "Auto-extracts print weight, AMS flush waste & print hours from .3MF / .GCODE",
      "Target-Profit & Manual-Price modes to test $19.99 vs $24.99 Etsy price points",
      "Batch quantity & parallel print-farm time estimator"
    ],
    specCards: [
      { label: "Etsy Transaction Fee", value: "6.5% of item + shipping" },
      { label: "Payment Processing", value: "~3% + $0.25 (US Etsy Payments)" },
      { label: "Recommended Buffer", value: "5%–10% failure/reprint risk" },
      { label: "Healthy Net Margin", value: "45%–65% after fees" }
    ],
    sections: [
      {
        heading: "Why 'Filament × 3' Fails on Etsy",
        body: "On a $22 Etsy listing, platform and payment fees immediately take ~$2.35, plus shipping materials and 10–15 minutes of support removal and packing. Factoring machine hours, labor, AMS purge waste, and platform % ensures every SKU actually pays you."
      },
      {
        heading: "Reverse-Engineer Your Retail Price",
        body: "Switch between Markup %, Manual Retail Price, and Target Dollar Profit modes. Instantly see how offering a 10%–15% Etsy sale impacts your real take-home profit before you launch a promo."
      }
    ],
    faqs: [
      {
        q: "What marketplace fee percentage should I enter for Etsy?",
        a: "Most US Etsy 3D print sellers enter 9.5%–10% (6.5% Etsy transaction fee + ~3% payment processing; add 12%–15% more if you rely on Offsite Ads)."
      },
      {
        q: "Can I save my SKUs and track filament spool inventory?",
        a: "Yes. Save recurring Etsy products to Orders, deduct gram weights from your active spools in one click, and sync across desktop and Android."
      },
      {
        q: "Does this work with Bambu Studio and OrcaSlicer .3MF files?",
        a: "Yes — drop your sliced .3MF or .GCODE directly into the browser to pull exact model grams, AMS flush waste, and print time automatically."
      }
    ],
    relatedSlugs: [
      "bambu-ams-purge-waste-calculator",
      "3d-print-pricing-calculator",
      "bambu-lab-p1s",
      "bambu-lab-a1-mini"
    ]
  },
  {
    slug: "bambu-ams-purge-waste-calculator",
    category: "workflow",
    shortLabel: "Bambu AMS Multicolor Purge Waste Calculator",
    metaTitle: "Bambu Lab AMS Purge / Poop Waste Cost Calculator (.3MF & .GCODE)",
    metaDescription:
      "Auto-parse Bambu Studio & OrcaSlicer .3MF/.GCODE files to calculate exact AMS flush/purge waste grams, wipe tower cost, and batch break-even quantity.",
    badge: "AMS / MMU Multicolor Pricing",
    h1: "Bambu Lab AMS Purge Waste & Multicolor Cost Calculator",
    subtitle:
      "On a single multicolor figurine, AMS filament flushing ('poop') and prime towers can burn 30%–150% more plastic than the model itself. Drop your sliced .3MF or .GCODE to separate model cost from purge waste automatically.",
    ctaHref: "/?lang=en&currency=USD&ams=1",
    ctaLabel: "Open AMS Purge Waste Calculator",
    highlights: [
      "Reads exact flush/purge grams & model grams from Bambu Studio / OrcaSlicer files",
      "Shows how printing a full plate (6–12 units) slashes AMS purge cost per unit",
      "Supports multi-spool carts when combining PLA, PETG support interface, or silk accents",
      "100% client-side parsing — files stay on your computer"
    ],
    specCards: [
      { label: "Supported Slicers", value: "Bambu Studio & OrcaSlicer" },
      { label: "File Formats", value: "Sliced .3MF & .GCODE" },
      { label: "Batch Economics", value: "1 purge cost shared across N parts" },
      { label: "Privacy", value: "100% local browser parser" }
    ],
    sections: [
      {
        heading: "Why Multicolor Prints Lose Money on Single Units",
        body: "Color swaps happen once per layer regardless of whether 1 figurine or 10 figurines sit on the build plate. Pricing AMS purge weight explicitly lets you quote accurate single-piece prototypes or show clients bulk unit discounts."
      },
      {
        heading: "Automatic .3MF & .GCODE Flush Extraction",
        body: "No manual typing needed: drag your exported .gcode.3mf or .gcode file into 3D Cost & Profit and both model filament weight and flush/wipe waste populate instantaneously."
      }
    ],
    faqs: [
      {
        q: "Which 3MF files include AMS flush weight?",
        a: "Export a sliced plate (.gcode.3mf) or .gcode from Bambu Studio or OrcaSlicer. Raw unsliced project .3mf files only contain geometry, whereas sliced .gcode.3mf files embed exact filament and flush gram metadata."
      },
      {
        q: "How do I reduce AMS purge cost per part?",
        a: "Fill the build plate with multiple copies so the fixed per-layer purge and prime tower weight is amortized across 8–15 parts instead of 1."
      },
      {
        q: "Does it also work for Creality CFS and Prusa MMU3?",
        a: "Yes — any OrcaSlicer, PrusaSlicer, or Creality Print G-code containing wipe/flush metadata or manual purge grams is supported."
      }
    ],
    relatedSlugs: [
      "bambu-lab-p1s",
      "bambu-lab-a1",
      "3mf-print-cost-calculator",
      "etsy-3d-print-profit-calculator"
    ]
  },
  {
    slug: "3d-print-pricing-calculator",
    category: "workflow",
    shortLabel: "How Much to Charge for 3D Printing",
    metaTitle: "3D Print Pricing Calculator — How Much to Charge Clients ($/g & $/hr)",
    metaDescription:
      "Free commercial 3D print pricing calculator: combine filament/resin cost, electricity, machine depreciation, labor, failure risk, markup, and PDF/PNG quotes.",
    badge: "Commercial Pricing Formula",
    h1: "3D Print Cost & Client Pricing Calculator",
    subtitle:
      "Move beyond rough per-gram guesswork. Calculate true landed cost across filament, machine hours, electricity, post-processing labor, hardware inserts, failure rate, and taxes — then send a polished quote in one click.",
    ctaHref: "/?lang=en&currency=USD",
    ctaLabel: "Launch 3D Print Pricing Studio",
    highlights: [
      "Full unit economics: material + energy + depreciation + labor + hardware + failure %",
      "3 pricing modes: Markup %, Manual Price, or Target Profit ($)",
      "Minimum order floor, smart price rounding & rush-order multipliers",
      "Instant branded PNG quote card & A4 PDF export"
    ],
    specCards: [
      { label: "Supported Tech", value: "FDM Filament & SLA Resin" },
      { label: "Direct File Drop", value: ".STL, .3MF, .GCODE (≤50 MB)" },
      { label: "Currencies", value: "$, €, £, zł, ₽, Br, ₴, ¥" },
      { label: "Server Cost / Upload", value: "None — 100% in-browser" }
    ],
    sections: [
      {
        heading: "The Complete 3D Printing Pricing Formula",
        body: "True Cost = (Material + AMS Purge + Hardware) +Print Hours × (Watts × kWh Rate + Printer Cost ÷ Lifespan) + (Labor Minutes × Hourly Rate) + Failure Risk %. Add your target markup plus marketplace/tax fees to lock in predictable profit."
      },
      {
        heading: "Built for Freelance Makers & Small Print Farms",
        body: "Save your real printer fleet and spool inventory, deduct used grams automatically when an order is printed, and sync seamlessly between PC, iOS PWA, Telegram, and Android."
      }
    ],
    faqs: [
      {
        q: "What is a normal profit markup for custom 3D printing?",
        a: "Most custom print shops charge a 100%–200% markup over full landed cost (2×–3× true cost, which already includes machine depreciation, electricity, and setup/cleanup labor) plus a $10–$25 minimum order fee."
      },
      {
        q: "Why shouldn't I charge by weight alone?",
        a: "A tall, thin 30g architectural part can tie up a $1,000 printer for 9 hours, while a solid 120g bracket finishes in 2 hours. Combining weight AND print hours protects your machine time."
      },
      {
        q: "Is 3D Cost & Profit free to use?",
        a: "Yes, you can parse files, calculate margins, and export client quotes right in your browser with no signup required."
      }
    ],
    relatedSlugs: [
      "etsy-3d-print-profit-calculator",
      "3d-print-quote-generator",
      "stl-weight-and-cost-calculator",
      "bambu-lab-p1s"
    ]
  },
  {
    slug: "3mf-print-cost-calculator",
    category: "workflow",
    shortLabel: "Online .3MF Print Cost Calculator",
    metaTitle: "Online 3MF Print Cost Calculator (Bambu Studio, OrcaSlicer, PrusaSlicer)",
    metaDescription:
      "Drop any sliced .3MF file in your browser to extract filament grams, AMS flush waste, print time, thumbnail preview, and total 3D printing price.",
    badge: ".3MF Browser Parser",
    h1: "Online .3MF 3D Print Cost & Price Estimator",
    subtitle:
      "Drag and drop your sliced .3MF / .gcode.3mf project from Bambu Studio, OrcaSlicer, or PrusaSlicer. Weight, print duration, AMS purge waste, and embedded plate thumbnail load instantly without uploading your file anywhere.",
    ctaHref: "/?lang=en&currency=USD&ams=1",
    ctaLabel: "Drop .3MF File in Calculator",
    highlights: [
      "Extracts embedded plate preview image directly from .3MF archives for client quotes",
      "Parses exact print time, total grams & multicolor flush waste",
      "Zero server uploads — safe for proprietary engineering & NDA files",
      "Works on desktop, mobile browser, and Android app"
    ],
    specCards: [
      { label: "Format", value: ".3MF & .gcode.3mf (ZIP XML)" },
      { label: "Slicers", value: "Bambu, Orca, Prusa, Creality" },
      { label: "Thumbnail", value: "Auto-embedded in PNG/PDF quote" },
      { label: "Max File Size", value: "Up to 50 MB locally" }
    ],
    sections: [
      {
        heading: "Embedded Plate Thumbnail → Instant Client Quote",
        body: "When you drop a sliced Bambu Studio or OrcaSlicer .3MF file, 3D Cost & Profit automatically pulls the rendered plate preview and places it right onto your downloadable PNG and PDF client quote."
      },
      {
        heading: "Sliced .gcode.3mf vs Raw Geometry .3mf",
        body: "For exact to-the-minute time and AMS purge grams, export the sliced plate (.gcode.3mf) from your slicer. Need a quick ballpark before slicing? Drop a raw .STL instead."
      }
    ],
    faqs: [
      {
        q: "Why didn't my unsliced .3MF populate print hours?",
        a: "Unsliced .3MF project files only store 3D meshes and settings; slice the plate first and export as .gcode.3mf (or .gcode) so exact slicer time and gram predictions are embedded."
      },
      {
        q: "Does .3MF parsing happen offline in my browser?",
        a: "Yes. We unpack the .3MF container in-memory with client-side JSZip and never transmit geometry or G-code over the network."
      },
      {
        q: "Can I override the parsed filament price or markup?",
        a: "Absolutely — pick any saved spool from your inventory or type a custom $/kg price, adjust markup, or apply a client discount."
      }
    ],
    relatedSlugs: [
      "bambu-ams-purge-waste-calculator",
      "gcode-cost-calculator",
      "stl-weight-and-cost-calculator",
      "bambu-lab-p1s"
    ]
  },
  {
    slug: "gcode-cost-calculator",
    category: "workflow",
    shortLabel: "G-Code Print Cost & Time Calculator",
    metaTitle: "Online G-Code 3D Print Cost Calculator (Orca, Prusa, Bambu, Cura)",
    metaDescription:
      "Instant online .GCODE cost calculator: parse exact print hours, filament weight, and flush waste from OrcaSlicer, PrusaSlicer, Bambu Studio, and Cura G-code.",
    badge: ".GCODE Metadata Parser",
    h1: "Online G-Code 3D Print Cost & Profit Calculator",
    subtitle:
      "Already have a sliced .GCODE file? Drop it into your browser to read exact slicer header/footer metadata for filament weight, print duration, and multi-material purge waste in milliseconds.",
    ctaHref: "/?lang=en&currency=USD",
    ctaLabel: "Drop .GCODE File to Calculate Price",
    highlights: [
      "Supports Bambu Studio, OrcaSlicer, PrusaSlicer, SuperSlicer, Creality Print & UltiMaker Cura",
      "Converts Cura filament length (meters) to grams automatically when weight isn't listed",
      "Fast header/footer sampling handles large 40–50 MB G-code files smoothly",
      "Generates ready-to-send client quote text, PNG card, or PDF invoice"
    ],
    specCards: [
      { label: "Supported Slicers", value: "Orca, Bambu, Prusa, Cura, SuperSlicer" },
      { label: "Accuracy", value: "100% exact slicer time & weight" },
      { label: "Parse Speed", value: "< 50 ms in browser" },
      { label: "NDA Safe", value: "Zero cloud upload" }
    ],
    sections: [
      {
        heading: "Exact Slicer Telemetry Without Re-Opening Your Slicer",
        body: "Pull archived G-code from your SD card, Klipper Mainsail/Fluidd download folder, or team drive and turn it into an accurate commercial quote with current filament, power, and labor rates."
      },
      {
        heading: "Built for Klipper, Marlin & Bambu Workflows",
        body: "Whether you run a Klipper Voron 2.4, Ender-3 V3, Prusa MK4S, or Bambu fleet, your G-code comments automatically fill weight and print time."
      }
    ],
    faqs: [
      {
        q: "How does Cura G-code weight calculation work?",
        a: "Cura writes ';TIME:' in seconds and ';Filament used:' in meters. Our parser converts seconds to hours/minutes and multiplies 1.75mm filament meters by ~2.98 g/m automatically."
      },
      {
        q: "Is there a file size limit for G-code?",
        a: "Files up to 50 MB parse right in the browser by reading header and footer metadata blocks without freezing your tab."
      },
      {
        q: "Can I add post-processing hardware like heat-set inserts and magnets?",
        a: "Yes — toggle Labor and Hardware chips to include assembly minutes, brass inserts, screws, bearings, or magnets."
      }
    ],
    relatedSlugs: [
      "3mf-print-cost-calculator",
      "stl-weight-and-cost-calculator",
      "voron-2-4",
      "prusa-mk4s"
    ]
  },
  {
    slug: "stl-weight-and-cost-calculator",
    category: "workflow",
    shortLabel: "STL Weight, Volume & Price Estimator",
    metaTitle: "Online STL Weight, Volume (cm³) & 3D Print Cost Calculator",
    metaDescription:
      "Drop any binary or ASCII .STL file in your browser to preview in 3D, measure exact volume (cm³) & dimensions (mm), estimate gram weight by infill %, and quote a price.",
    badge: "Instant STL Estimator + 3D Viewer",
    h1: "Online .STL Volume, Weight & 3D Print Cost Calculator",
    subtitle:
      "When a customer DMs a raw .STL asking 'How much to print this?', don't waste 15 minutes opening a desktop slicer for leads that ghost. Drop the .STL in your browser — get interactive 3D preview, cm³ volume, estimated grams, time, and retail price in 3 seconds.",
    ctaHref: "/?lang=en&currency=USD",
    ctaLabel: "Drop .STL File & Preview in 3D",
    highlights: [
      "Exact signed-tetrahedron mesh volume (cm³) & X × Y × Z bounding dimensions (mm)",
      "Interactive WebGL 3D viewer rendered in your selected filament spool color",
      "One-tap infill presets (15%, 20%, 40%, 100%) accounting for perimeters/walls",
      "Auto-captures a 3D snapshot directly onto your PNG & PDF client quote"
    ],
    specCards: [
      { label: "STL Formats", value: "Binary & ASCII .STL" },
      { label: "3D Preview", value: "Interactive WebGL + spool color" },
      { label: "Infill Presets", value: "15% · 20% · 40% · 100% solid" },
      { label: "Privacy", value: "100% client-side geometry" }
    ],
    sections: [
      {
        heading: "Quote Incoming Client DMs From Your Phone or Laptop",
        body: "Because STL volume and weight estimation runs right in mobile Safari, Chrome, or Telegram without a desktop slicer, you can reply to Instagram, Facebook Marketplace, or email leads while they are still warm."
      },
      {
        heading: "Works for Both FDM Filament and SLA Resin",
        body: "Toggle between FDM (wall shell + infill density heuristic) and SLA (solid/hollowed photopolymer resin density + layer-height time estimate) with one click."
      }
    ],
    faqs: [
      {
        q: "How accurate is STL weight estimation without slicing?",
        a: "Mesh volume in cm³ is mathematically exact for watertight STLs. Estimated FDM weight (accounting for shell walls + chosen infill %) is typically within 85%–95% of final sliced weight — ideal for fast preliminary quotes."
      },
      {
        q: "Does the 3D viewer upload my STL to a cloud server?",
        a: "No. Both triangle parsing and WebGL rendering execute entirely inside your browser."
      },
      {
        q: "Can I include the 3D model preview on the client's quote?",
        a: "Yes — the WebGL viewer automatically snapshots your model in the chosen spool color and embeds it in the exported PNG quote card and PDF invoice."
      }
    ],
    relatedSlugs: [
      "3d-print-quote-generator",
      "3mf-print-cost-calculator",
      "resin-3d-print-cost-calculator",
      "3d-print-pricing-calculator"
    ]
  },
  {
    slug: "resin-3d-print-cost-calculator",
    category: "workflow",
    shortLabel: "SLA / MSLA Resin 3D Print Cost Calculator",
    metaTitle: "Resin 3D Printing Cost Calculator (SLA / MSLA Price per mL & Gram)",
    metaDescription:
      "Calculate true SLA/MSLA resin 3D printing costs: photopolymer resin volume, support waste, LCD screen & FEP wear, IPA wash/cure labor, and miniature pricing.",
    badge: "SLA / MSLA Resin Pricing",
    h1: "SLA & MSLA Resin 3D Printing Cost Calculator",
    subtitle:
      "Resin printing costs far more than bottle price per milliliter: supports, IPA wash fluid, nitrile gloves, LCD screen/ACF film replacement, and post-cure cleanup add up fast. Price miniatures, dental models, and prototypes profitably.",
    ctaHref: "/?lang=en&currency=USD&type=SLA&watts=85&printerCost=349&lifespan=2000",
    ctaLabel: "Open SLA Resin Cost Calculator",
    highlights: [
      "Dedicated SLA mode with resin bottle pricing, support waste % & consumable hardware",
      "Realistic 2,000-hour MSLA LCD/printer amortization & wash/cure labor tracking",
      "Drop raw .STL files for instant cm³ / mL volume & Z-height print time estimation",
      "Batch pricing for full build plates of 28mm/32mm tabletop miniatures"
    ],
    specCards: [
      { label: "Resin Density", value: "~1.10–1.15 g/cm³ (1 mL ≈ 1.1 g)" },
      { label: "Typical Waste + Supports", value: "15%–30% extra resin" },
      { label: "Consumables", value: "IPA, gloves, FEP/ACF, LCD screen" },
      { label: "Time Driver", value: "Model Z-height (not XY count)" }
    ],
    sections: [
      {
        heading: "Don't Forget Hidden Resin Consumables",
        body: "Use the Hardware/Consumables chip for IPA alcohol, gloves, paper towels, and packaging ($1–$3 per plate), and set printer lifespan around 2,000 hours so LCD screen and release-film replacements are paid for by client orders."
      },
      {
        heading: "Full-Plate Batch Economics for Miniatures",
        body: "On MSLA printers like Elegoo Saturn and Mars, printing 10 miniatures of the same Z-height takes the exact same hours as printing 1 — enter your batch quantity to see unit cost drop and margin soar."
      }
    ],
    faqs: [
      {
        q: "How do I account for resin supports and wash loss?",
        a: "If you drop an unsupported .STL, set the Waste/Support buffer to 20%–30% (or enter total supported mL/grams from Chitubox or Lychee directly in the weight field)."
      },
      {
        q: "Should I enter resin price per kilogram or per liter?",
        a: "Standard photopolymer resin bottles (1000g or 1L) are nearly 1:1 in practice (~1.1 g/mL), so entering your 1 kg bottle price works seamlessly with gram estimates."
      },
      {
        q: "Can I save both FDM filaments and SLA resins in one workshop?",
        a: "Yes — materials and printers are tagged FDM or SLA and filter automatically when you switch the top FDM/SLA toggle."
      }
    ],
    relatedSlugs: [
      "elegoo-saturn-4-ultra",
      "elegoo-mars-5-ultra",
      "anycubic-photon-mono-m7",
      "stl-weight-and-cost-calculator"
    ]
  },
  {
    slug: "3d-print-quote-generator",
    category: "workflow",
    shortLabel: "3D Printing Client Quote & Invoice Generator",
    metaTitle: "Free 3D Print Quote Generator — 1-Click PNG Card & A4 PDF Estimate",
    metaDescription:
      "Generate clean, branded 3D printing quotes in 1 click: copy visual PNG quote cards to clipboard for DMs, export A4 PDF estimates with your shop logo, or copy text.",
    badge: "Client Quote & PDF Builder",
    h1: "Free 3D Printing Quote & PDF Estimate Generator",
    subtitle:
      "Replying to customers with a bare number in DMs triggers price haggling. Send a clean, itemized visual PNG quote card or branded A4 PDF estimate with 3D model preview, material specs, quantity discount, and shop contacts in one click.",
    ctaHref: "/?lang=en&currency=USD",
    ctaLabel: "Create a 3D Print Quote Now",
    highlights: [
      "1-click PNG Quote Card copied straight to clipboard for Instagram, Discord, WhatsApp & Telegram",
      "Formatted A4 PDF quote with your custom workshop name, logo & contact details",
      "Shows client-friendly summary (hides your internal markup % & cost breakdown)",
      "Embeds 3D STL render or 3MF plate thumbnail automatically"
    ],
    specCards: [
      { label: "Export Formats", value: "PNG Card · A4 PDF · Clean Text" },
      { label: "Client Privacy", value: "Hides internal profit & markup %" },
      { label: "Custom Branding", value: "Shop Logo, Name & Contacts" },
      { label: "Discounts", value: "% or Fixed discount line item" }
    ],
    sections: [
      {
        heading: "Close More Custom Print Orders Without Haggling",
        body: "Clients trust structured quotes showing part name, material/color, print technology, quantity, unit price, and any volume discount — while keeping your internal kWh rate and profit margin private."
      },
      {
        heading: "Built for Fast Messenger & B2B Workflows",
        body: "Hit 'PNG Card' to paste a crisp 1080px visual card directly into chat, 'Text' for quick SMS/messenger replies, or 'PDF' when quoting schools, engineers, and corporate buyers."
      }
    ],
    faqs: [
      {
        q: "Does the client see my internal cost or profit margin on the quote?",
        a: "No. Client PNG cards, PDFs, and short text receipts only display project specs, material, quantity, optional discount, and the final price to pay. Your internal cost breakdown stays visible only to you."
      },
      {
        q: "Can I add my own print shop logo and contact info?",
        a: "Yes — open Workshop Settings (gear icon) to upload your logo, set your studio name, and add your website, email, or social handle."
      },
      {
        q: "Can I track quoted orders after sending them?",
        a: "Yes — save any quote to Orders in one click and move its status from Quote → Printing → Ready → Paid."
      }
    ],
    relatedSlugs: [
      "3d-print-pricing-calculator",
      "stl-weight-and-cost-calculator",
      "etsy-3d-print-profit-calculator",
      "3mf-print-cost-calculator"
    ]
  }
]

export const SEO_CALCULATOR_PAGES: SeoCalculatorPageConfig[] = [
  ...WORKFLOW_CALCULATORS,
  ...PRINTER_SEEDS.map(buildPrinterCalculatorConfig)
]

export const getSeoCalculatorBySlug = (slug: string): SeoCalculatorPageConfig | undefined =>
  SEO_CALCULATOR_PAGES.find((page) => page.slug === slug)
