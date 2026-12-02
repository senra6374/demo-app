import { ImageSourcePropType } from 'react-native';

/**
 * Central application configuration.
 * Toggle `USE_MOCK_API` to `false` and configure `API_BASE_URL` when connecting
 * the future NestJS + PostgreSQL/Prisma backend.
 */
export const appConfig = {
  APP_NAME: 'ClarityLab Diagnostics',
  APP_TAGLINE: 'Precision In-House Pathology & Patient Care',
  BRANDING: {
    brandPrefix: 'Clarity',
    brandSuffix: 'Lab',
    centreSubtitle: 'DIAGNOSTIC CENTRE',
    splashTagline: 'Test  •  Track  •  Stay Healthy',
    loadingText: 'Loading your health journey...',
    navyColor: '#003B7E',
    primaryBlueColor: '#0047AB',
    tealColor: '#00A8A8',
    lightWaveColor: '#D6E9FA',
    /**
     * Optional client logo asset override (e.g. `require('../../assets/images/client-logo.png')`).
     * When null, the vector medical drop emblem is rendered.
     */
    logoAsset: null as ImageSourcePropType | null,
  },
  USE_MOCK_API: true,
  API_BASE_URL: 'https://api.claritylab.example.com/v1',
  DEMO_FEATURES_ENABLED: true,
  DEMO_OTP_CODE: '123456',
  CURRENCY_SYMBOL: '₹',
  CURRENCY_CODE: 'INR',
  DEFAULT_LOCALE: 'en-IN',
  SIMULATED_NETWORK_DELAY_MS: 180,
} as const;
