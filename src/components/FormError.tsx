import { StyleSheet, Text } from 'react-native';

import { AppColors, FontFamily } from '@/theme';

/** Form içi doğrulama hatası: ilgili alanın hemen yanında kırmızı yazı. Metin yoksa hiçbir şey çizmez. */
export function FormError({ text }: { text?: string | null }) {
  return text ? <Text style={styles.text}>{text}</Text> : null;
}

/** Hatalı alanlar için kırmızı kenarlık stili. */
export const errorBorder = { borderColor: AppColors.error } as const;

const styles = StyleSheet.create({
  text: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.error },
});
