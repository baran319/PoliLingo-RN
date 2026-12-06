import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { ServiceCard } from '@/features/services/ServiceCard';
import { useServices } from '@/features/services/servicesApi';
import type { ServiceCategory } from '@/features/services/types';
import { AppColors, FontFamily } from '@/theme';

const CATEGORIES: ServiceCategory[] = ['ai', 'guide', 'buddy', 'city'];

/** Ücretli Hizmetler kataloğu (Flutter'da karşılığı yok; docs/DEMO_PLANI.md §0.4). */
export default function ServicesCatalogScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { data, loading, error } = useServices(true);
  const [filter, setFilter] = useState<ServiceCategory | 'all'>('all');

  const chips: (ServiceCategory | 'all')[] = ['all', ...CATEGORIES];
  const visible = (data ?? []).filter((s) => filter === 'all' || s.category === filter);

  return (
    <View style={styles.screen}>
      <AppHeader title={t('services.title')} back showHome />
      {loading ? (
        <ActivityIndicator color={AppColors.primary} style={{ marginTop: 40 }} />
      ) : error ? (
        <Text style={styles.error}>{t('services.load_error', { error })}</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.subtitle}>{t('services.subtitle')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {chips.map((c) => {
              const on = c === filter;
              return (
                <Pressable key={c} onPress={() => setFilter(c)} style={[styles.chip, on && styles.chipOn]}>
                  <Text style={[styles.chipText, on && { color: AppColors.primaryDark }]}>{c === 'all' ? t('services.all') : t(`services.categories.${c}`)}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          {visible.length === 0 ? <Text style={styles.empty}>{t('services.empty')}</Text> : null}
          {visible.map((s) => (
            <ServiceCard key={s.id} service={s} onPress={() => router.push({ pathname: '/services/[id]', params: { id: s.id } })} />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  subtitle: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 19, color: AppColors.textSecondary },
  chips: { gap: 8, paddingVertical: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: AppColors.border, backgroundColor: AppColors.surface },
  chipOn: { borderColor: AppColors.primaryLight, backgroundColor: 'rgba(30,136,229,0.16)' },
  chipText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.textPrimary },
  empty: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary, textAlign: 'center', paddingVertical: 30 },
  error: { padding: 20, fontFamily: FontFamily.regular, color: AppColors.error },
});
