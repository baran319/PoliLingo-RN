import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { useMyOrders } from '@/features/services/ordersApi';
import { OrderCard } from '@/features/services/OrderCard';
import { useAuthStore } from '@/store/authStore';
import { AppColors, FontFamily } from '@/theme';

/** My Purchases: kullanıcının siparişleri. */
export default function PurchasesScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data, loading, error } = useMyOrders(user?.uid);

  return (
    <View style={styles.screen}>
      <AppHeader title={t('purchases.title')} back showHome />
      {loading ? (
        <ActivityIndicator color={AppColors.primary} style={{ marginTop: 40 }} />
      ) : error ? (
        <Text style={styles.error}>{t('purchases.load_error', { error })}</Text>
      ) : data && data.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>{t('purchases.empty')}</Text>
          <Button title={t('purchases.browse')} onPress={() => router.push('/services')} style={{ marginTop: 16 }} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {data?.map((o) => <OrderCard key={o.id} order={o} onPress={() => router.push({ pathname: '/purchases/[id]', params: { id: o.id } })} />)}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  list: { padding: 16, gap: 10, paddingBottom: 40 },
  empty: { padding: 32, alignItems: 'center' },
  emptyText: { fontFamily: FontFamily.regular, fontSize: 15, color: AppColors.textSecondary, textAlign: 'center' },
  error: { padding: 20, fontFamily: FontFamily.regular, color: AppColors.error },
});
