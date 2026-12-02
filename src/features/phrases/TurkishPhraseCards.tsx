import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily } from '@/theme';
import { PHRASES } from './phrases';

const CATEGORIES = ['all', 'transport', 'food', 'health', 'official'] as const;

/** Flutter TurkishPhraseCards (SOS ekranında kullanılır). */
export function TurkishPhraseCards() {
  const { t, i18n } = useTranslation();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('all');
  const lang = i18n.language.split('-')[0];
  const phrases = PHRASES.filter((p) => category === 'all' || p.category === category);

  return (
    <View>
      <Text style={styles.title}>{t('phrase_cards.title')}</Text>
      <Text style={styles.subtitle}>{t('phrase_cards.subtitle')}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {CATEGORIES.map((c) => {
          const on = c === category;
          return (
            <Pressable key={c} onPress={() => setCategory(c)} style={[styles.chip, on && styles.chipOn]}>
              <Text style={[styles.chipText, on && { color: AppColors.primaryDark }]}>{t(`phrase_cards.categories.${c}`)}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={{ gap: 8 }}>
        {phrases.map((p) => (
          <View key={p.turkish} style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.turkish}>{p.turkish}</Text>
              <Text style={styles.pron}>{p.pronunciation}</Text>
              <Text style={styles.trans}>{p.translations[lang] ?? p.translations.en}</Text>
            </View>
            <Pressable
              accessibilityLabel={t('phrase_cards.copy')}
              hitSlop={8}
              style={{ padding: 8 }}
              onPress={async () => {
                await Clipboard.setStringAsync(p.turkish);
                showToast(t('phrase_cards.copied'));
              }}>
              <Ionicons name="copy-outline" size={19} color={AppColors.primary} />
            </Pressable>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: FontFamily.bold, fontSize: 17, color: AppColors.textPrimary },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary, marginTop: 4 },
  chips: { gap: 8, paddingVertical: 10 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: AppColors.border, backgroundColor: AppColors.surface },
  chipOn: { borderColor: AppColors.primaryLight, backgroundColor: 'rgba(30,136,229,0.16)' },
  chipText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.textPrimary },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: AppColors.surface, borderRadius: 14, borderWidth: 1, borderColor: AppColors.border, paddingLeft: 14, paddingRight: 8, paddingVertical: 12 },
  turkish: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary },
  pron: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textHint, marginTop: 3 },
  trans: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary, marginTop: 5 },
});
