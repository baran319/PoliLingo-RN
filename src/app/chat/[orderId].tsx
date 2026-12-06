import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { BUDDIES } from '@/data/buddies';
import { ChatView } from '@/features/messages/ChatView';
import { useMyOrders } from '@/features/services/ordersApi';
import { useAuthStore } from '@/store/authStore';
import { AppColors, FontFamily } from '@/theme';

export default function ChatScreen() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { data, loading } = useMyOrders(user?.uid);
  const order = data?.find((o) => o.id === orderId);
  const buddy = BUDDIES.find((b) => b.id === order?.appointment?.buddyId);

  return (
    <View style={styles.screen}>
      <AppHeader title={buddy?.name ?? t('chat.title')} back showHome />
      {loading ? (
        <ActivityIndicator color={AppColors.primary} style={{ marginTop: 40 }} />
      ) : !order || !order.appointment ? (
        <Text style={styles.notice}>{t('purchases.not_found')}</Text>
      ) : (
        <ChatView order={order} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  notice: { padding: 24, textAlign: 'center', fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary },
});
