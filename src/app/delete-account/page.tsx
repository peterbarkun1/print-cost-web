"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AlertTriangle, CheckCircle2, Trash2 } from "lucide-react"
import { getSupabaseClient } from "@/lib/supabaseClient"
import { deleteCloudAccount } from "@/lib/cloudSync"

const DeleteAccountPage = () => {
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isDeleted, setIsDeleted] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    const supabase = getSupabaseClient()
    if (!supabase) return
    void supabase.auth.getSession().then(({ data }) => {
      setUserEmail(data.session?.user?.email ?? null)
    })
  }, [])

  const handleDelete = async () => {
    setErrorMsg(null)
    setIsDeleting(true)
    try {
      const res = await deleteCloudAccount()
      if (!res.ok) {
        setErrorMsg(res.error ?? "Failed to delete account")
        return
      }
      setUserEmail(null)
      setIsDeleted(true)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F3F6F5] px-4 py-10 text-[#101B18] dark:bg-[#0D1114] dark:text-[#F2F6F5]">
      <div className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-[#DFE8E5] bg-white p-6 shadow-xs sm:p-10 dark:border-[#242E36] dark:bg-[#151B20]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DFE8E5] pb-5 dark:border-[#242E36]">
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="3D Cost & Profit" className="h-10 w-10 rounded-xl object-cover" />
            <div>
              <h1 className="text-xl font-extrabold">Delete Account / Удаление аккаунта</h1>
              <p className="text-xs text-[#5D6F6A] dark:text-[#93A3AE]">3D Cost &amp; Profit · Petr&apos;s Barkun Workshop</p>
            </div>
          </div>
          <Link
            href="/"
            className="rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-1.5 text-xs font-semibold text-[#101B18] transition hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5]"
          >
            ← Back to App
          </Link>
        </div>

        <div className="space-y-3 text-sm text-[#5D6F6A] dark:text-[#93A3AE]">
          <p>
            Deleting your <strong>3D Cost &amp; Profit</strong> account permanently removes your authentication record
            (email) and all synced cloud data (filaments, printers, order history, and workshop settings) from our
            servers immediately. Local data stored on your device is not affected unless you clear browser/app storage.
          </p>
          <p>
            Удаление аккаунта <strong>3D Cost &amp; Profit</strong> безвозвратно стирает вашу учётную запись (email) и
            все синхронизированные облачные данные (катушки, принтеры, историю заказов и настройки мастерской) с наших
            серверов.
          </p>
        </div>

        {isDeleted ? (
          <div className="flex items-center gap-3 rounded-xl bg-emerald-500/15 p-4 text-sm font-semibold text-[#0E8A63] dark:text-[#22C58B]">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>Your account and all cloud data have been permanently deleted. / Ваш аккаунт и облачные данные удалены.</span>
          </div>
        ) : userEmail ? (
          <div className="space-y-4 rounded-xl border border-red-500/30 bg-red-500/5 p-4">
            <div className="flex items-start gap-2.5 text-xs text-[#DC2626] dark:text-[#F87171]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                Signed in as <strong>{userEmail}</strong>. This action cannot be undone.
              </div>
            </div>
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => void handleDelete()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
            >
              <Trash2 className="h-4 w-4" />
              {isDeleting ? "..." : "Permanently Delete My Account / Удалить аккаунт навсегда"}
            </button>
            {errorMsg && <p className="text-xs font-medium text-[#DC2626] dark:text-[#F87171]">{errorMsg}</p>}
          </div>
        ) : (
          <div className="space-y-3 rounded-xl bg-[#F3F6F5] p-4 text-sm dark:bg-[#1C242B]">
            <p className="font-semibold text-[#101B18] dark:text-[#F2F6F5]">How to delete your account:</p>
            <ol className="list-decimal space-y-1.5 pl-5 text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
              <li>
                Open{" "}
                <Link href="/" className="font-semibold text-[#0E8A63] underline dark:text-[#22C58B]">
                  3D Cost &amp; Profit
                </Link>
                , click the User icon in the top-right corner, sign in, and click <strong>Delete account</strong>.
              </li>
              <li>
                Or email us from your registered address at{" "}
                <a href="mailto:peterbarkun1@gmail.com?subject=Delete%203D%20Cost%20Account" className="font-semibold text-[#0E8A63] underline dark:text-[#22C58B]">
                  peterbarkun1@gmail.com
                </a>{" "}
                and we will delete your account within 48 hours.
              </li>
            </ol>
          </div>
        )}
      </div>
    </div>
  )
}

export default DeleteAccountPage
