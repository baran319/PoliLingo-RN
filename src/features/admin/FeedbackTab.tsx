import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { GUIDES } from '@/data/guides';
import { useAllFeedback, type FeedbackType } from '@/features/feedback/feedbackApi';
import { AppColors, FontFamily } from '@/theme';
import { dateTime } from './labels';

const FILTERS: { key: FeedbackType | 'all'; label: string }[] = [
  { key: 'all', label: 'Tümü' },
  { key: 'outdated_info', label: 'Hata bildirimi' },
  { key: 'general', label: 'Genel' },
];
const FEATURE_TR: Record<string, string> = { guides: 'Rehberler', ai: 'AI Asistan', buddy: 'Buddy', sos: 'SOS', city: 'Şehir Rehberi', community: 'Topluluk', services: 'Ücretli Hizmetler' };

/** Salt okunur geri bildirim listesi (metinler bilerek yalnızca Türkçe). */
export function FeedbackTab() {
  const { data, loading, error } = useAllFeedback();
  const [filter, setFilter] = useState<FeedbackType | 'all'>('all');

  if (loading) return <ActivityIndicator color={AppColors.primary} style={{ marginTop: 40 }} />;
  if (error) return <Text style={styles.error}>Geri bildirimler yüklenemedi: {error}</Text>;

  const list = (data ?? []).filter((f) => filter === 'all' || f.type === filter);
  const rated = (data ?? []).filter((f) => f.rating !== null);
  const avg = rated.length ? rated.reduce((s, f) => s + (f.rating ?? 0), 0) / rated.length : null;

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.chips}>
        {FILTERS.map((f) => {
          const on = f.key === filter;
          return (
            <Pressable key={f.key} onPress={() => setFilter(f.key)} style={[styles.chip, on && styles.chipOn]}>
              <Text style={[styles.chipText, on && { color: AppColors.primaryDark }]}>{f.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {avg !== null ? <Text style={styles.avg}>Ortalama puan: {avg.toFixed(1)} ({rated.length} değerlendirme)</Text> : null}
      <ScrollView contentContainerStyle={styles.list}>
        {list.length === 0 ? <Text style={styles.empty}>Bu filtrede geri bildirim yok.</Text> : null}
        {list.map((f) => {
          const outdated = f.type === 'outdated_info';
          const guide = GUIDES.find((g) => g.id === f.guideId);
          return (
            <View key={f.id} style={styles.card}>
              <View style={styles.top}>
                <Text style={[styles.badge, { color: outdated ? AppColors.warning : AppColors.primary }]}>{outdated ? 'Hata bildirimi' : 'Genel'}</Text>
                {f.rating !== null ? <Text style={styles.stars}>{'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)}</Text> : null}
              </View>
              {outdated ? <Text style={styles.meta}>Rehber: {guide?.title ?? f.guideId ?? '—'}</Text> : null}
              {f.feature ? <Text style={styles.meta}>En çok işe yarayan: {FEATURE_TR[f.feature] ?? f.feature}</Text> : null}
              {f.message ? <Text style={styles.msg}>{f.message}</Text> : null}
              <Text style={styles.meta}>{dateTime(f.createdAt)} · dil: {f.lang || '—'} · uid: {f.uid.slice(0, 8)}</Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: AppColors.border, backgroundColor: AppColors.surface },
  chipOn: { borderColor: AppColors.primaryLight, backgroundColor: 'rgba(30,136,229,0.16)' },
  chipText: { fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textPrimary },
  avg: { paddingHorizontal: 16, paddingBottom: 8, fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textSecondary },
  list: { paddingHorizontal: 16, paddingBottom: 40, gap: 10 },
  card: { padding: 14, backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border, gap: 6 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { fontFamily: FontFamily.bold, fontSize: 12 },
  stars: { fontSize: 16, color: '#F9A825' },
  msg: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: AppColors.textPrimary },
  meta: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary },
  empty: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary, textAlign: 'center', paddingVertical: 30 },
  error: { padding: 20, fontFamily: FontFamily.regular, color: AppColors.error },
});
