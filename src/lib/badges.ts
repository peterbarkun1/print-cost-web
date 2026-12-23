import type { AppStrings } from "@/lib/i18n"

export type BadgeId =
  | "founder_lifetime"
  | "founder_promo"
  | "shop_pro"
  | "maker_pro"

export interface BadgeDescriptor {
  id: BadgeId
  title: string
  howToEarnLabel: string
  howToEarn: string
  perkLabel: string
  perk: string
}

export const buildFounderLifetimeBadge = (str: AppStrings, founderNumber: number | null): BadgeDescriptor => ({
  id: "founder_lifetime",
  title: str.founderBadgeLabel.replace("{num}", String(founderNumber ?? 1)),
  howToEarnLabel: str.founderHowToEarnLabel,
  howToEarn: str.founderHowToEarnDesc,
  perkLabel: str.founderPerkLabel,
  perk: str.founderPerkDesc
})

export const buildFounderPromoBadge = (
  str: AppStrings,
  remaining: number,
  total: number
): BadgeDescriptor => ({
  id: "founder_promo",
  title: str.founderPromoTitle,
  howToEarnLabel: str.founderHowToEarnLabel,
  howToEarn: str.founderSpotsRemaining
    .replace("{remaining}", String(remaining))
    .replace("{total}", String(total)),
  perkLabel: str.founderPerkLabel,
  perk: str.founderPerkDesc
})
