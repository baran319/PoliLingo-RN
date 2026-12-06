import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAllOrders } from '@/features/services/ordersApi';
import { AppColors, FontFamily } from '@/theme';
import { money, STATUS_COLOR, STATUS_LABEL, STATUS_ORDER } from './labels';

export function SummaryTab() {
  const { data, loading, error } = useAllOrders();
  if (loading) return <ActivityIndicator color={AppColors.primary} style={{ marginTop: 40 }} />;
  if (error) return <Text style={styles.error}>Özet yüklenemedi: {error}</Text>;

  const orders = data ?? [];
  // Gelir: yalnızca ödenmiş ve tamamlanmış siparişler (iptal ve iade hariç)
  const earning = orders.filter((o) => o.status === 'paid' || o.status === 'completed');
  const revenue = earning.reduce((sum, o) => sum + o.price, 0);

  const byService = new Map<string, { name: string; count: number; total: number }>();
  for (const o of earning) {
    const cur = byService.get(o.serviceId) ?? { name: o.serviceName.tr || o.serviceName.en, count: 0, total: 0 };
    cur.count += 1;
    cur.total += o.price;
    byService.set(o.serviceId, cur);
  }
  const top = [...byService.values()].sort((a, b) => b.count - a.count || b.total - a.total);

  return (
    <ScrollView contentContainerStyle={styles.list}>
      <View style={styles.row}>
        <Stat label="Toplam sipariş" value={String(orders.length)} />
        <Stat label="Toplam tutar" value={money(revenue)} />
      </View>
      <Text style={styles.note}>Toplam tutar yalnızca “Ödendi” ve “Tamamlandı” siparişleri sayar; iptal ve iade edilenler hariçtir.</Text>

      <Text style={styles.section}>Duruma göre</Text>
      <View style={styles.box}>
        {STATUS_ORDER.map((s) => (
          <View key={s} style={styles.line}>
            <View style={[styles.dot, { backgroundColor: STATUS_COLOR[s] }]} />
            <Text style={styles.lineLabel}>{STATUS_LABEL[s]}</Text>
            <Text style={styles.lineValue}>{orders.filter((o) => o.status === s).length}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.section}>En çok satılan hizmetler</Text>
      <View style={styles.box}>
        {top.length === 0 ? <Text style={styles.note}>Henüz ödenmiş sipariş yok.</Text> : null}
        {top.map((t) => (
          <View key={t.name} style={styles.line}>
            <Text style={[styles.lineLabel, { marginLeft: 0 }]}>{t.name}</Text>
            <Text style={styles.lineValue}>{t.count} · {money(t.total)}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 12, paddingBottom: 40 },
  row: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1, padding: 16, backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border },
  statValue: { fontFamily: FontFamily.extraBold, fontSize: 24, color: AppColors.primary },
  statLabel: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary, marginTop: 4 },
  note: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 17, color: AppColors.textSecondary },
  section: { fontFamily: FontFamily.bold, fontSize: 16, color: AppColors.textPrimary, marginTop: 8 },
  box: { padding: 14, backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border, gap: 10 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  lineLabel: { flex: 1, fontFamily: FontFamily.medium, fontSize: 14, color: AppColors.textPrimary },
  lineValue: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textPrimary },
  error: { padding: 20, fontFamily: FontFamily.regular, color: AppColors.error },
});
