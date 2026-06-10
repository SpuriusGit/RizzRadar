# RizzRadar 📡

**Understand the vibe before you reply.**

RizzRadar is an AI dating chat analyzer. Upload a screenshot of a dating/chat
conversation (or paste the text), and get honest AI feedback: interest signals,
conversation vibe, what you're doing well, weak points, red flags, the best
next move, and three suggested replies — Safe, Playful, and Direct.

> RizzRadar is a confidence and communication coach, not a manipulation tool.
> It recommends respecting boundaries, refuses unsafe content, and keeps every
> suggestion respectful and consent-aware.

## Tech stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** + shadcn/ui-style components
- **Supabase** — auth, Postgres (with RLS), private storage
- **OpenAI** — vision OCR + chat analysis (defaults to `gpt-4o-mini`)
- **Stripe** — payment-ready structure, stubbed for MVP (see `TODO(stripe)` comments)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

Go to [supabase.com](https://supabase.com), create a project, and grab from
**Settings → API**:

- Project URL
- `anon` public key
- `service_role` key (server-only)

### 3. Run the SQL migration

Open the **SQL Editor** in the Supabase dashboard and run the contents of:

```
supabase/migrations/0001_init.sql
```

This creates:

- `profiles` table (auto-populated on signup via trigger) with RLS
- `analyses` table with RLS (users only see their own rows)
- A **private** `chat-screenshots` storage bucket with per-user folder
  policies (8MB limit, png/jpeg/webp only)

> The migration creates the storage bucket for you. If you prefer to create it
> manually, make a **private** bucket named `chat-screenshots` and keep the
> storage policies from the migration.

### 4. Configure auth (optional but recommended)

In **Authentication → URL Configuration**, set the Site URL to your app URL
(e.g. `http://localhost:3000`) so magic links and confirmation emails redirect
correctly.

### 5. Add environment variables

```bash
cp .env.example .env.local
```

Fill in:

| Variable | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API (keep secret) |
| `OPENAI_API_KEY` | [platform.openai.com](https://platform.openai.com/api-keys) |
| `OPENAI_MODEL` | Optional, defaults to `gpt-4o-mini` |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` for local dev |

### 6. (Optional) Seed an admin/demo account

Skip email confirmation and the free-analysis limit while testing:

```bash
npm run seed:admin
```

This uses the service-role key to create a **pre-confirmed** user
(`admin@rizzradar.local` by default, override with `ADMIN_EMAIL` /
`ADMIN_PASSWORD` in `.env.local`) with `plan = 'pro'`. The script prints the
credentials — sign in at `/login`. Re-running resets the password.

> There is intentionally **no hardcoded login bypass** in the app code —
> auth always goes through Supabase, so nothing insecure can leak into
> production.

### 7. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), sign up, and analyze your
first chat.

## How it works

1. **Upload or paste** — drag & drop a screenshot or paste chat text.
2. **Extract** — `POST /api/extract-chat` (multipart form-data, `image` field)
   validates the file with zod (png/jpg/jpeg/webp, max 8MB), uploads it to the
   private bucket under your user folder, generates a short-lived signed URL,
   and asks an OpenAI vision model to transcribe the conversation. Returns
   `{ extractedText, imageUrl }` where `imageUrl` is the storage path. The
   text lands in an editable textarea.
3. **Analyze** — `POST /api/analyze-chat` with
   `{ platform, goal, chatText, imageUrl? }` validates input with zod, checks
   the free-plan limit, runs the analysis (retrying once on malformed JSON),
   saves the result, and only then increments your free usage counter.
   Returns `{ id, analysis }`.
4. **Report** — the result page renders server-side: interest level,
   confidence, vibe, investment balance, strengths, weak points, red flags,
   best next move, three tone-matched replies, and the original screenshot
   via a signed URL.
5. **History** — `GET /api/history` (and the `/history` page) return only the
   current user's analyses, enforced by RLS.

### API error format

All `/api/*` errors share a typed envelope:

```json
{ "error": { "code": "free_limit_reached", "message": "…" } }
```

Codes: `unauthorized` (401), `validation_error` (400), `not_found` (404),
`free_limit_reached` (402), `rate_limited` (429), `openai_error` (502),
`storage_error` / `database_error` / `internal_error` (500).

## Free plan & payments

- Free users get **3 analyses** (`profiles.free_analyses_used`).
- Pro ($9.99/month) is **stubbed** — the pricing page shows "Coming soon".
- Stripe integration points are marked with `TODO(stripe)` comments
  (checkout session + webhook → set `profiles.plan = 'pro'`).

## Safety rules

The AI coach is instructed to:

- Never encourage manipulation, pressure, deception, harassment, or stalking
- Recommend respecting boundaries on clear rejection or discomfort
- Refuse analysis involving minors in unsafe contexts, threats, coercion, or
  abuse — and point to platform reporting tools and trusted people instead
- Keep all suggested replies respectful, age-appropriate, and consent-aware

## Project structure

```
src/
  app/
    page.tsx               # Landing
    analyze/               # Upload/paste + analyze (auth)
    dashboard/             # Plan usage + recent analyses (auth)
    history/               # Past analyses (auth)
    result/[id]/           # Analysis report (auth)
    pricing/               # Free vs Pro
    login/                 # Password + magic link auth
    auth/callback/         # Supabase PKCE redirect handler
    api/
      extract-chat/        # OCR via OpenAI vision
      analyze-chat/        # Analysis + free-limit + persistence
  components/
    ui/                    # shadcn-style primitives
    landing/ analyze/ result/
  lib/
    supabase/              # browser / server / admin clients
    openai.ts validators.ts auth.ts constants.ts rate-limit.ts
  types/analysis.ts
supabase/migrations/0001_init.sql
```

## Notes

- Screenshots are **never public** — the bucket is private and access is
  enforced by per-user storage policies.
- The service-role key is only ever used server-side (`src/lib/supabase/admin.ts`).
- Rate limiting is an in-memory placeholder (`src/lib/rate-limit.ts`) — swap
  for Upstash/Redis before scaling.
