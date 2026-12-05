# BADYNAV — Android PWA & Mobile Delivery Guide

> **Honesty Statement:** BADYNAV is delivered as an installable Progressive Web App (PWA) for Android and mobile browsers. It has **not** been compiled into a signed Android `.aab` or published to Google Play Store.

---

## 1. Delivered PWA Architecture

| File | Purpose |
| --- | --- |
| `public/manifest.webmanifest` | App metadata (`name`, `short_name: BADYNAV`, `display: standalone`, portrait orientation, `#3B2516` theme, `#FFFFFF` background, 192px & 512px PNG icons). |
| `public/sw.js` | Static shell service worker (`badynav-shell-v2`). |
| `public/icons/badya-icon-192.png` | 192x192 PNG icon (`any` & `maskable`). |
| `public/icons/badya-icon-512.png` | 512x512 PNG icon (`any` & `maskable`). |
| `src/utils/pwa.ts` | Service worker registration (`registerServiceWorker`) and install prompt hook (`usePwaInstall`). |
| `src/pages/SettingsPage.tsx` | Android PWA status card + in-app install button when supported by browser (`beforeinstallprompt`). |

---

## 2. Caching & Security Boundary

`public/sw.js` enforces strict security boundaries:

1. **Static Shell Only:** Pre-caches `/`, `/index.html`, `/manifest.webmanifest`, `/assets/badya-logo.png`, `/icons/badya-icon-192.png`, and `/icons/badya-icon-512.png`.
2. **No API / Auth Caching:** Requests starting with `/api/`, `/admin`, `/auth`, `/share`, non-`GET` methods, or requests with an `Authorization` header bypass the service worker completely (`return` without `respondWith`).
3. **Offline Behavior:** HTML page reloads offline gracefully fall back to the static SPA shell (`/index.html`), while dynamic routing, OTP dispatch, sharing, and admin calls accurately require network connectivity.

---

## 3. Installing on Android (Chrome / Edge / Samsung Internet)

1. Open the production HTTPS URL (`https://badynav.vercel.app`) on Android Chrome.
2. Tap **"Install BADYNAV App"** in **Settings -> Android PWA & Offline Readiness**, or tap Chrome's menu -> **Add to Home screen / Install app**.
3. Confirm installation. BADYNAV launches standalone without browser chrome and respects device Light/Dark and RTL/LTR system direction.

---

## 4. Future Play Store / TWA Prerequisites (Not Executed)

If Badya University later chooses to publish an Android Trusted Web Activity (TWA) wrapper on Google Play Store, the university must provide:
- Google Play Developer organization account
- Release keystore + SHA-256 certificate fingerprint
- `/.well-known/assetlinks.json` hosted on the canonical domain
- University privacy policy & store graphics
