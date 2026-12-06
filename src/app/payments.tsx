import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { dateTimeLabel } from '@/features/services/DateTimeField';
import { money } from '@/features/services/format';
import { useMyOrders } from '@/features/services/ordersApi';
import { orderNo, StatusBadge } from '@/features/services/OrderCard';
import { localized } from '@/features/services/servicesApi';
import { useAuthStore } from '@/store/authStore';
import { AppColors, FontFamily } from '@/theme';

/** Payment History: ödeme yapılmış (paidAt dolu, ücretli) siparişler. */
export default function PaymentsScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data, loading, error } = useMyOrders(user?.uid);

  const paid = (data ?? []).filter((o) => o.price > 0 && (o.paidAt || o.status === 'paid'));
  // Toplam harcama: iade edilen ve iptal edilenler hariç
  const spent = paid.filter((o) => o.status !== 'refunded' && o.status !== 'cancelled').reduce((sum, o) => sum + o.price, 0);

  return (
    <View style={styles.screen}>
      <AppHeader title={t('payments.title')} back showHome />
      {loading ? (
        <ActivityIndicator color={AppColors.primary} style={{ marginTop: 40 }} />
      ) : error ? (
        <Text style={styles.error}>{t('purchases.load_error', { error })}</Text>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          <View style={styles.total}>
            <Text style={styles.totalLabel}>{t('payments.total_spent')}</Text>
            <Text style={styles.totalValue}>{money(spent)}</Text>
          </View>
          {paid.length === 0 ? <Text style={styles.empty}>{t('payments.empty')}</Text> : null}
          {paid.map((o) => (
            <Pressable key={o.id} onPress={() => router.push({ pathname: '/purchases/[id]', params: { id: o.id } })} style={styles.card}>
              <View style={styles.top}>
                <Text style={styles.receipt}>{t('payments.receipt')} · {orderNo(o)}</Text>
                <StatusBadge status={o.status} />
              </View>
              <Text style={styles.name}>{localized(o.serviceName, i18n.language)}</Text>
              <View style={styles.top}>
                <Text style={styles.meta}>{dateTimeLabel(o.paidAt ?? o.createdAt ?? new Date(0))}</Text>
                <Text style={styles.price}>{money(o.price)}</Text>
              </View>
            </Pressable>
          ))}
          <Text style={styles.note}>{t('payments.free_note')}</Text>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  list: { padding: 16, gap: 10, paddingBottom: 40 },
  total: { padding: 16, backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border },
  totalLabel: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textSecondary },
  totalValue: { fontFamily: FontFamily.extraBold, fontSize: 26, color: AppColors.primary, marginTop: 2 },
  empty: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary, textAlign: 'center', paddingVertical: 24 },
  card: { padding: 14, backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border, gap: 6 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  receipt: { fontFamily: FontFamily.semiBold, fontSize: 12, color: AppColors.textSecondary },
  name: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary },
  meta: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary },
  price: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary },
  note: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textHint, textAlign: 'center', marginTop: 8 },
  error: { padding: 20, fontFamily: FontFamily.regular, color: AppColors.error },
});
