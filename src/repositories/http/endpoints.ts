/**
 * Future NestJS REST endpoint definitions.
 * When `appConfig.USE_MOCK_API` is switched to `false`, HTTP repository adapters
 * will call these endpoints against the NestJS + Prisma + PostgreSQL backend.
 */
export const API_ENDPOINTS = {
  AUTH: {
    REQUEST_OTP: '/auth/patient/otp/request',
    VERIFY_OTP: '/auth/patient/otp/verify',
    REGISTER: '/auth/patient/register',
    LOGOUT: '/auth/logout',
  },
  PATIENTS: {
    ME: '/patients/me',
    PREFERENCES: '/patients/me/notification-preferences',
  },
  CATALOGUE: {
    CATEGORIES: '/catalogue/categories',
    TESTS: '/catalogue/tests',
    TEST_DETAIL: (id: string) => `/catalogue/tests/${id}`,
  },
  SLOTS: {
    AVAILABILITY: '/appointments/slots/availability',
  },
  APPOINTMENTS: {
    LIST: '/appointments',
    DETAIL: (id: string) => `/appointments/${id}`,
    CANCEL: (id: string) => `/appointments/${id}/cancel`,
  },
  PAYMENTS: {
    LIST: '/payments',
    BY_APPOINTMENT: (id: string) => `/payments/appointment/${id}`,
  },
  REPORTS: {
    LIST: '/reports',
    DETAIL: (id: string) => `/reports/${id}`,
    PDF_SIGNED_URL: (id: string) => `/reports/${id}/pdf`,
  },
  NOTIFICATIONS: {
    LIST: '/notifications',
    MARK_READ: (id: string) => `/notifications/${id}/read`,
    MARK_ALL_READ: '/notifications/read-all',
  },
} as const;
