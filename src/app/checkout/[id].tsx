import { Ionicons } from '@expo/vector-icons';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { BUDDIES } from '@/data/buddies';
import { dateTimeLabel, money } from '@/features/services/format';
import { PurchaseError, purchaseService } from '@/features/services/ordersApi';
import { CATEGORY_STYLE, priceLabel } from '@/features/services/ServiceCard';
import { localized, useService } from '@/features/services/servicesApi';
import type { Service } from '@/features/services/types';
import { useAuthStore } from '@/store/authStore';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily } from '@/theme';

type Done = { orderId: string };

const isPast = (d: Date) => d.getTime() <= Date.now();

/** Ödeme onayı: gerçek para yok, kart alanı yok (docs/DEMO_PLANI.md §0.1). */
export default function CheckoutScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const ready = useAuthStore((s) => s.ready);
  const { id, buddyId, startAt, mode: modeParam } = useLocalSearchParams<{ id: string; buddyId?: string; startAt?: string; mode?: string }>();
  const { data: service, loading, error } = useService(id);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const submitting = useRef(false);

  if (ready && !user) return <Redirect href="/login" />;

  const buddy = BUDDIES.find((b) => b.id === buddyId);
  const when = startAt ? new Date(startAt) : null;
  const whenValid = !!when && !Number.isNaN(when.getTime());
  const hasAppointment = !!buddy && whenValid;

  if (loading || !ready) {
    return (
      <View style={styles.screen}>
        <AppHeader title={t('checkout.title')} back />
        <ActivityIndicator color={AppColors.primary} style={{ marginTop: 40 }} />
      </View>
    );
  }
  if (error || !service || !service.active) {
    return (
      <View style={styles.screen}>
        <AppHeader title={t('checkout.title')} back />
        <Text style={styles.notice}>{error ? t('services.load_error', { error }) : t('checkout.unavailable')}</Text>
      </View>
    );
  }

  const isFree = service.price === 0;
  const isBuddy = service.category === 'buddy';
  const mode = service.id === 'buddy-physical' ? 'in_person' : service.id === 'buddy-volunteer' && modeParam === 'in_person' ? 'in_person' : 'online';
  const st = CATEGORY_STYLE[service.category];
  const name = localized(service.name, i18n.language);

  if (done) return <Success service={service} orderId={done.orderId} buddyName={buddy?.name} when={hasAppointment ? when : null} />;

  const confirm = async () => {
    if (!user || submitting.current) return;
    if (isBuddy && (!hasAppointment || isPast(when!))) {
      showToast(t('services.select_appointment'));
      return;
    }
    submitting.current = true;
    setBusy(true);
    try {
      const orderId = await purchaseService({
        user,
        service,
        appointment: isBuddy && hasAppointment ? { buddyId: buddy!.id, startAt: when!, mode } : null,
        note,
      });
      setDone({ orderId });
    } catch (e) {
      if (e instanceof PurchaseError) {
        showToast(t(e.code === 'price_changed' ? 'checkout.price_changed' : e.code === 'slot_taken' ? 'checkout.slot_taken' : 'checkout.unavailable'));
        if ((e.code === 'price_changed' || e.code === 'slot_taken') && router.canGoBack()) router.back();
      } else {
        showToast(t('checkout.failed', { error: e instanceof Error ? e.message : String(e) }));
      }
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.screen}>
      <AppHeader title={t('checkout.title')} back />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 110 + insets.bottom }]} keyboardShouldPersistTaps="handled">
        <Text style={styles.section}>{t('checkout.summary')}</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={[styles.icon, { backgroundColor: st.bg }]}>{st.icon(st.color, 22)}</View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{name}</Text>
              <Text style={styles.sub}>{priceLabel(service, t)}</Text>
            </View>
          </View>
          {isBuddy && hasAppointment ? (
            <View style={styles.detail}>
              <Line label={t('checkout.buddy')} value={buddy!.name} />
              <Line label={t('checkout.appointment')} value={dateTimeLabel(when!)} />
              <Line label="" value={t(mode === 'online' ? 'services.mode_online' : 'services.mode_in_person')} />
            </View>
          ) : null}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>{t('checkout.total')}</Text>
            <Text style={styles.totalValue}>{isFree ? t('services.free') : money(service.price)}</Text>
          </View>
        </View>

        <Text style={styles.label}>{t('checkout.note_label')}</Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder={t('checkout.note_hint')}
          placeholderTextColor={AppColors.textHint}
          maxLength={300}
          multiline
          textAlignVertical="top"
          style={styles.note}
        />

        <View style={styles.warning}>
          <Ionicons name="information-circle-outline" size={18} color={AppColors.warning} style={{ marginTop: 1 }} />
          <Text style={styles.warningText}>{t('services.warning')}</Text>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button title={busy ? t('checkout.processing') : t(isFree ? 'checkout.send_request' : 'checkout.pay')} onPress={confirm} loading={busy} />
      </View>
    </KeyboardAvoidingView>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.line}>
      <Text style={styles.lineLabel}>{label}</Text>
      <Text style={styles.lineValue}>{value}</Text>
    </View>
  );
}

function Success({ service, orderId, buddyName, when }: { service: Service; orderId: string; buddyName?: string; when: Date | null }) {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isFree = service.price === 0;
  const ai = service.grants.aiQuestions ?? 0;
  const doc = service.grants.documentAnalysis ?? 0;

  const lines: string[] = [];
  if (ai > 0) lines.push(t('checkout.success_ai', { count: ai }));
  if (doc > 0) lines.push(t('checkout.success_doc', { count: doc }));
  if (buddyName && when) lines.push(t('checkout.success_appointment', { buddy: buddyName, date: dateTimeLabel(when) }));
  if (service.delivery === 'request' && !(buddyName && when)) lines.push(t('checkout.success_request'));

  return (
    <View style={styles.screen}>
      <AppHeader title={t('checkout.title')} showHome />
      <View style={styles.successBody}>
        <View style={styles.check}>
          <Ionicons name="checkmark" size={44} color="#fff" />
        </View>
        <Text style={styles.successTitle}>{t(isFree ? 'checkout.success_title_free' : 'checkout.success_title')}</Text>
        {lines.map((l) => (
          <Text key={l} style={styles.successText}>{l}</Text>
        ))}
        <View style={styles.receipt}>
          <Text style={styles.receiptText}>{t('checkout.receipt', { no: orderId.slice(0, 6).toUpperCase() })}</Text>
          {!isFree ? <Text style={styles.receiptText}>{t('checkout.paid_total', { amount: money(service.price) })}</Text> : null}
        </View>
      </View>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12), gap: 10 }]}>
        {ai > 0 ? <Button title={t('checkout.open_ai')} onPress={() => router.replace('/ai')} /> : null}
        <Button title={t('checkout.more_services')} variant={ai > 0 ? 'outline' : 'primary'} onPress={() => router.dismissTo('/services')} />
        <Button title={t('checkout.go_home')} variant="outline" onPress={() => router.replace('/home')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  content: { padding: 16, gap: 12 },
  notice: { padding: 24, textAlign: 'center', fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary },
  section: { fontFamily: FontFamily.bold, fontSize: 16, color: AppColors.textPrimary },
  card: { padding: 16, backgroundColor: AppColors.surface, borderRadius: 18, borderWidth: 1, borderColor: AppColors.border, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary },
  sub: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textSecondary, marginTop: 2 },
  detail: { gap: 6, paddingTop: 4 },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  lineLabel: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textSecondary },
  lineValue: { flexShrink: 1, textAlign: 'right', fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textPrimary },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: AppColors.divider, paddingTop: 12 },
  totalLabel: { fontFamily: FontFamily.semiBold, fontSize: 15, color: AppColors.textPrimary },
  totalValue: { fontFamily: FontFamily.extraBold, fontSize: 20, color: AppColors.primary },
  label: { fontFamily: FontFamily.medium, fontSize: 13, color: AppColors.textSecondary, marginTop: 4 },
  note: { height: 90, borderWidth: 1, borderColor: AppColors.border, borderRadius: 12, padding: 12, backgroundColor: AppColors.surface, fontFamily: FontFamily.regular, fontSize: 15, color: AppColors.textPrimary },
  warning: { flexDirection: 'row', gap: 8, padding: 14, borderRadius: 14, backgroundColor: AppColors.warningLight, borderWidth: 1, borderColor: 'rgba(249,168,37,0.4)' },
  warningText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 18, color: AppColors.textPrimary },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, backgroundColor: AppColors.surface, borderTopWidth: 1, borderTopColor: AppColors.border },
  successBody: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  check: { width: 84, height: 84, borderRadius: 42, backgroundColor: AppColors.success, alignItems: 'center', justifyContent: 'center' },
  successTitle: { fontFamily: FontFamily.extraBold, fontSize: 22, color: AppColors.textPrimary, textAlign: 'center' },
  successText: { fontFamily: FontFamily.regular, fontSize: 15, lineHeight: 22, color: AppColors.textSecondary, textAlign: 'center' },
  receipt: { alignItems: 'center', gap: 2, marginTop: 8, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 12, backgroundColor: AppColors.surfaceVariant },
  receiptText: { fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textPrimary },
});
