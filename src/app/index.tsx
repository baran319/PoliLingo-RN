import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SUPPORTED_LANGUAGES, setLanguage } from '@/i18n';
import { app } from '@/lib/firebase';
import { AppColors, Radius, Spacing, Typography } from '@/theme';

// Aşama 1 test ekranı: tema, i18n ve Firebase bağlantısını doğrular.
export default function SetupCheckScreen() {
  const { t, i18n } = useTranslation();
  const firebaseOk = app.options.projectId === 'polilingo-4a22e';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>PoliLingo</Text>
      <Text style={styles.subtitle}>{t('onboarding.tagline')}</Text>

      <View style={styles.card}>
        <Text style={styles.row}>i18n: {i18n.language} → {t('common.save')} / {t('common.cancel')}</Text>
        <Text style={styles.row}>
          Firebase: {firebaseOk ? '✓ polilingo-4a22e' : '✗ config eksik (.env)'}
        </Text>
      </View>

      <View style={styles.langs}>
        {SUPPORTED_LANGUAGES.map((l) => (
          <Pressable
            key={l}
            onPress={() => setLanguage(l)}
            style={[styles.chip, i18n.language === l && styles.chipActive]}>
            <Text style={[styles.chipText, i18n.language === l && styles.chipTextActive]}>{l}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: Spacing.lg },
  title: { ...Typography.displayLarge, color: AppColors.primary },
  subtitle: { ...Typography.bodyMedium, textAlign: 'center' },
  card: {
    alignSelf: 'stretch',
    backgroundColor: AppColors.cardBg,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: AppColors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  row: { ...Typography.bodyLarge },
  langs: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, justifyContent: 'center' },
  chip: { backgroundColor: AppColors.surfaceVariant, borderRadius: Radius.chip, paddingHorizontal: 14, paddingVertical: 8 },
  chipActive: { backgroundColor: AppColors.primary },
  chipText: { ...Typography.titleMedium, fontSize: 12 },
  chipTextActive: { color: AppColors.textOnPrimary },
});
