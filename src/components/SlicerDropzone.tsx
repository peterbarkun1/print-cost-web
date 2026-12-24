"use client"

import { useRef, useState } from "react"
import type { ChangeEvent, DragEvent, KeyboardEvent, MouseEvent } from "react"
import { CheckCircle2, AlertCircle, X, Layers, Box, Sparkles } from "lucide-react"
import type { LanguageCode, PrintType, SlicerParseResult } from "@/types/calculator"
import type { AppStrings } from "@/lib/i18n"
import { getUiExtrasStrings } from "@/lib/uiExtrasI18n"
import { estimateFromStlVolume, parseSlicerFile, parseStlBuffer } from "@/lib/slicerParser"
import { createDemoGearStlBuffer } from "@/lib/demoStl"
import { MAX_SLICER_FILE_BYTES } from "@/lib/security"
import { StlViewer } from "@/components/StlViewer"

interface SlicerDropzoneProps {
  str: AppStrings
  language?: LanguageCode
  parsedFile: SlicerParseResult | null
  printType: PrintType
  modelColor?: string
  onParsed: (result: SlicerParseResult) => void
  onPreviewSnapshot?: (dataUrl: string) => void
  onClear: () => void
}

const STL_INFILL_OPTIONS = [15, 20, 40, 100]

export const SlicerDropzone = ({
  str,
  language = "en",
  parsedFile,
  printType,
  modelColor,
  onParsed,
  onPreviewSnapshot,
  onClear
}: SlicerDropzoneProps) => {
  const extrasStr = getUiExtrasStrings(language)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isParsing, setIsParsing] = useState(false)
  const [stlInfill, setStlInfill] = useState(20)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleFile = async (file: File) => {
    setErrorMsg(null)
    if (file.size > MAX_SLICER_FILE_BYTES) {
      setErrorMsg(str.dropzoneSizeError)
      return
    }
    setIsParsing(true)
    try {
      const result = await parseSlicerFile(file, printType)
      const hasAnyData =
        result.weightGrams !== undefined ||
        result.hours !== undefined ||
        result.minutes !== undefined ||
        result.previewDataUrl !== undefined ||
        result.volumeCm3 !== undefined

      if (!hasAnyData) {
        setErrorMsg(str.dropzoneError)
        return
      }
      if (result.format === "stl") {
        setStlInfill(printType === "SLA" ? 100 : 20)
      }
      onParsed(result)
    } catch {
      setErrorMsg(str.dropzoneError)
    } finally {
      setIsParsing(false)
    }
  }

  const handleInfillSelect = (infill: number) => {
    setStlInfill(infill)
    if (!parsedFile || parsedFile.format !== "stl" || !parsedFile.volumeCm3) return
    const est = estimateFromStlVolume(parsedFile.volumeCm3, infill, printType, parsedFile.dimensionsMm?.z)
    onParsed({
      ...parsedFile,
      weightGrams: est.weightGrams,
      hours: est.hours,
      minutes: est.minutes
    })
  }

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (!file) return
    void handleFile(file)
  }

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    void handleFile(file)
    e.target.value = ""
  }

  const handleOpenPicker = () => {
    inputRef.current?.click()
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      handleOpenPicker()
    }
  }

  const handleLoadDemo = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    setErrorMsg(null)
    const demoInfill = printType === "SLA" ? 100 : 20
    const buffer = createDemoGearStlBuffer()
    const result = parseStlBuffer(buffer, "demo-gear.stl", demoInfill, printType)
    setStlInfill(demoInfill)
    onParsed(result)
  }

  return (
    <div className="rounded-2xl border border-[#DFE8E5] bg-white p-4 shadow-xs dark:border-[#242E36] dark:bg-[#151B20]">
      <input
        ref={inputRef}
        type="file"
        accept=".stl,.3mf,.gcode,.gco,.g"
        onChange={handleInputChange}
        className="hidden"
        aria-label={str.dropzoneTitle}
      />

      {!parsedFile ? (
        <div
          role="button"
          tabIndex={0}
          aria-label={str.dropzoneTitle}
          onClick={handleOpenPicker}
          onKeyDown={handleKeyDown}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed px-4 py-5 text-center transition-all sm:flex-row sm:justify-between sm:gap-5 sm:px-6 sm:text-left ${
            isDragging
              ? "border-[#0E8A63] bg-[#D9F3E8]/40 dark:border-[#22C58B] dark:bg-[#103327]/50"
              : "border-[#C8D6D1] bg-gradient-to-br from-[#F3F6F5] via-[#F3F6F5] to-[#E6F4EE]/70 hover:border-[#0E8A63] dark:border-[#323E48] dark:from-[#1C242B]/70 dark:via-[#1C242B]/50 dark:to-[#103327]/35 dark:hover:border-[#22C58B]"
          }`}
        >
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center">
            {/* Isometric 3D Print Cube Illustration */}
            <div
              aria-hidden="true"
              className={`relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#0E8A63]/20 bg-white/90 shadow-xs transition-transform duration-300 ease-[cubic-bezier(0.34,1.45,0.64,1)] group-hover:-translate-y-0.5 dark:border-[#22C58B]/25 dark:bg-[#151B20] ${
                isDragging ? "-translate-y-1.5 scale-110" : "translate-y-0 scale-100"
              }`}
            >
              <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none">
                <path d="M32 8L52 19.5V42.5L32 54L12 42.5V19.5L32 8Z" fill="#0E8A63" fillOpacity="0.12" />
                <path d="M32 8L52 19.5L32 31L12 19.5L32 8Z" fill="#22C58B" fillOpacity="0.35" stroke="#0E8A63" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M12 19.5L32 31V54L12 42.5V19.5Z" fill="#0E8A63" fillOpacity="0.22" stroke="#0E8A63" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M52 19.5L32 31V54L52 42.5V19.5Z" fill="#0E8A63" fillOpacity="0.45" stroke="#0E8A63" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M18 35.5L32 43.5L46 35.5" stroke="#22C58B" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="3 3" />
                <path d="M18 28.5L32 36.5L46 28.5" stroke="#22C58B" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="3 3" />
              </svg>
            </div>

            <div className="min-w-0">
              <p className="text-sm font-bold text-[#101B18] dark:text-[#F2F6F5]">
                {isParsing ? "..." : str.dropzoneTitle}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
                <span className="rounded-md bg-[#D9F3E8] px-1.5 py-0.5 text-[10px] font-extrabold text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
                  .STL
                </span>
                <span className="rounded-md bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-extrabold text-sky-700 dark:text-sky-300">
                  .3MF
                </span>
                <span className="rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-700 dark:text-amber-300">
                  .GCODE
                </span>
              </div>
              <p className="mt-1.5 max-w-md text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
                {str.dropzoneSubtitle}
              </p>
            </div>
          </div>

          <div className="mt-3 flex shrink-0 flex-col items-center gap-1.5 sm:mt-0 sm:items-end">
            <button
              type="button"
              onClick={handleLoadDemo}
              aria-label={extrasStr.tryDemoStl}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E8A63]/35 bg-white px-3 py-1.5 text-xs font-bold text-[#0E8A63] shadow-xs transition hover:border-[#0E8A63] hover:bg-[#D9F3E8]/50 active:scale-95 dark:border-[#22C58B]/35 dark:bg-[#151B20] dark:text-[#22C58B] dark:hover:border-[#22C58B] dark:hover:bg-[#103327]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{extrasStr.tryDemoStl}</span>
            </button>
            <span className="text-[10px] font-medium text-[#5D6F6A] dark:text-[#93A3AE]">
              {str.dropzoneLimitHint}
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-3 rounded-xl bg-[#ECF2F0] p-3 dark:bg-[#1C242B]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {parsedFile.previewDataUrl ? (
                <img
                  src={parsedFile.previewDataUrl}
                  alt={parsedFile.fileName}
                  className="h-14 w-14 rounded-lg border border-[#C8D6D1] bg-white object-contain p-1 dark:border-[#323E48] dark:bg-[#0D1114]"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#D9F3E8] text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
                  {parsedFile.format === "stl" ? <Box className="h-6 w-6" /> : <Layers className="h-6 w-6" />}
                </div>
              )}
              <div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0E8A63] dark:text-[#22C58B]" />
                  <span className="text-sm font-semibold text-[#101B18] dark:text-[#F2F6F5]">
                    {parsedFile.fileName}
                  </span>
                  {parsedFile.isEstimated && (
                    <span className="rounded-md bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">
                      {str.stlEstimatedHint}
                    </span>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap gap-2 text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
                  {parsedFile.dimensionsMm && (
                    <span className="rounded-md bg-white px-2 py-0.5 font-medium dark:bg-[#151B20]">
                      {parsedFile.dimensionsMm.x} × {parsedFile.dimensionsMm.y} × {parsedFile.dimensionsMm.z} mm
                    </span>
                  )}
                  {parsedFile.volumeCm3 !== undefined && (
                    <span className="rounded-md bg-white px-2 py-0.5 font-medium dark:bg-[#151B20]">
                      {parsedFile.volumeCm3} cm³
                    </span>
                  )}
                  {parsedFile.weightGrams !== undefined && (
                    <span className="rounded-md bg-white px-2 py-0.5 font-medium dark:bg-[#151B20]">
                      ~{parsedFile.weightGrams} {str.gramsShort}
                    </span>
                  )}
                  {parsedFile.purgeGrams !== undefined && (
                    <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-medium text-amber-700 dark:text-amber-300">
                      AMS +{parsedFile.purgeGrams} {str.gramsShort}
                    </span>
                  )}
                  {(parsedFile.hours !== undefined || parsedFile.minutes !== undefined) && (
                    <span className="rounded-md bg-white px-2 py-0.5 font-medium dark:bg-[#151B20]">
                      {parsedFile.hours ?? 0}{str.hoursShort} {parsedFile.minutes ?? 0}{str.minutesShort}
                    </span>
                  )}
                  {parsedFile.materialType && (
                    <span className="rounded-md bg-white px-2 py-0.5 font-medium dark:bg-[#151B20]">
                      {parsedFile.materialType}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClear}
              aria-label={str.dropzoneClear}
              className="inline-flex items-center gap-1 rounded-lg border border-[#C8D6D1] bg-white px-3 py-1.5 text-xs font-medium text-[#5D6F6A] transition hover:text-[#DC2626] dark:border-[#323E48] dark:bg-[#151B20] dark:text-[#93A3AE] dark:hover:text-[#F87171]"
            >
              <X className="h-3.5 w-3.5" />
              {str.dropzoneClear}
            </button>
          </div>

          {parsedFile.format === "stl" && parsedFile.stlMesh && (
            <StlViewer
              mesh={parsedFile.stlMesh}
              colorHex={modelColor}
              onSnapshot={onPreviewSnapshot}
            />
          )}

          {parsedFile.format === "stl" && parsedFile.volumeCm3 !== undefined && (
            <div className="flex flex-wrap items-center gap-2 border-t border-[#C8D6D1]/60 pt-2.5 dark:border-[#323E48]">
              <span className="text-xs font-semibold text-[#5D6F6A] dark:text-[#93A3AE]">
                {str.stlInfillLabel}:
              </span>
              {STL_INFILL_OPTIONS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => handleInfillSelect(pct)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    stlInfill === pct
                      ? "bg-[#0E8A63] text-white dark:bg-[#22C58B] dark:text-[#0D1114]"
                      : "border border-[#C8D6D1] bg-white text-[#5D6F6A] hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#151B20] dark:text-[#93A3AE]"
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-red-500/10 px-3 py-2 text-xs text-[#DC2626] dark:text-[#F87171]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  )
}
