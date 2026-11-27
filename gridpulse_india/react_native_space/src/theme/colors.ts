export const colors = {
  background: '#0A0A0A',
  surface: '#111111',
  card: '#1A1A1A',
  elevated: '#222222',
  primary: '#00C853',
  accent: '#00BFA5',
  danger: '#EF4444',
  warning: '#FBBF24',
  orange: '#F97316',
  textPrimary: '#E0E0E0',
  textSecondary: '#9E9E9E',
  textMuted: '#616161',
  border: 'rgba(255,255,255,0.06)',
  white: '#FFFFFF',
  black: '#000000',
  gradientPrimary: ['#00C853', '#00BFA5'] as const,
  // Fuel colors
  solar: '#FBBF24',
  wind: '#38BDF8',
  hydro: '#60A5FA',
  nuclear: '#A78BFA',
  coal: '#6B7280',
  gas: '#F97316',
  biomass: '#34D399',
  imports: '#EC4899',
};

export function intensityColor(gco2: number): string {
  if (gco2 <= 200) return colors.primary;
  if (gco2 <= 400) return colors.warning;
  if (gco2 <= 600) return colors.orange;
  return colors.danger;
}

export function intensityColorRGBA(gco2: number, alpha = 0.4): string {
  if (gco2 <= 200) return `rgba(0, 200, 83, ${alpha})`;
  if (gco2 <= 400) return `rgba(251, 191, 36, ${alpha})`;
  if (gco2 <= 600) return `rgba(249, 115, 22, ${alpha})`;
  return `rgba(239, 68, 68, ${alpha})`;
}
