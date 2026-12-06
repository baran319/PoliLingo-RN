import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { openChat } from '@/features/messages/openChat';
import { BUDDIES } from '@/data/buddies';
import { dateTimeLabel, money } from '@/features/services/format';
import { useMyOrders } from '@/features/services/ordersApi';
import { orderNo, StatusBadge } from '@/features/services/OrderCard';
import { localized } from '@/features/services/servicesApi';
import { useAuthStore } from '@/store/authStore';
import { AppColors, FontFamily } from '@/theme';

export default function PurchaseDetailScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, loading } = useMyOrders(user?.uid);
  const order = data?.find((o) => o.id === id);

  if (loading) {
    return (
      <View style={styles.screen}>
        <AppHeader title={t('purchases.detail_title')} back />
        <ActivityIndicator color={AppColors.primary} style={{ marginTop: 40 }} />
      </View>
    );
  }
  if (!order) {
    return (
      <View style={styles.screen}>
        <AppHeader title={t('purchases.detail_title')} back />
        <Text style={styles.notice}>{t('purchases.not_found')}</Text>
      </View>
    );
  }

  const buddy = BUDDIES.find((b) => b.id === order.appointment?.buddyId);
  const included: string[] = [];
  if ((order.grants.aiQuestions ?? 0) > 0) included.push(t('purchases.ai_questions', { count: order.grants.aiQuestions }));
  if ((order.grants.documentAnalysis ?? 0) > 0) included.push(t('purchases.doc_analysis', { count: order.grants.documentAnalysis }));
  const canRefund = (order.status === 'paid' || order.status === 'completed') && order.price > 0;

  return (
    <View style={styles.screen}>
      <AppHeader title={t('purchases.detail_title')} back showHome />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.name}>{localized(order.serviceName, i18n.language)}</Text>
          <Row label={t('purchases.status_label')} right={<StatusBadge status={order.status} />} />
          <Row label={t('purchases.order_no', { no: orderNo(order) })} />
          <Row label={t('purchases.date')} value={order.createdAt ? dateTimeLabel(order.createdAt) : '…'} />
          <Row label={t('purchases.amount')} value={order.price === 0 ? t('services.free') : money(order.price)} />
          {order.appointment ? (
            <>
              <Row label={t('purchases.appointment')} value={dateTimeLabel(order.appointment.startAt)} />
              <Row label={t('purchases.buddy')} value={buddy?.name ?? '—'} />
              <Row label="" value={t(order.appointment.mode === 'online' ? 'services.mode_online' : 'services.mode_in_person')} />
            </>
          ) : null}
          {included.length > 0 ? <Row label={t('purchases.included')} value={included.join(', ')} /> : null}
          {order.note ? <Row label={t('purchases.note')} value={order.note} /> : null}
        </View>

        {order.status === 'refund_requested' ? <Text style={styles.info}>{t('purchases.refund_pending')}</Text> : null}
        {canRefund || order.appointment ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {canRefund ? (
              <Button style={{ flex: 1 }} title={t('purchases.request_refund')} variant="outline" onPress={() => router.push({ pathname: '/help', params: { orderId: order.id } })} />
            ) : null}
            {order.appointment ? <Button style={{ flex: 1 }} title={t('chat.send_message')} onPress={() => openChat(router, order, t)} /> : null}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function Row({ label, value, right }: { label: string; value?: string; right?: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      {right ?? <Text style={styles.rowValue}>{value}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  notice: { padding: 24, textAlign: 'center', fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary },
  card: { padding: 16, backgroundColor: AppColors.surface, borderRadius: 18, borderWidth: 1, borderColor: AppColors.border, gap: 12 },
  name: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textPrimary },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  rowLabel: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textSecondary },
  rowValue: { flexShrink: 1, textAlign: 'right', fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.textPrimary },
  info: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 19, color: AppColors.textSecondary, textAlign: 'center' },
});
