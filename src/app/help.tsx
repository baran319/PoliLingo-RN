import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { errorBorder, FormError } from '@/components/FormError';
import { dateTimeLabel, money } from '@/features/services/format';
import { useMyOrders } from '@/features/services/ordersApi';
import { orderNo } from '@/features/services/OrderCard';
import { localized } from '@/features/services/servicesApi';
import { requestRefund, sendHelpMessage, useMySupportRequests } from '@/features/services/supportApi';
import { useAuthStore } from '@/store/authStore';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily } from '@/theme';

const FAQ = [1, 2, 3, 4] as const;

/** Help & Refunds: SSS, destek mesajı, iade talebi, taleplerim. */
export default function HelpScreen() {
  const { t, i18n } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const { orderId: presetOrder } = useLocalSearchParams<{ orderId?: string }>();
  const { data: orders } = useMyOrders(user?.uid);
  const { data: requests } = useMySupportRequests(user?.uid);

  const [open, setOpen] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(typeof presetOrder === 'string' ? presetOrder : null);
  const [reason, setReason] = useState('');
  const [refunding, setRefunding] = useState(false);
  const [messageError, setMessageError] = useState<string | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [reasonError, setReasonError] = useState<string | null>(null);

  const eligible = (orders ?? []).filter((o) => (o.status === 'paid' || o.status === 'completed') && o.price > 0);

  const send = async () => {
    if (!user) return;
    if (!message.trim()) return setMessageError(t('help.message_required'));
    setSending(true);
    try {
      await sendHelpMessage(user, message);
      setMessage('');
      showToast(t('help.sent'));
    } catch (e) {
      showToast(t('help.send_error', { error: e instanceof Error ? e.message : String(e) }));
    } finally {
      setSending(false);
    }
  };

  const refund = async () => {
    if (!user) return;
    const noOrder = !orderId;
    const noReason = !reason.trim();
    setOrderError(noOrder ? t('help.refund_select') : null);
    setReasonError(noReason ? t('help.message_required') : null);
    if (noOrder || noReason) return;
    setRefunding(true);
    try {
      await requestRefund(user, orderId, reason);
      setReason('');
      setOrderId(null);
      showToast(t('help.refund_sent'));
    } catch (e) {
      showToast(t('help.send_error', { error: e instanceof Error ? e.message : String(e) }));
    } finally {
      setRefunding(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
      <AppHeader title={t('help.title')} back showHome />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.section}>{t('help.faq_title')}</Text>
        <View style={styles.box}>
          {FAQ.map((n) => {
            const on = open === n;
            return (
              <Pressable key={n} onPress={() => setOpen(on ? null : n)} style={styles.faq}>
                <View style={styles.faqHead}>
                  <Text style={styles.faqQ}>{t(`help.faq${n}_q`)}</Text>
                  <Ionicons name={on ? 'chevron-up' : 'chevron-down'} size={18} color={AppColors.textSecondary} />
                </View>
                {on ? <Text style={styles.faqA}>{t(`help.faq${n}_a`)}</Text> : null}
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.section}>{t('help.refund_title')}</Text>
        {eligible.length === 0 ? (
          <Text style={styles.muted}>{t('help.refund_none')}</Text>
        ) : (
          <View style={styles.box}>
            <Text style={styles.label}>{t('help.refund_choose')}</Text>
            {eligible.map((o) => {
              const on = o.id === orderId;
              return (
                <Pressable
                  key={o.id}
                  onPress={() => {
                    setOrderId(o.id);
                    setOrderError(null);
                  }} style={[styles.order, on && styles.orderOn]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.orderName}>{localized(o.serviceName, i18n.language)}</Text>
                    <Text style={styles.orderMeta}>{orderNo(o)} · {o.createdAt ? dateTimeLabel(o.createdAt) : '…'} · {money(o.price)}</Text>
                  </View>
                  {on ? <Ionicons name="checkmark-circle" size={22} color={AppColors.primary} /> : null}
                </Pressable>
              );
            })}
            <FormError text={orderError} />
            <TextInput
              value={reason}
              onChangeText={(v) => {
                setReason(v);
                setReasonError(null);
              }}
              placeholder={t('help.refund_reason_hint')}
              placeholderTextColor={AppColors.textHint}
              multiline
              maxLength={1000}
              textAlignVertical="top"
              style={[styles.input, !!reasonError && errorBorder]}
            />
            <FormError text={reasonError} />
            <Button title={t('help.refund_send')} onPress={refund} loading={refunding} />
          </View>
        )}

        <Text style={styles.section}>{t('help.contact_title')}</Text>
        <View style={styles.box}>
          <TextInput
            value={message}
            onChangeText={(v) => {
              setMessage(v);
              setMessageError(null);
            }}
            placeholder={t('help.message_hint')}
            placeholderTextColor={AppColors.textHint}
            multiline
            maxLength={1000}
            textAlignVertical="top"
            style={[styles.input, !!messageError && errorBorder]}
          />
          <FormError text={messageError} />
          <Button title={t('help.send')} onPress={send} loading={sending} />
        </View>

        <Text style={styles.section}>{t('help.requests_title')}</Text>
        {requests && requests.length === 0 ? <Text style={styles.muted}>{t('help.requests_empty')}</Text> : null}
        <View style={{ gap: 10 }}>
          {requests?.map((r) => (
            <View key={r.id} style={styles.req}>
              <View style={styles.reqTop}>
                <Text style={styles.reqType}>{t(`help.type.${r.type}`)}</Text>
                <Text style={[styles.reqStatus, { color: r.status === 'open' ? AppColors.warning : AppColors.success }]}>{t(`help.request_status.${r.status}`)}</Text>
              </View>
              <Text style={styles.reqMsg}>{r.message}</Text>
              <Text style={styles.orderMeta}>{r.createdAt ? dateTimeLabel(r.createdAt) : '…'}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  content: { padding: 16, gap: 12, paddingBottom: 48 },
  section: { fontFamily: FontFamily.bold, fontSize: 16, color: AppColors.textPrimary, marginTop: 8 },
  box: { padding: 14, backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border, gap: 12 },
  muted: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textSecondary },
  faq: { gap: 8 },
  faqHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  faqQ: { flex: 1, fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.textPrimary },
  faqA: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 19, color: AppColors.textSecondary },
  label: { fontFamily: FontFamily.medium, fontSize: 13, color: AppColors.textSecondary },
  order: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: AppColors.border },
  orderOn: { borderColor: AppColors.primary, backgroundColor: AppColors.surfaceVariant },
  orderName: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textPrimary },
  orderMeta: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary, marginTop: 2 },
  input: { height: 96, borderWidth: 1, borderColor: AppColors.border, borderRadius: 12, padding: 12, fontFamily: FontFamily.regular, fontSize: 15, color: AppColors.textPrimary, backgroundColor: AppColors.background },
  req: { padding: 14, backgroundColor: AppColors.surface, borderRadius: 14, borderWidth: 1, borderColor: AppColors.border, gap: 6 },
  reqTop: { flexDirection: 'row', justifyContent: 'space-between' },
  reqType: { fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.textPrimary },
  reqStatus: { fontFamily: FontFamily.bold, fontSize: 12 },
  reqMsg: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: AppColors.textPrimary },
});
