export const Colors = {
  background: '#0F0A1E',
  surface: 'rgba(255, 255, 255, 0.06)',
  surfaceBorder: 'rgba(255, 255, 255, 0.12)',
  primary: '#7C3AED',
  primaryLight: '#A855F7',
  primaryGlow: 'rgba(124, 58, 237, 0.3)',
  text: '#FFFFFF',
  textSecondary: 'rgba(255, 255, 255, 0.6)',
  textMuted: 'rgba(255, 255, 255, 0.35)',
  gold: '#F59E0B',
  silver: '#94A3B8',
  bronze: '#CD7F32',
  success: '#10B981',
  error: '#EF4444',
  tabBar: 'rgba(15, 10, 30, 0.95)',
  separator: 'rgba(255, 255, 255, 0.08)',
}

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
}

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
}

export const Typography = {
  hero: { fontSize: 32, fontWeight: '800' as const, letterSpacing: -0.5 },
  title: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3 },
  heading: { fontSize: 18, fontWeight: '700' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  label: { fontSize: 13, fontWeight: '600' as const, letterSpacing: 0.5 },
  caption: { fontSize: 12, fontWeight: '400' as const },
}
