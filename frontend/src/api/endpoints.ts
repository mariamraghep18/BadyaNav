/**
 * Proposed Spring Boot REST API endpoint contract.
 * IMPORTANT: These endpoints are NOT active in the frontend prototype unless
 * VITE_API_BASE_URL is configured and backed by an active Spring Boot server.
 */
export const PROPOSED_SPRING_BOOT_ENDPOINTS = {
  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
    session: '/auth/me',
    verifyAdminOtp: '/auth/admin/verify-otp',
  },
  campus: {
    buildings: '/campus/buildings',
    floorsByBuilding: (buildingId: string) => `/campus/buildings/${buildingId}/floors`,
    pois: '/campus/pois',
    graphSnapshot: '/routing/graph',
    calculateRoute: '/routes/calculate',
  },
  qr: {
    resolveCheckpoint: (token: string) =>
      `/qr/checkpoints/resolve?token=${encodeURIComponent(token)}`,
  },
  share: {
    createShare: '/share/sessions',
    getShare: (shareId: string) => `/share/sessions/${encodeURIComponent(shareId)}`,
    stopShare: (shareId: string) => `/share/sessions/${encodeURIComponent(shareId)}`,
  },
  admin: {
    overview: '/admin/overview',
    buildings: '/admin/buildings',
    floors: '/admin/floors',
    pois: '/admin/pois',
    segments: '/admin/routing/segments',
    publishGraph: '/admin/routing/publish',
    qrCheckpoints: '/admin/qr/checkpoints',
    monitoring: '/admin/monitoring/health',
    users: '/admin/users',
    auditLogs: '/admin/audit-logs',
  },
} as const;
