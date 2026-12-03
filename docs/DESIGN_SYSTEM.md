# Design System — BADYNAV

## 1. Visual Direction & Palette
BADYNAV uses a minimalist luxury university identity anchored on a clean white primary canvas (`#FFFFFF`) paired with the exact colors sampled from the official Badya University PNG logo:
- **Primary Background (`--badya-canvas`):** `#FFFFFF`
- **Warm Neutral Card Surface (`--badya-surface-warm`):** `#FAF7F2`
- **Border Neutral (`--badya-border`):** `#E7DFD3`
- **Logo Copper (`--badya-copper`):** `#CC783E`
- **Logo Champagne Gold (`--badya-gold`):** `#D6BD99` (deep accessible border/label gold `#9B7847`)
- **University Brown (`--badya-brown` / `--badya-brown-deep`):** `#3B2516` / `#26170D`
- **Restrained University Red (`--badya-banner-red`):** `#B84A42`

## 2. Verbatim Logo Handling
- Asset: `public/assets/badya-logo.png` & `src/assets/badya-logo.png` (`1024x292`, `37,862` bytes).
- Rendered via `BrandLogo` (`src/components/ui/BrandLogo.tsx`) with `object-contain` and zero distortion.
- Seated over `#2B1A10` crest backing so both `#CC783E` copper emblem and `#D6BD99` champagne gold wordmark preserve accessible contrast.

## 3. Typography, RTL & Accessibility
- **English (LTR):** `'Plus Jakarta Sans'`, system fallbacks.
- **Arabic (RTL):** `'Cairo'`, `'Tahoma'`, system fallbacks on `html[dir="rtl"]`.
- Touch targets enforce `min-h-10` / `min-h-11` (`40px–44px+`), `overflow-x: clip`, and `prefers-reduced-motion` compliance.
