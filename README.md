# هوت لايف — موقع جدول المباريات

موقع رياضي عربي (RTL) مبني على **Next.js 15 (App Router) + Tailwind CSS**، يعمل محلياً وعلى Vercel.

## التشغيل المحلي

```bash
npm install
npm run dev
```

- الموقع: http://localhost:3000
- لوحة التحكم: http://localhost:3000/admin — البريد `ADMIN_EMAIL` + كلمة المرور `ADMIN_PASSWORD` (من .env.local)

عند التشغيل الأول تُنشأ بيانات تجريبية تلقائياً في `data/db.json` (مباريات الأمس/اليوم/الغد + 3 إعلانات تجريبية).
لتحديث تواريخ البيانات التجريبية لاحقاً: لوحة التحكم ← «عام» ← «إعادة إنشاء المباريات التجريبية».

## متغيرات البيئة

انسخ `.env.example` إلى `.env.local`:

| المتغير | الوصف |
|---|---|
| `ADMIN_EMAIL` | البريد الوحيد المسموح له بالدخول والتعديل |
| `ADMIN_PASSWORD` | كلمة مرور لوحة التحكم (**إلزامية** — بدونها لا يمكن الدخول إلا عبر Supabase Auth) |
| `ADMIN_SECRET` | سر توقيع جلسة الدخول (نص عشوائي طويل) |
| `SUPABASE_URL` | (اختياري) رابط مشروع Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | (اختياري) مفتاح service role |
| `SUPABASE_ANON_KEY` | (اختياري) يفعّل تسجيل الدخول عبر Supabase Auth بدلاً من ADMIN_PASSWORD |

## النشر على Vercel

1. ارفع المشروع إلى GitHub ثم استورده في Vercel (يُكتشف Next.js تلقائياً).
2. أضف `ADMIN_EMAIL` و `ADMIN_PASSWORD` و `ADMIN_SECRET` في Environment Variables.
3. **مهم للحفظ الدائم:** نظام ملفات Vercel مؤقت، لذا بدون قاعدة بيانات ستُحفظ التعديلات في `/tmp` وتضيع عند إعادة التشغيل.
   - أنشئ مشروعاً مجانياً في Supabase، ونفّذ محتوى `supabase.sql` في SQL Editor.
   - أضف `SUPABASE_URL` و `SUPABASE_SERVICE_ROLE_KEY` في Vercel ثم أعد النشر.

## البنية

```
app/
  page.tsx               الصفحة الرئيسية (جدول المباريات)
  match/[id]/page.tsx    صفحة تفاصيل المباراة (ملخص + مشغل + تغطية)
  admin/page.tsx         لوحة التحكم
  api/                   واجهات الدخول والإدارة والمزامنة
components/              مكونات الواجهة + components/admin
lib/
  db.ts                  طبقة التخزين (JSON محلي / Supabase)
  sync.ts                جلب المباريات من API-Football / football-data.org / API مخصص
  seed.ts                البيانات التجريبية
  auth.ts                جلسة المدير (كوكي موقّع HMAC)
```

## مزودو API المدعومون

- **API-Football** (`https://v3.football.api-sports.io`) — ترويسة `x-apisports-key`.
- **football-data.org** (`https://api.football-data.org/v4`) — ترويسة `X-Auth-Token`.
- **API مخصص** — أي رابط يعيد JSON بالشكل:
  ```json
  [{ "id": 1, "home": "الهلال", "away": "النصر", "homeLogo": "", "awayLogo": "",
     "homeScore": 0, "awayScore": 0, "status": "live", "kickoff": "2026-11-29T18:00:00Z",
     "channel": "...", "country": "السعودية", "competition": "دوري روشن" }]
  ```

## الإعلانات

5 مساحات مستقلة، لكل منها: تفعيل/إيقاف، مكان الظهور (أعلى الجدول، بين المباريات، فوق المشغل، أسفل المشغل، أسفل الصفحة)، وكود HTML/JS يُنفَّذ كما هو.

> تأكد من امتلاكك حقوق بث أي محتوى تضمّنه في المشغّل.
