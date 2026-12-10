# Casa Yambao: pag-set up (para kay Ian lang)

Walang gagawin ang may-ari. Ikaw ang magse-set up; link at password lang ang ibibigay sa kanila.

## Demo (walang setup)
```
npm run dev -- -p 3001
```
- Website: http://localhost:3001
- Owner page: http://localhost:3001/owner (password: `casayambao`)
- Naka-save lang sa memory ang mga booking, kaya nawawala pag ni-restart.

## Pag pumayag na sila (go live, ~15 minuto)
1. **Supabase** (libre): gumawa ng bagong project, tapos SQL Editor → i-paste ang laman ng `supabase/schema.sql` → Run.
2. Kopyahin ang `.env.example` bilang `.env.local`, tapos punan:
   - `SUPABASE_URL` at `SUPABASE_SERVICE_ROLE_KEY` (Project Settings → API)
   - `OWNER_PASSWORD`: password na ibibigay mo sa may-ari
   - `OWNER_SECRET`: mahabang random na text
   - `SITE_URL`: ang domain ng website
3. **Vercel**: i-import ang repo, tapos ilagay ang parehong env variables.
4. Palitan ang mga sample sa `content/site.ts`: presyo, rules at amenities. Ang bayad ay diretso sa may-ari (Messenger), wala sa website.
5. Palitan ang mga larawan at video sa `public/media/` (parehong pangalan ng file).

## Notification sa phone ng may-ari (optional, libre)
Gumawa ka ng Telegram bot (@BotFather), tapos ipa-"Start" mo sa may-ari. Ilagay ang `TELEGRAM_BOT_TOKEN` at `TELEGRAM_CHAT_ID`.
Sa bawat booking, makakatanggap sila ng mensahe na may **Approve / Decline** na button.

## Ibibigay sa may-ari
- Link ng website
- Link ng `/owner` at password (i-"Add to Home Screen" para parang app)
- 1 minutong demo: buksan ang reservation → kausapin sa Messenger at tanggapin ang bayad → **Approve**.
  Kung may nag-book sa Messenger: Calendar → i-tap ang araw → **Close this date**.
