const rawApiBase = (import.meta.env.VITE_API_BASE_URL ?? '').trim();

export const appEnv = {
  appName: 'BADYNAV',
  fullName: 'Badya University Smart Navigation System',
  institutionName: 'Badya University, Egypt',
  teamName: 'PathFinders',
  tagline: 'Your Campus. Your Direction.',
  apiBaseUrl: rawApiBase,
  isBackendConfigured: rawApiBase.length > 0,
  enablePrototypeGraphDemo: import.meta.env.VITE_ENABLE_PROTOTYPE_GRAPH !== 'false',
  phaseLabel: 'Spring Boot API Connected — Prototype Campus Data',
} as const;
