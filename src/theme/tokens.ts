/**
 * ClarityLab Healthcare Design System Tokens
 * Calm clinical blue & teal palette with an 8-point spacing scale.
 */
export const colors = {
  background: '#F6F8FB',
  surface: '#FFFFFF',
  surfaceSubtle: '#F8FAFC',
  surfaceMuted: '#F1F5F9',

  border: '#E2E8F0',
  borderSubtle: '#F1F5F9',
  borderStrong: '#CBD5E1',

  primary: '#0F4C81',
  primaryInteractive: '#1565C0',
  primaryLight: '#EFF6FF',
  primaryTint: '#DBEAFE',
  primaryBorder: '#BFDBFE',

  teal: '#0D9488',
  tealDark: '#0F766E',
  tealLight: '#F0FDFA',
  tealTint: '#CCFBF1',
  tealBorder: '#99F6E4',

  ink: '#0F172A',
  inkSecondary: '#334155',
  inkMuted: '#64748B',
  inkSubtle: '#94A3B8',

  success: '#059669',
  successDark: '#065F46',
  successBg: '#ECFDF5',
  successBorder: '#A7F3D0',

  warning: '#D97706',
  warningDark: '#92400E',
  warningBg: '#FFFBEB',
  warningBorder: '#FDE68A',

  danger: '#DC2626',
  dangerDark: '#991B1B',
  dangerBg: '#FEF2F2',
  dangerBorder: '#FECACA',

  info: '#0284C7',
  infoDark: '#075985',
  infoBg: '#F0F9FF',
  infoBorder: '#BAE6FD',
} as const;

/** Strict 8-point spacing scale (4, 8, 12, 16, 20, 24, 32, 40). */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 9999,
} as const;

export const typography = {
  screenTitle: { fontSize: 22, lineHeight: 28, fontWeight: '700' as const },
  sectionHeading: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  cardTitle: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  body: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
  bodyMedium: { fontSize: 14, lineHeight: 20, fontWeight: '500' as const },
  supporting: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const },
  inputLabel: { fontSize: 13, lineHeight: 18, fontWeight: '600' as const },
  helper: { fontSize: 12, lineHeight: 16, fontWeight: '400' as const },
  metadata: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const },
  status: { fontSize: 11, lineHeight: 14, fontWeight: '600' as const },
};

export const cardShadow = {
  shadowColor: '#0F172A',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.04,
  shadowRadius: 8,
  elevation: 2,
} as const;

export const floatingShadow = {
  shadowColor: '#0F172A',
  shadowOffset: { width: 0, height: -2 },
  shadowOpacity: 0.05,
  shadowRadius: 8,
  elevation: 6,
} as const;
