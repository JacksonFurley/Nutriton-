# Macro Blueprint

A mobile first nutrition tracking app. Users sign up, set their profile and macro targets via the Mifflin St Jeor equation, search and save foods from Open Food Facts, build custom recipes, create weekly meal plans, and log daily intake.

## Tech Stack

- **Frontend:** Next.js 14 + TypeScript + Tailwind CSS
- **Auth & Database:** Supabase (email/password)
- **Food Data:** Open Food Facts API (no key required)
- **Hosting:** Netlify (frontend) + Supabase (backend)

## Setup Instructions

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a free project.
2. Note your **Project URL** and **anon public key** from Settings → API.

### 2. Run the Database Schema

1. In Supabase, go to **SQL Editor**.
2. Paste the contents of `supabase/schema.sql` and run it.
3. This creates all tables, row level security policies, and the auto profile creation trigger.

### 3. Configure Authentication

1. In Supabase, go to **Authentication → Providers**.
2. Ensure **Email** provider is enabled.
3. Optionally disable "Confirm email" for faster testing (Authentication → Settings → toggle off email confirmations).

### 4. Set Up Environment Variables

Copy the example env file:

```bash
cp .env.local.example .env.local
```

Fill in your values:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 5. Install and Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) on your phone or browser.

### 6. Deploy to Netlify

#### Option A: Netlify CLI

```bash
npm install -g netlify-cli
netlify init
netlify deploy --prod
```

#### Option B: Git Deploy

1. Push this repo to GitHub.
2. Go to [netlify.com](https://netlify.com), click "Add new site" → "Import an existing project".
3. Connect your GitHub repo.
4. Netlify will auto detect the Next.js setup via `netlify.toml`.
5. Add your environment variables in Netlify: Site settings → Environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. Deploy.

### 7. Configure Supabase Redirect URL

After deploying, add your Netlify URL to Supabase:

1. Go to Authentication → URL Configuration.
2. Add your site URL (e.g. `https://your-app.netlify.app`) to **Site URL**.
3. Add `https://your-app.netlify.app/auth/callback` to **Redirect URLs**.

## Environment Variables

| Variable | Where to find it | Required |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API | Yes |

## Features

- **Authentication:** Email/password sign up and log in
- **Profile & TDEE Calculator:** Mifflin St Jeor equation with activity multiplier and goal adjustments
- **Auto Macro Targets:** Protein at 2g/kg, fats at 0.8g/kg, carbs from remaining calories (with clamping)
- **Food Library:** Search Open Food Facts (thousands of foods), save favourites, add custom foods
- **Recipe Builder:** Combine saved foods with gram amounts, auto calculate per serving macros
- **Meal Plans:** Weekly view with 6 meal slots per day, add foods or recipes, daily and weekly totals, duplicate plans
- **Daily Log (Today):** Quick food/recipe logging with macro progress bars and remaining targets
- **Mobile First:** Designed for phone screens with bottom navigation

## Swapping to USDA Food Database

The food search is abstracted in `lib/food-search.ts`. To swap to USDA:

1. Get a free API key from [fdc.nal.usda.gov](https://fdc.nal.usda.gov/api-guide)
2. Add `NEXT_PUBLIC_USDA_API_KEY` to your environment variables
3. Uncomment and complete the `searchUSDA` function in `lib/food-search.ts`
4. Change the `searchFoods` function to call `searchUSDA` instead

## Project Structure

```
app/
  auth/              Sign up / Log in
  (app)/
    dashboard/       Home with targets and quick links
    profile/         Profile form and TDEE calculator
    foods/           Food search, saved foods, custom entry
    recipes/         Recipe list and builder
    meal-plans/      Meal plan list and weekly editor
    today/           Daily food log with macro tracking
components/          Shared UI components
lib/                 Supabase clients, types, calculations, food search
supabase/            SQL schema
```
