# Kids Learn

Teaching app for children ages **4–15**. Separate product from Fashion Runway.

## Features

- Role login: **student**, **teacher**, **parent**, **super admin**
- AI practice bot with Zoom-like **shared board** (draw + type)
- Live teacher classes with **camera + microphone (WebRTC)**, chat, and synced whiteboard
- Teacher **clock-in** with session duration records
- Lesson plans submitted by teachers, **approved by super admin**
- Calendar booking + **email reminders** (confirm, 24h, 1h)
- Subscriptions: pay-as-you-go / weekly / monthly / yearly  
  Payment UI for **card (Stripe)**, **PayPal**, **Bitcoin (Coinbase Commerce)** — demo mode activates entitlements without live keys
- Teacher reviews by students & parents
- Homework corner + past questions
- Parent progress dashboard

## Subjects

English Language · Mathematics · Science · French Language · Yoruba Language · Hausa Language · Igbo Language

## Year groups (British curriculum)

Year 4 (age 8) · Year 5 (age 9) · Year 6 (age 10) · Year 7 (age 11) · Year 8 (age 12) · Year 9 (age 13)

Aligned to the [National Curriculum for England](https://www.gov.uk/government/collections/national-curriculum) (KS2–KS3).  
AI practice includes **1,000 questions per subject** (7,000 total) with explanations.

## Live session tools

- Wipeable shared whiteboard
- Camera + microphone (WebRTC)
- Screen share for teacher and students

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Student | `student@kidslearn.local` | `student123` |
| Teacher | `teacher@kidslearn.local` | `teacher123` |
| Parent | `parent@kidslearn.local` | `parent123` |
| Super admin | `admin@kidslearn.local` | `admin123` |
| Admin | `ops@kidslearn.local` | `ops123` |

Parent invite code for demo student: `TOLU9X`.

## Email reminders

Bookings queue confirmation emails to student + teacher (and linked parents).  
Hourly cron hits `/api/cron/reminders` with `Authorization: Bearer $CRON_SECRET`.

Set `RESEND_API_KEY` and `EMAIL_FROM` for real delivery; without them, messages go to the demo outbox (visible in admin).

## Supabase (optional)

v1 runs on an in-memory demo store so you can explore every screen without a database.  
Apply [`supabase/migrations/001_kids_learn.sql`](supabase/migrations/001_kids_learn.sql) and set env vars from `.env.example` when you move to production Auth/Postgres.

## Payments

Checkout UIs call `/api/billing`. With Stripe / PayPal / Coinbase keys unset, checkout completes in **demo mode** and grants plan credits immediately.
