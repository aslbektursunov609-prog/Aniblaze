# ANIBLAZE: iPhone orqali ishga tushirish

## 1. Supabase (baza)
1. supabase.com → ro‘yxatdan o‘ting → New project (Free).
2. SQL Editor → supabase.sql ichidagi hammasini joylang → Run.

## 2. Admin yaratish
1. Authentication → Users → Add user: email va kuchli parol, "Auto Confirm User" yoqilsin.
2. Authentication sozlamalarida "Allow new users to sign up" ni O‘CHIRING.
3. SQL Editor (emailni o‘zingiznikiga almashtiring):

   insert into public.admins(user_id) select id from auth.users where email='siz@example.com';

## 3. Kalitlar
Project Settings → API Keys: Project URL va publishable (anon) kalitni oling. Ularni config.js ga yozing.

## 4. GitHub
github.com → New repository → Add file → Upload files: barcha fayllarni yuklang (zipni avval Files ilovasida oching).

## 5. Cloudflare Pages
dash.cloudflare.com → Workers & Pages → Create → Pages → GitHub’ni ulang → repositoryni tanlang.
Framework: None, Build command: bo‘sh, Output directory: / → Deploy.
(Menyu nomlari biroz o‘zgargan bo‘lishi mumkin.)

## 6. Telefonda sinash
- Draft anime saytda ko‘rinmasligi, Published ko‘rinishi kerak.
- sayt-manzili/#/login orqali kiring, anime va qism qo‘shing, o‘chirib ko‘ring.
- Videoda play, ovoz, to‘liq ekran.
- Chiqishdan keyin #/admin ochilmasligi kerak.

## Bepul tarif limitlari (o‘zgarishi mumkin, supabase.com/pricing)
Baza 500 MB, fayllar 1 GB, trafik 5 GB/oy. 7 kun faollik bo‘lmasa loyiha to‘xtatiladi (panelda qayta yoqiladi).
Videolarni Supabase’ga yuklamang.
