import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { setSupportStatus, useAllSupportRequests, type SupportStatus } from '@/features/services/supportApi';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily } from '@/theme';
import { dateTime } from './labels';

const FILTERS: { key: SupportStatus | 'all'; label: string }[] = [
  { key: 'open', label: 'Açık' },
  { key: 'resolved', label: 'Çözüldü' },
  { key: 'all', label: 'Tümü' },
];

export function SupportTab() {
  const { data, loading, error } = useAllSupportRequests();
  const [filter, setFilter] = useState<SupportStatus | 'all'>('open');

  const toggle = async (id: string, to: SupportStatus) => {
    try {
      await setSupportStatus(id, to);
    } catch (e) {
      showToast(`Güncellenemedi: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  if (loading) return <ActivityIndicator color={AppColors.primary} style={{ marginTop: 40 }} />;
  if (error) return <Text style={styles.error}>Talepler yüklenemedi: {error}</Text>;

  const list = (data ?? []).filter((r) => filter === 'all' || r.status === filter);
  const openCount = (data ?? []).filter((r) => r.status === 'open').length;

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.chips}>
        {FILTERS.map((f) => {
          const on = f.key === filter;
          return (
            <Pressable key={f.key} onPress={() => setFilter(f.key)} style={[styles.chip, on && styles.chipOn]}>
              <Text style={[styles.chipText, on && { color: AppColors.primaryDark }]}>{f.label}{f.key === 'open' ? ` (${openCount})` : ''}</Text>
            </Pressable>
          );
        })}
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {list.length === 0 ? <Text style={styles.empty}>Bu filtrede talep yok.</Text> : null}
        {list.map((r) => {
          const refund = r.type === 'refund';
          const report = r.type === 'report';
          return (
            <View key={r.id} style={styles.card}>
              <View style={styles.top}>
                <View style={[styles.badge, { backgroundColor: (refund || report ? AppColors.warning : AppColors.primary) + '1F' }]}>
                  <Text style={[styles.badgeText, { color: refund || report ? AppColors.warning : AppColors.primary }]}>{refund ? 'İade' : report ? 'Mesaj bildirimi' : 'Yardım'}</Text>
                </View>
                <Text style={[styles.status, { color: r.status === 'open' ? AppColors.warning : AppColors.success }]}>{r.status === 'open' ? 'Açık' : 'Çözüldü'}</Text>
              </View>
              <Text style={styles.msg}>{r.message}</Text>
              <Text style={styles.meta}>{r.userEmail || '—'} · {dateTime(r.createdAt)}</Text>
              {r.orderId ? <Text style={styles.meta}>Sipariş no: {r.orderId.slice(0, 6).toUpperCase()}{refund ? ' · İadeyi Siparişler sekmesinden işle' : report ? ' · Sohbeti Mesajlar sekmesinden aç' : ''}</Text> : null}
              <Pressable onPress={() => toggle(r.id, r.status === 'open' ? 'resolved' : 'open')} style={styles.action}>
                <Text style={styles.actionText}>{r.status === 'open' ? 'Çözüldü olarak işaretle' : 'Yeniden aç'}</Text>
              </Pressable>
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
  list: { paddingHorizontal: 16, paddingBottom: 40, gap: 10 },
  card: { padding: 14, backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border, gap: 8 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  badgeText: { fontFamily: FontFamily.bold, fontSize: 11 },
  status: { fontFamily: FontFamily.bold, fontSize: 12 },
  msg: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: AppColors.textPrimary },
  meta: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary },
  action: { alignSelf: 'flex-start', paddingVertical: 6 },
  actionText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.primary },
  empty: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary, textAlign: 'center', paddingVertical: 30 },
  error: { padding: 20, fontFamily: FontFamily.regular, color: AppColors.error },
});
