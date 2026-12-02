export const STORAGE_KEYS = {
  SCHEMA_VERSION: '@claritylab/v1/schema_version',
  ONBOARDING_SEEN: '@claritylab/v1/onboarding_seen',
  AUTH_SESSION: '@claritylab/v1/auth_session',
  PATIENTS: '@claritylab/v1/patients',
  TESTS: '@claritylab/v1/tests',
  CATEGORIES: '@claritylab/v1/categories',
  CART: '@claritylab/v1/cart',
  APPOINTMENTS: '@claritylab/v1/appointments',
  PAYMENTS: '@claritylab/v1/payments',
  REPORTS: '@claritylab/v1/reports',
  NOTIFICATIONS: '@claritylab/v1/notifications',
} as const;

export const CURRENT_SCHEMA_VERSION = '1.0.0';
