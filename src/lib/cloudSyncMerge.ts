import type { WorkshopSettings } from "../types/calculator.ts"

export interface MergeLastWriteOptions {
  preferLocalOnTie?: boolean
  ignoreLocalStarters?: boolean
}

const STARTER_ID_PREFIX = "starter-"

export const isStarterPresetId = (id: string): boolean => id.startsWith(STARTER_ID_PREFIX)

const toTimestamp = (value?: number): number =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 0

export const mergeByLastWrite = <T extends { id: string; updatedAt?: number }>(
  localItems: T[],
  cloudItems: T[],
  options: MergeLastWriteOptions = {}
): T[] => {
  const { preferLocalOnTie = false, ignoreLocalStarters = false } = options
  const map = new Map<string, T>()

  cloudItems.forEach((item) => {
    map.set(item.id, item)
  })

  localItems.forEach((localItem) => {
    if (ignoreLocalStarters && isStarterPresetId(localItem.id)) return
    const cloudItem = map.get(localItem.id)
    if (!cloudItem) {
      map.set(localItem.id, localItem)
      return
    }
    const localTs = toTimestamp(localItem.updatedAt)
    const cloudTs = toTimestamp(cloudItem.updatedAt)
    if (localTs > cloudTs || (localTs === cloudTs && preferLocalOnTie)) {
      map.set(localItem.id, localItem)
    }
  })

  return Array.from(map.values())
}

export const mergeSettingsByLastWrite = (
  localSettings: WorkshopSettings,
  cloudSettings: WorkshopSettings | undefined,
  preferLocalOnTie = false
): WorkshopSettings => {
  if (!cloudSettings) return localSettings
  const localTs = toTimestamp(localSettings.updatedAt)
  const cloudTs = toTimestamp(cloudSettings.updatedAt)
  if (localTs > cloudTs || (localTs === cloudTs && preferLocalOnTie)) {
    return { ...cloudSettings, ...localSettings }
  }
  return { ...localSettings, ...cloudSettings }
}

export const mergeById = <T extends { id: string; updatedAt?: number }>(
  localItems: T[],
  cloudItems: T[]
): T[] => mergeByLastWrite(localItems, cloudItems, { preferLocalOnTie: false, ignoreLocalStarters: false })

export const mergeLocalIntoCloud = <T extends { id: string; updatedAt?: number }>(
  localItems: T[],
  cloudItems: T[]
): T[] => mergeByLastWrite(localItems, cloudItems, { preferLocalOnTie: false, ignoreLocalStarters: true })

export const isRemoteNewerThan = (remoteUpdatedAt?: string, lastKnownUpdatedAt?: string | null): boolean => {
  if (!remoteUpdatedAt) return false
  if (!lastKnownUpdatedAt) return true
  const remoteMs = Date.parse(remoteUpdatedAt)
  const knownMs = Date.parse(lastKnownUpdatedAt)
  if (!Number.isFinite(remoteMs) || !Number.isFinite(knownMs)) {
    return remoteUpdatedAt !== lastKnownUpdatedAt
  }
  return remoteMs > knownMs
}
