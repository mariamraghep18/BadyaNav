# Performance Guidelines

## 1. Mobile-First Bundle & Rendering Strategy
- **Route Splitting:** Pages beyond `WelcomePage` load via `React.lazy` in `src/App.tsx`.
- **Lazy 3D Isolation:** `three`, `@react-three/fiber`, and `@react-three/drei` are split into the `campus-3d` chunk in `vite.config.ts` and loaded only if the user selects `3D Prototype` inside Navigation, protected by `WebGLErrorBoundary`.
- **2D Priority:** Users immediately navigate with lightweight `IndoorFloorMap2D` or `LeafletOutdoorMap` without downloading Three.js.
- **QR & GPS Lifecycle Hygiene:** `QrCameraScanner` stops all media tracks and `requestAnimationFrame` loops on unmount/decode; `useDeviceGps` clears `watchPosition` listeners on unmount.
- **Reduced Motion & Stability:** `useReducedMotionPref` + CSS `prefers-reduced-motion` guard, `overflow-x: clip`, and explicit map container heights prevent CLS.
