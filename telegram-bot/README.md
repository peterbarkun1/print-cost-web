# 3D Cost & Profit — Telegram Serverless Bot

Бот работает напрямую на инфраструктуре **Telegram Serverless** (`https://core.telegram.org/bots/serverless`) и запускает актуальную веб-версию **`https://3dcostprofit.com`** как Telegram Mini App.

## Первый запуск и деплой

1. Открой `@BotFather` → выбери своего бота → включи **Serverless** и скопируй Serverless-токен (отдельный от обычного Bot API токена).
2. В терминале перейди в папку `telegram-bot` и авторизуйся:
   ```powershell
   cd g:\ai_hr\print-cost-web\telegram-bot
   npx.cmd @tgcloud/cli login
   ```
3. (Опционально) Проверь обработчик локально:
   ```powershell
   npx.cmd @tgcloud/cli run handlers/message '{"chat":{"id":123},"from":{"language_code":"ru"},"text":"/start"}'
   ```
4. Выкати бота на серверы Telegram:
   ```powershell
   npx.cmd @tgcloud/cli push
   ```
5. В `@BotFather` → `/mybots` → выбери бота → **Bot Settings** → **Menu Button** → **Configure menu button**:
   - URL: `https://3dcostprofit.com`
   - Title: `Калькулятор 3D` (или `3D Calculator`)
