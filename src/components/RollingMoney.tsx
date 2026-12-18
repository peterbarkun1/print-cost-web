"use client"

import { formatMoney } from "@/lib/calculations"

interface RollingMoneyProps {
  value: number
  currencySymbol: string
  prefix?: string
  className?: string
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

export const RollingMoney = ({ value, currencySymbol, prefix = "", className = "" }: RollingMoneyProps) => {
  const formatted = `${prefix}${formatMoney(value, currencySymbol)}`

  return (
    <span className={`inline-flex flex-wrap items-baseline tabular-nums ${className}`} aria-label={formatted}>
      {Array.from(formatted).map((char, index) => {
        const digit = char >= "0" && char <= "9" ? Number(char) : -1
        if (digit === -1) {
          return (
            <span key={`c-${index}-${char}`} aria-hidden="true" className="inline-block whitespace-pre">
              {char}
            </span>
          )
        }

        return (
          <span
            key={`d-${index}`}
            aria-hidden="true"
            className="relative inline-block h-[1.15em] overflow-hidden align-bottom leading-[1.15em]"
          >
            <span
              className="flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none"
              style={{ transform: `translateY(-${digit * 10}%)` }}
            >
              {DIGITS.map((d) => (
                <span key={d} className="block h-[1.15em] leading-[1.15em]">
                  {d}
                </span>
              ))}
            </span>
          </span>
        )
      })}
    </span>
  )
}
