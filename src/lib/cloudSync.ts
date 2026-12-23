import type {
  Filament,
  FounderSpotsStatus,
  HistoryItem,
  Printer,
  UserEntitlement,
  UserPlanCode,
  WorkshopSettings
} from "@/types/calculator"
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

const VALID_PLANS = new Set<UserPlanCode>(["free", "founder_lifetime", "maker_pro", "shop_pro"])

export const pullUserEntitlement = async (userId: string): Promise<UserEntitlement | null> => {
  const supabase = getSupabaseClient()
  if (!supabase) return null

  const { data, error } = await supabase
    .from("user_entitlements")
    .select("plan, founder_number, status")
    .eq("user_id", userId)
    .maybeSingle()

  if (error || !data) return null

  const rawPlan = typeof data.plan === "string" && VALID_PLANS.has(data.plan as UserPlanCode)
    ? (data.plan as UserPlanCode)
    : "free"

  return {
    plan: rawPlan,
    founderNumber: typeof data.founder_number === "number" ? data.founder_number : null,
    status: typeof data.status === "string" ? data.status : "active"
  }
}

export const fetchFounderSpotsStatus = async (): Promise<FounderSpotsStatus | null> => {
  const supabase = getSupabaseClient()
  if (!supabase) return null

  const { data, error } = await supabase.rpc("get_founder_spots_status")
  if (error || !data || typeof data !== "object") return null

  const record = data as Record<string, unknown>
  const total = typeof record.total === "number" ? record.total : 25
  const claimed = typeof record.claimed === "number" ? record.claimed : 0
  const remaining = typeof record.remaining === "number" ? record.remaining : Math.max(total - claimed, 0)

  return { total, claimed, remaining }
}
