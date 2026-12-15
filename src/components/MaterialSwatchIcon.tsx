"use client"

import type { PrintType } from "@/types/calculator"

interface MaterialSwatchIconProps {
  type: PrintType
  color: string
  size?: "sm" | "md" | "lg"
}

const SIZE_CLASS: Record<"sm" | "md" | "lg", string> = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-9 w-9"
}

export const MaterialSwatchIcon = ({ type, color, size = "md" }: MaterialSwatchIconProps) => {
  const isWhite = color.toUpperCase() === "#FFFFFF"
  const strokeColor = isWhite ? "#94A3B8" : "rgba(0,0,0,0.22)"

  if (type === "SLA") {
    // Resin droplet icon
    return (
      <svg
        viewBox="0 0 32 32"
        className={`${SIZE_CLASS[size]} shrink-0`}
        aria-hidden="true"
      >
        <path
          d="M16 3C16 3 6.5 13.4 6.5 20.2C6.5 25.5 10.75 29.5 16 29.5C21.25 29.5 25.5 25.5 25.5 20.2C25.5 13.4 16 3 16 3Z"
          fill={color}
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M12.2 21.2C12.2 23.4 13.7 25 15.6 25.3"
          fill="none"
          stroke={isWhite ? "#CBD5E1" : "rgba(255,255,255,0.65)"}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  // FDM filament spool icon
  return (
    <svg
      viewBox="0 0 32 32"
      className={`${SIZE_CLASS[size]} shrink-0`}
      aria-hidden="true"
    >
      {/* Outer flange */}
      <circle
        cx="16"
        cy="16"
        r="13.5"
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.8"
      />
      {/* Filament winding ring */}
      <circle
        cx="16"
        cy="16"
        r="11.5"
        fill={color}
        stroke={strokeColor}
        strokeWidth="1.2"
      />
      {/* Subtle filament thread groove */}
      <circle
        cx="16"
        cy="16"
        r="8.2"
        fill="none"
        stroke={isWhite ? "#CBD5E1" : "rgba(255,255,255,0.3)"}
        strokeWidth="1.2"
        strokeDasharray="3 2.5"
      />
      {/* Spool center hub */}
      <circle
        cx="16"
        cy="16"
        r="4.5"
        className="fill-[#F3F6F5] dark:fill-[#151B20]"
        stroke={strokeColor}
        strokeWidth="1.4"
      />
      {/* Spool filament tail */}
      <path
        d="M25.5 23.5L29 27"
        stroke={isWhite ? "#94A3B8" : color}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}
