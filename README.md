# WA AI Sales Dashboard — Vercel সেটআপ গাইড

## ধাপ ১: GitHub এ আপলোড করুন

1. GitHub এ একটা নতুন private repository বানান
2. এই `wa-dashboard` ফোল্ডারের সব ফাইল আপলোড করুন

## ধাপ ২: Vercel এ ডিপ্লয় করুন

1. https://vercel.com এ যান, GitHub দিয়ে লগইন করুন
2. **"Add New Project"** → আপনার repository সিলেক্ট করুন
3. Framework: **Next.js** (অটো ডিটেক্ট হবে)
4. **Deploy** ক্লিক করুন (প্রথমবার ডিপ্লয় হলে KV ছাড়াই হবে, পরে যোগ করব)

## ধাপ ৩: Vercel KV (Database) সেটআপ

1. Vercel Dashboard এ আপনার project এ যান
2. **Storage** ট্যাব → **"Create Database"** → **KV** সিলেক্ট করুন
3. Database বানান, তারপর **"Connect to Project"** এ ক্লিক করুন
4. Environment variables অটো যোগ হয়ে যাবে (`KV_REST_API_URL`, `KV_REST_API_TOKEN`)

## ধাপ ৪: ADMIN_TOKEN সেট করুন

1. Vercel Project → **Settings** → **Environment Variables**
2. নতুন variable যোগ করুন:
   - **Name**: `ADMIN_TOKEN`
   - **Value**: যেকোনো শক্ত পাসওয়ার্ড (যেমন: `sadar-mart-2025-secret`)
3. **Save** করুন
4. Project **Redeploy** করুন (Deployments ট্যাব থেকে)

## ধাপ ৫: Extension এ সংযোগ করুন

Extension এর popup খুলুন:
- **Vercel Dashboard URL**: `https://your-project-name.vercel.app`
- **Vercel Admin Token**: ধাপ ৪ এ দেওয়া ADMIN_TOKEN
- **সেভ করুন** → **প্রোডাক্ট টেস্ট লোড** করে দেখুন

## ব্যবহার

| কাজ | কোথায় করবেন |
|-----|-------------|
| প্রোডাক্ট যোগ/মুছুন | Dashboard → প্রোডাক্ট পেজ |
| AI নির্দেশনা পরিবর্তন | Dashboard → AI নির্দেশনা পেজ |
| লিড/অর্ডার দেখুন | Dashboard → ড্যাশবোর্ড (গ্রাফ সহ) |
| অর্ডার সেভ | Google Sheet (শুধু অর্ডারের জন্য) |

## ফাইল স্ট্রাকচার

```
wa-dashboard/
├── app/
│   ├── layout.js          ← Sidebar + Login
│   ├── page.js            ← ড্যাশবোর্ড + গ্রাফ
│   ├── products/page.js   ← প্রোডাক্ট CRUD
│   ├── ai-settings/page.js ← AI নির্দেশনা
│   └── api/
│       ├── products/route.js
│       ├── stats/route.js
│       └── ai-settings/route.js
├── lib/kv.js              ← Database + Auth helper
├── package.json
└── next.config.mjs
```
