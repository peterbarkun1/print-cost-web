import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Privacy Policy — 3D Cost & Profit",
  description: "Privacy Policy for 3D Cost & Profit (Web, iOS PWA, and Android)."
}

const PrivacyPolicyPage = () => {
  return (
    <div className="min-h-screen bg-[#F3F6F5] px-4 py-10 text-[#101B18] dark:bg-[#0D1114] dark:text-[#F2F6F5]">
      <div className="mx-auto max-w-3xl space-y-8 rounded-2xl border border-[#DFE8E5] bg-white p-6 shadow-xs sm:p-10 dark:border-[#242E36] dark:bg-[#151B20]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DFE8E5] pb-5 dark:border-[#242E36]">
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="3D Cost & Profit" className="h-10 w-10 rounded-xl object-cover" />
            <div>
              <h1 className="text-xl font-extrabold">Privacy Policy / Политика конфиденциальности</h1>
              <p className="text-xs text-[#5D6F6A] dark:text-[#93A3AE]">
                3D Cost &amp; Profit (Web &amp; Android) · Petr&apos;s Barkun Workshop · Updated 2026
              </p>
            </div>
          </div>
          <Link
            href="/"
            className="rounded-xl border border-[#C8D6D1] bg-[#F3F6F5] px-3 py-1.5 text-xs font-semibold text-[#101B18] transition hover:border-[#0E8A63] dark:border-[#323E48] dark:bg-[#1C242B] dark:text-[#F2F6F5]"
          >
            ← Back to App
          </Link>
        </div>

        {/* English */}
        <section className="space-y-4 text-sm leading-relaxed text-[#101B18]/90 dark:text-[#F2F6F5]/90">
          <h2 className="text-base font-extrabold text-[#0E8A63] dark:text-[#22C58B]">English</h2>
          <p>
            <strong>3D Cost &amp; Profit</strong> (developed by <strong>Peter Barkun / Petr&apos;s Barkun Workshop</strong>)
            respects your privacy. You can use the calculator completely offline and locally on your device without
            creating an account.
          </p>
          <h3 className="font-bold">1. Data We Collect (Optional Cloud Sync)</h3>
          <ul className="list-disc space-y-1 pl-5 text-[#5D6F6A] dark:text-[#93A3AE]">
            <li>
              <strong>Account info:</strong> Email address (only if you choose to sign up or sign in with Email or
              Google to enable cross-device sync).
            </li>
            <li>
              <strong>Workspace data:</strong> Your saved filament/resin profiles, printer profiles, order history, and
              optional workshop branding (name, contacts, logo).
            </li>
            <li>
              <strong>Local file parsing:</strong> Uploaded <code>.stl</code>, <code>.3mf</code>, and{" "}
              <code>.gcode</code> files are parsed 100% locally in your browser and are never uploaded to our servers.
            </li>
            <li>
              <strong>Advertising (Android app only):</strong> The free Android app may use Yandex Mobile Ads SDK to
              display ads, which may collect standard device/ad identifiers per Yandex&apos;s privacy policy.
            </li>
          </ul>

          <h3 className="font-bold">2. How Data Is Stored &amp; Protected</h3>
          <p className="text-[#5D6F6A] dark:text-[#93A3AE]">
            Optional cloud sync data is stored securely in Supabase (EU region, Stockholm), encrypted in transit via
            HTTPS/TLS and isolated per user via PostgreSQL Row Level Security (RLS). We never sell your data to third
            parties.
          </p>

          <h3 className="font-bold">3. Account &amp; Data Deletion</h3>
          <p className="text-[#5D6F6A] dark:text-[#93A3AE]">
            You can permanently delete your account and all cloud data at any time from the account menu inside the app
            or via our{" "}
            <Link href="/delete-account" className="font-semibold text-[#0E8A63] underline dark:text-[#22C58B]">
              Account Deletion page
            </Link>
            . You can also contact us directly at{" "}
            <a href="mailto:peterbarkun1@gmail.com" className="font-semibold text-[#0E8A63] underline dark:text-[#22C58B]">
              peterbarkun1@gmail.com
            </a>
            .
          </p>
        </section>

        <hr className="border-[#DFE8E5] dark:border-[#242E36]" />

        {/* Russian */}
        <section className="space-y-4 text-sm leading-relaxed text-[#101B18]/90 dark:text-[#F2F6F5]/90">
          <h2 className="text-base font-extrabold text-[#0E8A63] dark:text-[#22C58B]">Русский</h2>
          <p>
            Приложение <strong>3D Cost &amp; Profit</strong> (разработчик —{" "}
            <strong>Пётр Баркун / Petr&apos;s Barkun Workshop</strong>) уважает вашу приватность. Вы можете
            пользоваться калькулятором полностью локально без создания аккаунта.
          </p>
          <h3 className="font-bold">1. Какие данные собираются (только при добровольной синхронизации)</h3>
          <ul className="list-disc space-y-1 pl-5 text-[#5D6F6A] dark:text-[#93A3AE]">
            <li>
              <strong>Данные аккаунта:</strong> адрес электронной почты (только если вы сами зарегистрировались или
              вошли через Google для синхронизации между устройствами).
            </li>
            <li>
              <strong>Рабочие данные:</strong> ваши сохранённые катушки/смолы, профили принтеров, история заказов и
              опциональный брендинг мастерской (название, контакты, логотип).
            </li>
            <li>
              <strong>Обработка 3D-файлов:</strong> файлы <code>.stl</code>, <code>.3mf</code> и <code>.gcode</code>{" "}
              обрабатываются полностью локально в браузере и никогда не отправляются на сервер.
            </li>
            <li>
              <strong>Реклама (только Android-приложение):</strong> в бесплатной Android-версии используется SDK Яндекс
              Рекламы для показа объявлений.
            </li>
          </ul>

          <h3 className="font-bold">2. Хранение и защита</h3>
          <p className="text-[#5D6F6A] dark:text-[#93A3AE]">
            Данные облачной синхронизации хранятся в Supabase (регион ЕС, Стокгольм), передаются по защищённому
            протоколу HTTPS/TLS и изолированы на уровне базы данных (Row Level Security). Мы не продаём и не передаём
            ваши личные данные третьим лицам.
          </p>

          <h3 className="font-bold">3. Удаление аккаунта и данных</h3>
          <p className="text-[#5D6F6A] dark:text-[#93A3AE]">
            Вы можете в любой момент безвозвратно удалить свой аккаунт и все облачные данные в меню аккаунта внутри
            приложения или на странице{" "}
            <Link href="/delete-account" className="font-semibold text-[#0E8A63] underline dark:text-[#22C58B]">
              Удаление аккаунта
            </Link>
            , а также написав на{" "}
            <a href="mailto:peterbarkun1@gmail.com" className="font-semibold text-[#0E8A63] underline dark:text-[#22C58B]">
              peterbarkun1@gmail.com
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  )
}

export default PrivacyPolicyPage
