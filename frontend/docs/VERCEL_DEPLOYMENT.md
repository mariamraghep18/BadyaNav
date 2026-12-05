# Vercel Production Deployment Guide

## 1. Project Configuration (`vercel.json`)
BADYNAV uses Vite and React Router `BrowserRouter` client-side routing. To support direct deep links (e.g., `/scan`, `/home`, `/admin/login`, `/share/...`) on reload without 404 errors, `vercel.json` configures:
```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "installCommand": "npm install",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

## 2. Build & Environment Settings
- **Project Slug:** `badynav`
- **Framework Preset:** Vite
- **Install Command:** `npm install`
- **Build Command:** `npm run build` (`tsc -b && vite build`)
- **Output Directory:** `dist`
- **Environment Variables:**
  - `VITE_API_BASE_URL=` *(leave empty in prototype deployment so isolated mock services run with zero `localhost` network errors)*
  - `VITE_ENABLE_PROTOTYPE_GRAPH=true`

## 3. HTTPS & Browser Hardware Notes
- Vercel automatically serves production URLs over **HTTPS**, which is required by mobile Safari/Chrome for `navigator.mediaDevices.getUserMedia` (QR camera scanning) and `navigator.geolocation` (outdoor browser GPS).
- Verify `vercel whoami` and deploy cleanly via `vercel link --yes --project badynav` followed by `vercel --prod --yes`.
