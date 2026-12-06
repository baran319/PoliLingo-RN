import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { STATUS_COLOR } from '@/features/admin/labels';
import { AppColors, FontFamily } from '@/theme';
import { dateTimeLabel } from './DateTimeField';
import { money } from './format';
import { localized } from './servicesApi';
import type { Order } from './types';

export const orderNo = (o: Order) => o.id.slice(0, 6).toUpperCase();

export function StatusBadge({ status }: { status: Order['status'] }) {
  const { t } = useTranslation();
  const color = STATUS_COLOR[status];
  return (
    <View style={[styles.badge, { backgroundColor: color + '1F' }]}>
      <Text style={[styles.badgeText, { color }]}>{t(`purchases.status.${status}`)}</Text>
    </View>
  );
}

export function OrderCard({ order, onPress }: { order: Order; onPress?: () => void }) {
  const { t, i18n } = useTranslation();
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
      <View style={styles.top}>
        <Text style={styles.name}>{localized(order.serviceName, i18n.language)}</Text>
        <StatusBadge status={order.status} />
      </View>
      <Text style={styles.meta}>{t('purchases.order_no', { no: orderNo(order) })}</Text>
      <View style={styles.top}>
        <Text style={styles.meta}>{order.createdAt ? dateTimeLabel(order.createdAt) : '…'}</Text>
        <Text style={styles.price}>{order.price === 0 ? t('services.free') : money(order.price)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: 14, backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border, gap: 6 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { flex: 1, fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  badgeText: { fontFamily: FontFamily.bold, fontSize: 11 },
  meta: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary },
  price: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary },
});
