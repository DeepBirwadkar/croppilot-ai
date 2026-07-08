# 🌾 CropPilot AI

AI Farming Copilot — an AI-powered SaaS platform that guides farmers from
planting → daily care → watering → fertilizer → weather alerts → disease
detection → harvest, all in one dashboard.

## Tech Stack
- React + Vite + Tailwind CSS
- Supabase (Auth + Database + Storage)
- Groq AI (text advisor + vision-based disease detection)
- Resend (email reminders, via serverless function)
- Recharts (analytics)
- OpenWeatherMap (weather intelligence)

## 🚀 Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Create Supabase project
1. Go to https://supabase.com → New Project
2. Open SQL Editor → paste and run `supabase/schema.sql`
3. Go to Storage → create a bucket named `crop-images` (public)
4. Go to Project Settings → API → copy `Project URL` and `anon public key`

### 3. Get Groq API key
- Sign up at https://console.groq.com → create an API key
- Free tier supports Llama text + vision models

### 4. Get OpenWeatherMap key (free)
- https://openweathermap.org/api → get a free API key

### 5. Configure environment
Copy `.env.example` to `.env` and fill in your keys:
```bash
cp .env.example .env
```

### 6. Run locally
```bash
npm run dev
```
Open http://localhost:5173

### 7. Build for production
```bash
npm run build
```
Deploy the `dist/` folder to Vercel/Netlify.

## 📧 Resend Email Reminders (optional, for full demo)
Resend's API key must NOT be used from the browser (it will be exposed).
For a full demo, create a small serverless function (Vercel/Supabase Edge Function)
that:
1. Runs on a schedule (cron) or is triggered manually
2. Queries `water_logs` / `crops` for upcoming reminders
3. Calls Resend's API to send emails
4. Inserts a row into `notifications` marking `sent = true`

A minimal example Edge Function is not included here to keep the frontend
build simple — mention this as a "future enhancement" in your presentation
if you run out of time, or ask for the Edge Function code separately.

## 🗄️ Database Tables
- `farms` — user's farms (name, location, area, soil type)
- `crops` — crops per farm (plant date, harvest date, expected yield)
- `water_logs` — AI-generated water plans per crop
- `fertilizer_logs` — fertilizer schedule entries
- `ai_reports` — text AI advisor Q&A history
- `vision_reports` — image analysis results
- `notifications` — email reminder queue

## 📁 Project Structure
```
src/
  components/     → Sidebar, DashboardLayout, StatCard, WeatherWidget, ProtectedRoute
  context/        → AuthContext (Supabase auth)
  lib/            → supabaseClient.js, groq.js, weather.js
  pages/          → Landing, Login, Signup, Dashboard, Farms, Crops,
                    AIAdvisor, VisionAI, WaterPlanner, FertilizerPlanner,
                    CropTimeline, Analytics, Settings
supabase/
  schema.sql      → full DB schema + RLS policies
```

## 🎯 Demo Tips for Presentation
1. Sign up → show landing page → login flow
2. Add a Farm → add a Crop
3. Open AI Advisor → ask "my tomato leaves are turning yellow"
4. Open Vision AI → upload any leaf photo → show AI diagnosis
5. Open Water Planner → generate a water plan for a crop
6. Open Crop Timeline → show progress bar
7. Open Analytics → show charts
8. Mention Future Scope: satellite maps, market price prediction, voice assistant

Good luck, bhau! 🌾🚀
