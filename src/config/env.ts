const rawApiBase = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');
const rawAllowedDomains = (import.meta.env.VITE_ALLOWED_EMAIL_DOMAINS ?? '').trim();

export const appEnv = {
  appName: 'BADYNAV',
  fullName: 'Badya University Smart Navigation System',
  institutionName: 'Badya University, Egypt',
  teamName: 'PathFinders',
  tagline: 'Your Campus. Your Direction.',
  apiBaseUrl: rawApiBase,
  isBackendConfigured: rawApiBase.length > 0,
  allowedEmailDomains: rawAllowedDomains
    ? rawAllowedDomains
        .split(',')
        .map((d: string) => d.trim().toLowerCase())
        .filter(Boolean)
    : [],
  enablePrototypeGraphDemo: import.meta.env.VITE_ENABLE_PROTOTYPE_GRAPH !== 'false',
  isTestRuntime: import.meta.env.MODE === 'test',
  phaseLabel: rawApiBase
    ? 'Spring Boot Backend Connected'
    : 'Unconnected Frontend Shell — Backend URL Pending',
} as const;
