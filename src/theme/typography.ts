import type { TextStyle } from 'react-native';
import { AppColors } from './colors';

export const FontFamily = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extraBold: 'Inter_800ExtraBold',
} as const;

// Flutter textTheme karşılıkları
export const Typography = {
  displayLarge: { fontFamily: FontFamily.bold, fontSize: 32, letterSpacing: -0.5, color: AppColors.textPrimary },
  displayMedium: { fontFamily: FontFamily.bold, fontSize: 28, letterSpacing: -0.5, color: AppColors.textPrimary },
  headlineLarge: { fontFamily: FontFamily.bold, fontSize: 24, color: AppColors.textPrimary },
  headlineMedium: { fontFamily: FontFamily.semiBold, fontSize: 20, color: AppColors.textPrimary },
  headlineSmall: { fontFamily: FontFamily.semiBold, fontSize: 18, color: AppColors.textPrimary },
  titleLarge: { fontFamily: FontFamily.semiBold, fontSize: 16, color: AppColors.textPrimary },
  titleMedium: { fontFamily: FontFamily.medium, fontSize: 15, color: AppColors.textPrimary },
  bodyLarge: { fontFamily: FontFamily.regular, fontSize: 16, color: AppColors.textPrimary },
  bodyMedium: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary },
  bodySmall: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textHint },
  labelLarge: { fontFamily: FontFamily.semiBold, fontSize: 14, letterSpacing: 0.5, color: AppColors.textOnPrimary },
} satisfies Record<string, TextStyle>;
