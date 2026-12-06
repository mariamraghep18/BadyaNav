# BADYNAV — Final Live Deployment Report

## 1. Live URLs & Deployment Status

- **Public Vercel Production URL (Preserved Phase 1 — Untouched, Public `HTTP 200 OK` without Vercel login):**  
  `https://badynav.vercel.app`
- **Vercel HTTPS Preview URL (Phase 2 Build — UI, Dark Mode, Accessibility, QR Signage, PWA):**  
  `https://badynav-q0jeeg49b-mariamraghep18s-projects.vercel.app` (`dpl_ARzL1XBpF1dCX8vDzA2AqfX8Y4yj`, `READY`, Vercel Deployment Protection currently requires Vercel login for preview URLs; public production promotion on `https://badynav.vercel.app` intentionally waits until Render + Neon + `VITE_API_BASE_URL` are live)
- **Render Backend URL (Spring Boot 3.5.16 / Java 21):**  
  **Not deployed yet** — blocked by missing Render account authorization (`render` CLI / Render account credentials are not configured on this workstation). Ready for $0 free-tier Docker Blueprint deploy via `render.yaml` and `backend/Dockerfile`.
- **Backend Health URL:**  
  `<RENDER_URL>/api/v1/health` (pending Render deployment)
- **Neon PostgreSQL Status ($0 Free Tier, non-expiring, no card):**  
  **Not provisioned yet** — blocked by missing Neon account authorization. Schema & Flyway migrations (`V1__initial_schema.sql`, `V2__seed_campus_and_cds.sql`, `V3__share_revoke_security.sql`) are verified locally against PostgreSQL `16.8`.

---

## 2. Actual Frontend / API / Database Connection Status

- **Live Cloud Connection:** Not connected yet (Vercel `No Environment Variables found`; `VITE_API_BASE_URL` intentionally left unset until Render backend URL is live).
- **Verified Local Full-Stack Integration (`LIVE_E2E_PASS`):** Verified `badynav-api-2.0.0.jar` + PostgreSQL `16.8` + Vite bundle + Headless Chrome CDP end-to-end across Guest access, OTP signup/admin login, 9-entry directory, `CS127` route calculation, QR encode/decode/resolve, server restart persistence, and PWA Service Worker cache isolation.

---

## 3. Email / OTP Delivery Status (Brevo Free HTTPS API)

- **Render Free Constraint Addressed:** Render Free blocks outbound SMTP ports `25`, `465`, and `587`.
- **Implementation Added ([OtpMailService.java](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/backend/src/main/java/com/badynav/service/OtpMailService.java)):** Added transactional email delivery over **HTTPS (`POST https://api.brevo.com/v3/smtp/email`)** using `BREVO_API_KEY`, `MAIL_FROM`, and `MAIL_SENDER_NAME` (keeping SMTP fallback for local/custom environments). Preserves 6-digit single-use SHA-256 OTP hashing, 10-minute TTL, 5-attempt lockout, rate limits, and anti-enumeration.
- **Live Cloud Email Test Status:** **Pending Render deployment + your Brevo Free API key & verified sender email.** Until `BREVO_API_KEY` (or `SMTP_HOST`) is set, `/api/v1/auth/otp/request` honestly returns `503 SERVICE_UNAVAILABLE`.

---

## 4. CDS Data Validation & Publishing Status

- **Preserved CDS Dataset:** `82` nodes, `89` edges, `48` POIs, `49` POI entrances (`CS127` has `2` doors), `6` provisional QR checkpoints, and `3` WebP floor plans (`ground`, `first`, `second`).
- **Publishing Decision:** Kept `published = false` and `graph_status = 'prototype-simulation'` (`cds-v1-draft`) because `V2__seed_campus_and_cds.sql` records that edge weights currently use assumed scaling (`55m building width`, `8m stairs`, `4m elevator`) rather than surveyed physical measurements. All other 8 directory entries (`Admission`, `Medicine & PT`, `Dentistry`, `Business & Fine Arts`, `Engineering`, `Master Cafeteria`, `Bayt`, `Gym`) remain clearly labeled navigation-data-pending.

---

## 5. Build & Test Results

- **Backend (`mvn -B test -Dspring.profiles.active=postgres` on PostgreSQL `16.8` after Brevo HTTPS update):** PASS (`10/10` tests, `0` failures, `BUILD SUCCESS`; `57` Java 21 classes compiled cleanly).
- **Frontend (`npm run typecheck`, `lint`, `test`, `build`):** PASS (`0` TS errors, `0` ESLint errors/warnings, `31/31` Vitest tests across `5` files, production `vite build` succeeded).
- **Vercel Remote Build (`vercel deploy --yes`):** PASS (`READY`).

---

## 6. Environment Variable Names Required ($0 Free Stack — Never Put Values in Git)

- **Neon PostgreSQL -> Render Web Service (`render.yaml`):** `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`
- **Render Security & Auth:** `PORT` (`8080`), `BADYNAV_JWT_SECRET`, `BADYNAV_REQUIRE_SECRET` (`true`), `BADYNAV_ALLOWED_ORIGINS` (`https://badynav.vercel.app`), `BADYNAV_ALLOWED_EMAIL_DOMAINS`, `BADYNAV_INITIAL_SUPER_ADMIN_EMAIL`, `BADYNAV_INITIAL_SUPER_ADMIN_PASSWORD`
- **Brevo HTTPS Email (`$0` Free Tier — 300 emails/day, no card):** `BREVO_API_KEY`, `MAIL_FROM`, `MAIL_SENDER_NAME`
- **Vercel Hobby (`$0` Free Tier):** `VITE_API_BASE_URL` (`https://<your-render-service>.onrender.com/api/v1`), `VITE_ENABLE_PROTOTYPE_GRAPH` (`true`), optional `VITE_ALLOWED_EMAIL_DOMAINS`

---

## 7. Exact External Actions Still Required From You

1. **Neon (Free, no card):** Create a project in [Neon Console](https://console.neon.tech) and copy the PostgreSQL connection string/credentials.
2. **Brevo (Free, no card — 300/day):** Create a Brevo account, verify your sender email (`MAIL_FROM`), and generate an API v3 key (`BREVO_API_KEY`).
3. **Render (Free, no card):** Create a New Blueprint / Web Service from `mariamraghep18/BadyaNav` (branch `feat/phase2-springboot-pwa`, using `render.yaml`) and paste the Neon, Brevo, JWT, and initial Super Admin env vars into the Render dashboard -> wait for `<RENDER_URL>/api/v1/health` to return `"status":"UP"`.
4. **Vercel (Free Hobby):** In `mariamraghep18s-projects/badynav` -> Settings -> Environment Variables, add `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api/v1` for Production, then run `vercel deploy --prod` so `https://badynav.vercel.app` serves the full-stack Phase 2 release publicly without Vercel login.

---

## 9. QR & Label Hardening Completed

- **Unverified QR Checkpoints:** [QrManagementService.java](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/backend/src/main/java/com/badynav/service/QrManagementService.java) now returns `locationVerificationReady` and localized status messages; [QrScanPage.tsx](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/pages/QrScanPage.tsx) blocks unverified checkpoints (`!physicallyVerified`) from being saved as confirmed indoor locations and displays `"Indoor location checkpoint not yet available"` / `"نقطة تحديد الموقع الداخلي غير متاحة حاليًا"`.
- **Guest & Browsing Access:** Users and guests can browse all 6 campus buildings, 3 floors, and directories without scanning any QR code.
- **Natural Labels & Subtle Animations:** Replaced raw internal statuses (`PROVISIONAL_CDS`, `inactive`, `expired`, `Prototype / Demo`) in ordinary user views with natural Arabic/English labels while preserving technical statuses for Admins, and added lightweight `prefers-reduced-motion`-aware transitions in [index.css](file:///c:/Users/Admin/OneDrive/Desktop/BadyaNav/src/styles/index.css).
