import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { BUDDIES } from '@/data/buddies';
import { ModeChips, SlotPicker, type BookingMode } from '@/features/buddy/SlotPicker';
import { CATEGORY_STYLE, priceLabel } from '@/features/services/ServiceCard';
import { localized, useService } from '@/features/services/servicesApi';
import { FormError } from '@/components/FormError';
import { AppColors, FontFamily } from '@/theme';

export default function ServiceDetailScreen() {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id, buddyId: presetBuddy } = useLocalSearchParams<{ id: string; buddyId?: string }>();
  const { data: service, loading, error } = useService(id);
  const [buddyId, setBuddyId] = useState<string | null>(typeof presetBuddy === 'string' ? presetBuddy : null);
  const [when, setWhen] = useState<Date | null>(null);
  const [buddyError, setBuddyError] = useState<string | null>(null);
  const [slotError, setSlotError] = useState<string | null>(null);
  const [chosenMode, setChosenMode] = useState<BookingMode>('online');

  if (loading) {
    return (
      <View style={styles.screen}>
        <AppHeader title={t('services.title')} back showHome />
        <ActivityIndicator color={AppColors.primary} style={{ marginTop: 40 }} />
      </View>
    );
  }
  if (error || !service || !service.active) {
    return (
      <View style={styles.screen}>
        <AppHeader title={t('services.title')} back showHome />
        <Text style={styles.notice}>{error ? t('services.load_error', { error }) : t('services.not_available')}</Text>
      </View>
    );
  }

  const st = CATEGORY_STYLE[service.category];
  const needsAppointment = service.category === 'buddy';
  const isVolunteer = service.id === 'buddy-volunteer';
  const mode: BookingMode = isVolunteer ? chosenMode : service.id === 'buddy-physical' ? 'in_person' : 'online';

  const next = () => {
    if (needsAppointment) {
      setBuddyError(buddyId ? null : t('services.select_buddy'));
      setSlotError(!when ? t('services.select_slot') : when.getTime() <= Date.now() ? t('services.past_time') : null);
      if (!buddyId || !when || when.getTime() <= Date.now()) return;
    }
    router.push({
      pathname: '/checkout/[id]',
      params: needsAppointment ? { id: service.id, buddyId: buddyId!, startAt: when!.toISOString(), mode } : { id: service.id },
    });
  };

  return (
    <View style={styles.screen}>
      <AppHeader title={t('services.title')} back showHome />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 110 + insets.bottom }]}>
        <View style={styles.hero}>
          <View style={[styles.heroIcon, { backgroundColor: st.bg }]}>{st.icon(st.color, 30)}</View>
          <Text style={styles.name}>{localized(service.name, i18n.language)}</Text>
          <Text style={[styles.price, { color: st.color }]}>{priceLabel(service, t)}</Text>
          {service.durationMinutes ? <Text style={styles.meta}>{t('services.duration_minutes', { count: service.durationMinutes })}</Text> : null}
        </View>

        <Text style={styles.desc}>{localized(service.description, i18n.language)}</Text>

        <Text style={styles.section}>{t('services.delivery_title')}</Text>
        <View style={styles.box}>
          <Text style={styles.boxText}>{t(`services.delivery.${service.delivery}`)}</Text>
        </View>

        {needsAppointment ? (
          <>
            <Text style={styles.section}>{t('services.appointment_title')}</Text>
            {isVolunteer ? (
              <ModeChips value={chosenMode} onChange={setChosenMode} />
            ) : (
              <View style={styles.modeRow}>
                <Ionicons name={mode === 'online' ? 'videocam-outline' : 'walk-outline'} size={18} color={AppColors.primary} />
                <Text style={styles.modeText}>{t(mode === 'online' ? 'services.mode_online' : 'services.mode_in_person')}</Text>
              </View>
            )}
            <Text style={styles.label}>{t('services.choose_buddy')}</Text>
            <View style={{ gap: 8 }}>
              {BUDDIES.map((b) => {
                const on = b.id === buddyId;
                return (
                  <Pressable key={b.id} onPress={() => {
                    setBuddyId(b.id);
                    setWhen(null);
                    setBuddyError(null);
                    setSlotError(null);
                  }} style={[styles.buddy, on && styles.buddyOn]}>
                    <View style={[styles.avatar, { backgroundColor: b.avatarColor }]}>
                      <Text style={styles.avatarText}>{b.initials}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.buddyName}>{b.name}</Text>
                      <Text style={styles.buddyUni}>{b.university}</Text>
                    </View>
                    {on ? <Ionicons name="checkmark-circle" size={22} color={AppColors.primary} /> : null}
                  </Pressable>
                );
              })}
            </View>
            <FormError text={buddyError} />
            <Text style={styles.label}>{t('services.choose_datetime')}</Text>
            <SlotPicker
              buddyId={buddyId}
              value={when}
              onChange={(d) => {
                setWhen(d);
                setSlotError(null);
              }}
            />
            <FormError text={slotError} />
          </>
        ) : null}

        <Text style={styles.section}>{t('services.terms_title')}</Text>
        <Text style={styles.small}>{t('services.terms')}</Text>

        <View style={styles.warning}>
          <Ionicons name="information-circle-outline" size={18} color={AppColors.warning} style={{ marginTop: 1 }} />
          <Text style={styles.warningText}>{t('services.warning')}</Text>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button title={t('services.continue')} onPress={next} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  content: { padding: 16, gap: 12 },
  notice: { padding: 24, textAlign: 'center', fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary },
  hero: { alignItems: 'center', gap: 6, padding: 18, backgroundColor: AppColors.surface, borderRadius: 20, borderWidth: 1, borderColor: AppColors.border },
  heroIcon: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: FontFamily.bold, fontSize: 20, color: AppColors.textPrimary, textAlign: 'center', marginTop: 6 },
  price: { fontFamily: FontFamily.extraBold, fontSize: 18 },
  meta: { fontFamily: FontFamily.medium, fontSize: 13, color: AppColors.textSecondary },
  desc: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 22, color: AppColors.textPrimary },
  section: { fontFamily: FontFamily.bold, fontSize: 16, color: AppColors.textPrimary, marginTop: 8 },
  box: { padding: 14, backgroundColor: AppColors.surface, borderRadius: 14, borderWidth: 1, borderColor: AppColors.border },
  boxText: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: AppColors.textSecondary },
  modeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modeText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.textPrimary },
  label: { fontFamily: FontFamily.medium, fontSize: 13, color: AppColors.textSecondary, marginTop: 4 },
  buddy: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, backgroundColor: AppColors.surface, borderRadius: 14, borderWidth: 1, borderColor: AppColors.border },
  buddyOn: { borderColor: AppColors.primary, backgroundColor: AppColors.surfaceVariant },
  avatar: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: FontFamily.bold, fontSize: 14, color: '#fff' },
  buddyName: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textPrimary },
  buddyUni: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary },
  small: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 19, color: AppColors.textSecondary },
  warning: { flexDirection: 'row', gap: 8, padding: 14, borderRadius: 14, backgroundColor: AppColors.warningLight, borderWidth: 1, borderColor: 'rgba(249,168,37,0.4)', marginTop: 4 },
  warningText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 18, color: AppColors.textPrimary },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, backgroundColor: AppColors.surface, borderTopWidth: 1, borderTopColor: AppColors.border },
});
