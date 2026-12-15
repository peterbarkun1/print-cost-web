"use client"

import { useRef, useState } from "react"
import type { ChangeEvent, DragEvent, KeyboardEvent } from "react"
import { FileUp, CheckCircle2, AlertCircle, X, Layers } from "lucide-react"
import type { SlicerParseResult } from "@/types/calculator"
import type { AppStrings } from "@/lib/i18n"
import { parseSlicerFile } from "@/lib/slicerParser"

interface SlicerDropzoneProps {
  str: AppStrings
  parsedFile: SlicerParseResult | null
  onParsed: (result: SlicerParseResult) => void
  onClear: () => void
}

export const SlicerDropzone = ({ str, parsedFile, onParsed, onClear }: SlicerDropzoneProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isParsing, setIsParsing] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleFile = async (file: File) => {
    setErrorMsg(null)
    setIsParsing(true)
    try {
      const result = await parseSlicerFile(file)
      const hasAnyData =
        result.weightGrams !== undefined ||
        result.hours !== undefined ||
        result.minutes !== undefined ||
        result.previewDataUrl !== undefined

      if (!hasAnyData) {
        setErrorMsg(str.dropzoneError)
        return
      }
      onParsed(result)
    } catch {
      setErrorMsg(str.dropzoneError)
    } finally {
      setIsParsing(false)
    }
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

  return (
    <div className="rounded-2xl border border-[#DFE8E5] bg-white p-4 shadow-xs dark:border-[#242E36] dark:bg-[#151B20]">
      <input
        ref={inputRef}
        type="file"
        accept=".3mf,.gcode,.gco,.g"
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
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
            isDragging
              ? "border-[#0E8A63] bg-[#D9F3E8]/40 dark:border-[#22C58B] dark:bg-[#103327]/50"
              : "border-[#C8D6D1] bg-[#F3F6F5]/70 hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B]/50 dark:hover:border-[#22C58B]"
          }`}
        >
          <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D9F3E8] text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
            <FileUp className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-[#101B18] dark:text-[#F2F6F5]">
            {isParsing ? "..." : str.dropzoneTitle}
          </p>
          <p className="mt-1 max-w-lg text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
            {str.dropzoneSubtitle}
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#ECF2F0] p-3 dark:bg-[#1C242B]">
          <div className="flex items-center gap-3">
            {parsedFile.previewDataUrl ? (
              <img
                src={parsedFile.previewDataUrl}
                alt={parsedFile.fileName}
                className="h-14 w-14 rounded-lg border border-[#C8D6D1] bg-white object-contain p-1 dark:border-[#323E48] dark:bg-[#0D1114]"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#D9F3E8] text-[#0E8A63] dark:bg-[#103327] dark:text-[#22C58B]">
                <Layers className="h-6 w-6" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#0E8A63] dark:text-[#22C58B]" />
                <span className="text-sm font-semibold text-[#101B18] dark:text-[#F2F6F5]">
                  {parsedFile.fileName}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap gap-2 text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
                {parsedFile.weightGrams !== undefined && (
                  <span className="rounded-md bg-white px-2 py-0.5 font-medium dark:bg-[#151B20]">
                    {parsedFile.weightGrams} {str.gramsShort}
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
