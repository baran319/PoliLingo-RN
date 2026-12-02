import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { setLanguage, type AppLanguage } from '@/i18n';
import { AppColors, FontFamily, Gradients } from '@/theme';

const LANGUAGES: { code: AppLanguage; name: string; native: string; flag: string }[] = [
  { code: 'en', name: 'English', native: 'English', flag: '🇬🇧' },
  { code: 'tr', name: 'Turkish', native: 'Türkçe', flag: '🇹🇷' },
  { code: 'ar', name: 'Arabic', native: 'العربية', flag: '🇸🇦' },
  { code: 'ru', name: 'Russian', native: 'Русский', flag: '🇷🇺' },
  { code: 'fr', name: 'French', native: 'Français', flag: '🇫🇷' },
  { code: 'es', name: 'Spanish', native: 'Español', flag: '🇪🇸' },
];

// from=login ile açılırsa (login'deki 🌐 butonu) dili kaydedip geri döner,
// aksi halde ilk açılış akışında onboarding'e geçer.
export default function LanguageScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const [selected, setSelected] = useState<AppLanguage>(i18n.language as AppLanguage);

  const onContinue = async () => {
    await setLanguage(selected);
    if (from === 'login') {
      if (router.canGoBack()) router.back();
      else router.replace('/login');
    } else {
      router.replace('/onboarding');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content}>
        <LinearGradient {...Gradients.primary} style={styles.header}>
          <Text style={{ fontSize: 36 }}>🌐</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>{t('language.select')}</Text>
            <Text style={styles.headerSub}>{t('language.subtitle')}</Text>
          </View>
        </LinearGradient>

        <View style={styles.grid}>
          {LANGUAGES.map((l) => {
            const active = selected === l.code;
            return (
              <Pressable
                key={l.code}
                onPress={() => setSelected(l.code)}
                style={[styles.card, active && styles.cardActive]}>
                <Text style={{ fontSize: 28 }}>{l.flag}</Text>
                <Text style={[styles.native, active && { color: '#fff' }]}>{l.native}</Text>
                <Text style={[styles.name, active && { color: 'rgba(255,255,255,0.7)' }]}>{l.name}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Button
          title={t('language.continue')}
          onPress={onContinue}
          icon={<Ionicons name="arrow-forward" size={20} color="#fff" />}
          style={{ flexDirection: 'row' }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppColors.background },
  content: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, borderRadius: 20 },
  headerTitle: { fontFamily: FontFamily.bold, fontSize: 20, color: '#fff' },
  headerSub: { fontFamily: FontFamily.regular, fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 28 },
  card: {
    width: '48%',
    flexGrow: 1,
    aspectRatio: 1.45,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  cardActive: {
    backgroundColor: AppColors.primaryLight,
    borderColor: AppColors.primary,
    borderWidth: 2,
    shadowColor: AppColors.primary,
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  native: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary, marginTop: 6 },
  name: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textHint },
  footer: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 16 },
});
