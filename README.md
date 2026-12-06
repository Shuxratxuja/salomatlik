# Jamoat salomatligi testi

150 ta savollik test. Savollarni 10 tadan (1–10, 11–20 …) yoki ketma-ket (1–20, 1–30 …) ishlash mumkin. Do'stlar natijalari ro'yxati va login/parol bilan kiriladigan admin kuzatuv sahifasi bor.

- `/` — test sahifasi
- `/admin.html` — admin: kim ishlayapti, har bir javob to'g'ri yoki noto'g'ri

Hech qanday npm paket yo'q: oddiy HTML + Vercel serverless funksiyalari (`/api`) + Upstash Redis.

## Vercel'ga joylash

1. Vercel → **Add New → Project** → shu GitHub reponi import qiling (Framework: **Other**, build sozlamalari kerak emas) → Deploy.
2. Loyiha ichida **Storage → Create Database → Upstash for Redis** yoki **Redis** (bepul reja) → loyihaga ulang. Kod `KV_REST_API_URL`/`KV_REST_API_TOKEN`, `UPSTASH_REDIS_REST_*` yoki `REDIS_URL` ni o'zi topadi.
3. **Settings → Environment Variables** ga qo'shing:
   - `ADMIN_LOGIN` — masalan `admin`
   - `ADMIN_PASSWORD` — kuchli parol
4. **Deployments → Redeploy**, shunda yangi o'zgaruvchilar ishlaydi.

Tekshirish: `/api/health` — baza va admin parol sozlanganini ko'rsatadi.

Parol faqat serverda turadi, sahifa kodida ko'rinmaydi. Kirgandan keyin brauzerda 12 soatlik imzolangan token saqlanadi.

## API

| Yo'l | Kim uchun | Vazifasi |
|---|---|---|
| `POST /api/progress` | hamma | har bir javobdan keyin natijani saqlaydi |
| `GET /api/results?range=1-10` | hamma | bo'lim bo'yicha natijalar ro'yxati |
| `POST /api/login` | admin | login/parolni tekshirib token beradi |
| `GET /api/live` | admin | barcha ishtirokchilar va javoblari |
| `DELETE /api/live[?id=…]` | admin | bitta yoki hamma ma'lumotni o'chiradi |
