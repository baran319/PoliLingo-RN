// Flutter app_theme.dart ile birebir aynı renkler
export const AppColors = {
  primary: '#1565C0',
  primaryLight: '#1E88E5',
  primaryDark: '#0D47A1',

  secondary: '#00ACC1',
  secondaryLight: '#26C6DA',

  accent: '#FF6F00',
  accentLight: '#FFB300',

  success: '#2E7D32',
  successLight: '#E8F5E9',
  warning: '#F9A825',
  warningLight: '#FFF8E1',
  error: '#C62828',
  errorLight: '#FFEBEE',
  sos: '#D32F2F',

  background: '#F5F7FF',
  surface: '#FFFFFF',
  surfaceVariant: '#EEF2FF',
  cardBg: '#FFFFFF',

  textPrimary: '#0D1B3E',
  textSecondary: '#5C6B8A',
  textHint: '#9DAABB',
  textOnPrimary: '#FFFFFF',

  border: '#DDE3F0',
  divider: '#EEF2FF',

  aiColor: '#6C3FFB',
  aiColorLight: '#F0EBFF',
  buddyColor: '#00ACC1',
  buddyColorLight: '#E0F7FA',
  guidesColor: '#2E7D32',
  guidesColorLight: '#E8F5E9',
  sosColor: '#D32F2F',
  sosColorLight: '#FFEBEE',
  communityColor: '#FF6F00',
  communityColorLight: '#FFF3E0',
} as const;

export const Gradients = {
  primary: {
    colors: [AppColors.primary, AppColors.primaryLight],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
  ai: {
    colors: ['#6C3FFB', '#00ACC1'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  },
} as const;
