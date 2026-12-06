import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { createSampleOrder, updateOrderStatus, useAllOrders } from '@/features/services/ordersApi';
import { useServices } from '@/features/services/servicesApi';
import type { Order, OrderStatus } from '@/features/services/types';
import { useAuthStore } from '@/store/authStore';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily } from '@/theme';
import { dateTime, money, STATUS_COLOR, STATUS_LABEL, STATUS_ORDER, TRANSITIONS } from './labels';
import { OptionSheet } from './OptionSheet';

export function OrdersTab() {
  const user = useAuthStore((s) => s.user);
  const { data, loading, error } = useAllOrders();
  const { data: services } = useServices(true);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [selected, setSelected] = useState<Order | null>(null);
  const [sampleOpen, setSampleOpen] = useState(false);

  const changeStatus = async (status: string) => {
    const order = selected;
    setSelected(null);
    if (!order) return;
    try {
      await updateOrderStatus(order.id, status as OrderStatus);
      showToast(`Durum: ${STATUS_LABEL[status as OrderStatus]}`);
    } catch (e) {
      showToast(`Güncellenemedi: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  const makeSample = async (serviceId: string) => {
    setSampleOpen(false);
    const service = services?.find((s) => s.id === serviceId);
    if (!service || !user) return;
    try {
      await createSampleOrder(user, service);
      showToast('Örnek sipariş oluşturuldu.');
    } catch (e) {
      showToast(`Oluşturulamadı: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  if (loading) return <ActivityIndicator color={AppColors.primary} style={{ marginTop: 40 }} />;
  if (error) return <Text style={styles.error}>Siparişler yüklenemedi: {error}</Text>;

  const orders = (data ?? []).filter((o) => filter === 'all' || o.status === filter);
  const chips: (OrderStatus | 'all')[] = ['all', ...STATUS_ORDER];

  return (
    <View style={{ flex: 1 }}>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {chips.map((c) => {
            const on = c === filter;
            return (
              <Pressable key={c} onPress={() => setFilter(c)} style={[styles.chip, on && styles.chipOn]}>
                <Text style={[styles.chipText, on && { color: AppColors.primaryDark }]}>{c === 'all' ? 'Tümü' : STATUS_LABEL[c]}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {orders.length === 0 ? <Text style={styles.empty}>{data && data.length > 0 ? 'Bu durumda sipariş yok.' : 'Henüz sipariş yok.'}</Text> : null}
        {orders.map((o) => (
          <Pressable key={o.id} onPress={() => setSelected(o)} style={styles.card}>
            <View style={styles.top}>
              <Text style={styles.name}>{o.serviceName.tr || o.serviceName.en}</Text>
              <View style={[styles.badge, { backgroundColor: STATUS_COLOR[o.status] + '1F' }]}>
                <Text style={[styles.badgeText, { color: STATUS_COLOR[o.status] }]}>{STATUS_LABEL[o.status]}</Text>
              </View>
            </View>
            <Text style={styles.meta}>{o.userName || '—'} · {o.userEmail || '—'}</Text>
            <View style={styles.top}>
              <Text style={styles.meta}>{dateTime(o.createdAt)}</Text>
              <Text style={styles.price}>{money(o.price)}</Text>
            </View>
          </Pressable>
        ))}
        {/* GEÇİCİ: Aşama B'de (gerçek satın alma akışı gelince) kaldırılacak */}
        <Button title="Örnek sipariş oluştur" variant="outline" onPress={() => setSampleOpen(true)} style={{ marginTop: 8 }} />
      </ScrollView>

      <OptionSheet
        visible={!!selected}
        title="Sipariş durumunu değiştir"
        subtitle={selected ? `${selected.serviceName.tr || selected.serviceName.en} · şu an: ${STATUS_LABEL[selected.status]}` : undefined}
        emptyText="Bu durumdan başka bir duruma geçilemez."
        options={selected ? TRANSITIONS[selected.status].map((s) => ({ key: s, label: STATUS_LABEL[s], color: STATUS_COLOR[s] })) : []}
        onSelect={changeStatus}
        onClose={() => setSelected(null)}
      />
      <OptionSheet
        visible={sampleOpen}
        title="Örnek sipariş"
        subtitle="Hangi hizmetten ödenmiş bir sipariş oluşturulsun?"
        emptyText="Önce Hizmetler sekmesinden kataloğu yükle."
        options={(services ?? []).map((s) => ({ key: s.id, label: s.name.tr || s.name.en, sub: money(s.price) }))}
        onSelect={makeSample}
        onClose={() => setSampleOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: AppColors.border, backgroundColor: AppColors.surface },
  chipOn: { borderColor: AppColors.primaryLight, backgroundColor: 'rgba(30,136,229,0.16)' },
  chipText: { fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textPrimary },
  list: { paddingHorizontal: 16, paddingBottom: 40, gap: 10 },
  card: { padding: 14, backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border, gap: 6 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { flex: 1, fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  badgeText: { fontFamily: FontFamily.bold, fontSize: 11 },
  meta: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary },
  price: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary },
  empty: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary, textAlign: 'center', paddingVertical: 30 },
  error: { padding: 20, fontFamily: FontFamily.regular, color: AppColors.error },
});
