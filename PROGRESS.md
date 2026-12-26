# BrightNest Dental — Build Progress

## Step 1: Public Pages (Completed)
- **Architecture & Stack:**
  - Single Next.js 15 (App Router, TypeScript, Tailwind CSS v4) app ready for Vercel deployment.
  - Removed `/functions` directory and cleaned `firebase.json` for Firestore + Local Emulator Suite.
  - Updated `.env.example` with client (`NEXT_PUBLIC_FIREBASE_*`) and server-only (`FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `CLOUDINARY_*`, `BREVO_*`, `CRON_SECRET`) variables; `.env.local` stays gitignored.
- **Shared Shell & Design System:**
  - `src/components/Header.tsx`, `src/components/Footer.tsx`, `src/components/PublicShell.tsx`, `src/components/AnalyticsProvider.tsx`
  - `src/lib/firebase.ts` (singleton Firebase app, browser-only `isSupported()` Analytics on public pages, FCM `requestNotificationPermission()` with VAPID key) and `public/firebase-messaging-sw.js`
  - `src/data/demoData.ts` (fictional demo data, no HIPAA labels)
- **Public Routes Built & Verified (`npm run build`):**
  - `/` — Home (`src/app/page.tsx`)
  - `/services` — Services catalog with interactive category filter tabs (`src/app/services/page.tsx`)
  - `/services/invisalign` — Invisalign Clear Aligners (`src/app/services/invisalign/page.tsx`)
  - `/services/emergency-care` — Emergency Dentistry (`src/app/services/emergency-care/page.tsx`)
  - `/our-team` — Our Team directory (`src/app/our-team/page.tsx`)
  - `/our-team/[slug]` — Individual doctor profiles (`src/app/our-team/[slug]/page.tsx`, SSG for all 6 providers)
  - `/new-patients` — New Patients & Insurance (`src/app/new-patients/page.tsx`)
  - `/about` — About Our Studio (`src/app/about/page.tsx`)
  - `/contact` — Contact & Location (`src/app/contact/page.tsx`)
  - `/faq` — Frequently Asked Questions (`src/app/faq/page.tsx`)

## Next
- **Step 2:** Booking flow (`/book`, `/book/step-2`, `/book/step-3`, `/book/review`, `/book/confirmed`, `/my-booking`, `/manage-booking`) with `firebase-admin` Firestore transactions (no double booking), hashed one-time verification codes with expiry & attempt limits, and Brevo transactional emails.

## Step 2: Booking & Firebase Backend (Completed)
- **Server-Side Booking Engine (`firebase-admin` + `pdf-lib`):**
  - `src/lib/firebase-admin.ts` (server-only Firebase Admin SDK)
  - `src/lib/booking-security.ts` (HMAC-hashed 6-digit OTPs with 10-min expiry, 5-attempt limit, timing-safe comparison, signed short-lived `bookingAccessToken`)
  - `src/lib/brevo.ts` (Brevo REST transactional email helper with dev preview fallback when `BREVO_API_KEY` is unset)
  - `src/lib/voucher-pdf.ts` (`pdf-lib` Appointment Pass PDF generator)
- **API Route Handlers:**
  - `GET /api/bookings/slots` — live slot availability from Firestore `slots`
  - `POST /api/bookings/request-otp` — validates form + slot, stores hashed OTP, sends email via Brevo
  - `POST /api/bookings/confirm` — verifies OTP, runs Firestore transaction to atomically claim `slots/{key}` & create `bookings/{bookingId}` (prevents double booking)
  - `POST /api/bookings/lookup` & `POST /api/bookings/verify-lookup` — Booking ID + phone + hashed OTP verification
  - `POST /api/bookings/manage` — transaction-safe reschedule & cancel
  - `GET /api/bookings/voucher` — token-protected PDF voucher download
- **Booking & Self-Service Routes Built & Verified (`npm run build`):**
  - `/book`, `/book/step-2`, `/book/step-3`, `/book/review`, `/book/confirmed`, `/my-booking`, `/manage-booking`

## Step 3: Staff Login, Admin Portal & Cloudinary (Completed)
- **Server-Side Auth & Firestore Rules:**
  - `firestore.rules` & `firestore.indexes.json` (default-deny; staff role custom claims `admin`, `receptionist`, `dentist` enforced; `bookingOtps` server-only; `bookings` & `slots` write-protected via Admin SDK transactions)
  - `src/lib/staff-auth.ts` (`getStaffSession()` verifying `bn_staff_session` HttpOnly cookie or Bearer ID token + custom claim `role`)
  - `POST /api/staff/session` & `POST /api/staff/logout`
  - Server-side protected layouts: `src/app/admin/layout.tsx`, `src/app/receptionist/layout.tsx`, `src/app/dentist/layout.tsx`
- **Cloudinary Signed Uploads & Authenticated Private Delivery:**
  - `src/lib/cloudinary.ts` (`createSignedUploadParams`, `createAuthenticatedViewUrl` with 60s TTL)
  - `POST /api/staff/cloudinary/sign`, `GET/POST /api/staff/cloudinary/assets`, `GET /api/staff/cloudinary/view`
  - `src/components/CloudinaryUploader.tsx` (used in `/admin/patients/[id]` for `dentists-web/private` and `/admin/website-content` for `dentists-web/public`)
- **Staff & Admin Portals Built & Verified (`npm run build`):**
  - `/staff/login`
  - `/admin`, `/admin/calendar`, `/admin/appointments` (Detail Drawer + New Booking Modal), `/admin/patients`, `/admin/patients/[id]`, `/admin/staff`, `/admin/services`, `/admin/schedule`, `/admin/messages`, `/admin/messages/templates`, `/admin/website-content`, `/admin/reports`, `/admin/notifications`, `/admin/settings`, `/admin/activity-log`
  - `/receptionist` (Front Desk Arrivals Queue + QR Voucher Verifier)
  - `/dentist/schedule` (Dentist Mobile Schedule)
  - Version 1 exclusions enforced (lab orders, recall board, attendance, leave request hidden from navigation).

## Step 4: Notifications, Tests & Deploy Prep (Completed)
- **Staff Push Notifications & In-App Alerts:**
  - `src/lib/staff-push.ts` (`notifyStaffViaPush()` via `firebase-admin` FCM multicast to `staffPushTokens`)
  - Wired into `POST /api/bookings/confirm` and `POST /api/bookings/manage`
  - `src/components/AdminShell.tsx` includes Web Audio API alert chime on new unread notifications and VAPID push opt-in button
- **Daily Vercel Cron Reminders:**
  - `src/app/api/cron/reminders/route.ts` protected by `Authorization: Bearer ${CRON_SECRET}`, sends next-day appointment reminders via Brevo
  - `vercel.json` scheduled daily at `0 8 * * *`
- **Tests & Build Verification:**
  - `tests/security-and-rules.test.mjs` (`npm test` — 5/5 passed)
  - `npm run build` passed (`58/58` static/SSG pages + all dynamic/API routes)

## Monorepo Restructure & Verification Removal (Completed)
- **Workspace Architecture:**
  - `apps/web` (`@brightnest/web`): Public website + patient booking & self-service (`/book`, `/book/step-2`, `/book/step-3`, `/book/review`, `/book/confirmed`, `/my-booking`, `/manage-booking`). Zero `/admin` routes or staff links.
  - `apps/admin` (`@brightnest/admin`): Separate staff/admin portal (`/login`, `/`, `/appointments`, `/calendar`, `/patients`, `/patients/[id]`, `/staff`, `/services`, `/schedule`, `/messages`, `/messages/templates`, `/website-content`, `/reports`, `/notifications`, `/settings`, `/activity-log`, `/receptionist`, `/dentist/schedule`) + `/api/staff/*` routes.
  - `packages/shared` (`@brightnest/shared`): Common types, Firebase client & Admin SDK, Cloudinary signed upload/authenticated delivery helpers, staff auth, push notifications, PDF voucher generator, and website content config.
- **Verification Removed & Live Flows Connected:**
  - Removed all patient email/SMS OTP verification, Brevo, and reminder cron.
  - `POST /api/bookings/create` saves bookings with status `pending` via Firestore transaction (no double booking) and issues a long random booking code (`BN-XXXXXXXXXXXX`).
  - `/book/confirmed` displays `"Thank you. Our team will confirm your appointment."`
  - `/my-booking` uses the long random booking code + phone number with Firestore-backed rate limiting (`lookupRateLimits`).
  - `POST /api/contact` saves contact form inquiries to `messages` + creates staff `notifications` + triggers FCM push; Admin Messages inbox includes direct `Call` and `Email` reply buttons.
  - Admin Website Content (`/website-content`) saves hero, service, doctor, and gallery Cloudinary images to `clinicSettings/websiteContent`, consumed live by `apps/web`.
- **Images & Performance:**
  - All 17 `lh3.googleusercontent.com` URLs timed out during download and were replaced with local `/images/*` assets and `/images/placeholder-studio.svg` using `next/image`.
