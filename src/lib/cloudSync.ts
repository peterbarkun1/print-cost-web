import type { Filament, HistoryItem, Printer, WorkshopSettings } from "@/types/calculator"
import { getSupabaseClient } from "@/lib/supabaseClient"

export interface CloudWorkspacePayload {
  settings: WorkshopSettings
  filaments: Filament[]
  printers: Printer[]
  history: HistoryItem[]
  updatedAt?: string
}

const STARTER_ID_PREFIX = "starter-"

export const isStarterPresetId = (id: string): boolean => id.startsWith(STARTER_ID_PREFIX)

export const mergeById = <T extends { id: string }>(localItems: T[], cloudItems: T[]): T[] => {
  const map = new Map<string, T>()
  cloudItems.forEach((item) => map.set(item.id, item))
  localItems.forEach((item) => {
    if (!map.has(item.id)) {
      map.set(item.id, item)
    }
  })
  return Array.from(map.values())
}

export const mergeLocalIntoCloud = <T extends { id: string }>(localItems: T[], cloudItems: T[]): T[] => {
  const map = new Map<string, T>()
  cloudItems.forEach((item) => map.set(item.id, item))
  localItems.forEach((item) => {
    if (isStarterPresetId(item.id)) return
    if (!map.has(item.id)) {
      map.set(item.id, item)
    }
  })
  return Array.from(map.values())
}

export const pullCloudWorkspace = async (userId: string): Promise<CloudWorkspacePayload | null> => {
  const supabase = getSupabaseClient()
  if (!supabase) return null

  const { data, error } = await supabase
    .from("user_workspaces")
    .select("settings, filaments, printers, history, updated_at")
    .eq("user_id", userId)
    .maybeSingle()

  if (error || !data) return null

  return {
    settings: data.settings as WorkshopSettings,
    filaments: Array.isArray(data.filaments) ? (data.filaments as Filament[]) : [],
    printers: Array.isArray(data.printers) ? (data.printers as Printer[]) : [],
    history: Array.isArray(data.history) ? (data.history as HistoryItem[]) : [],
    updatedAt: typeof data.updated_at === "string" ? data.updated_at : undefined
  }
}

export const pushCloudWorkspace = async (
  userId: string,
  payload: CloudWorkspacePayload
): Promise<boolean> => {
  const supabase = getSupabaseClient()
  if (!supabase) return false

  const { error } = await supabase.from("user_workspaces").upsert(
    {
      user_id: userId,
      settings: payload.settings,
      filaments: payload.filaments,
      printers: payload.printers,
      history: payload.history,
      updated_at: new Date().toISOString()
    },
    { onConflict: "user_id" }
  )

  return !error
}

export const deleteCloudAccount = async (): Promise<{ ok: boolean; error?: string }> => {
  const supabase = getSupabaseClient()
  if (!supabase) return { ok: false, error: "Cloud sync not configured" }

  const { error } = await supabase.rpc("delete_own_account")
  if (error) {
    return { ok: false, error: error.message }
  }
  await supabase.auth.signOut()
  return { ok: true }
}
