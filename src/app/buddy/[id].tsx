import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BUDDIES } from '@/data/buddies';
import { ModeChips, SlotPicker, type BookingMode } from '@/features/buddy/SlotPicker';
import { CATEGORY_STYLE, priceLabel } from '@/features/services/ServiceCard';
import { localized, useServices } from '@/features/services/servicesApi';
import { Button } from '@/components/Button';
import { FormError } from '@/components/FormError';
import { AppColors, FontFamily } from '@/theme';

export default function BuddyDetailScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  // Flutter ile aynı: bilinmeyen id ilk buddy'ye düşer
  const buddy = BUDDIES.find((b) => b.id === id) ?? BUDDIES[0];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <LinearGradient colors={[buddy.avatarColor, buddy.avatarColor + 'CC']} style={[styles.hero, { paddingTop: insets.top + 64 }]}>
          <View style={styles.avatar}>
            <Text style={styles.initials}>{buddy.initials}</Text>
          </View>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{buddy.name}</Text>
            {buddy.isVerified ? <Ionicons name="checkmark-circle" size={20} color="#fff" /> : null}
          </View>
          <Text style={styles.university}>{buddy.university}</Text>
        </LinearGradient>

        <View style={styles.body}>
          <View style={styles.stats}>
            <Stat label={t('buddy.rating')} value={buddy.rating.toFixed(1)} icon="⭐" />
            <View style={styles.sep} />
            <Stat label={t('buddy.helped')} value={String(buddy.helped)} icon="🤝" />
            <View style={styles.sep} />
            <Stat label={t('buddy.country')} value={buddy.countryFlag} icon="" />
          </View>

          <Text style={[styles.heading, { marginTop: 20 }]}>{t('buddy.about')}</Text>
          <View style={styles.bioCard}>
            <Text style={styles.bio}>{buddy.bio}</Text>
          </View>

          <Text style={[styles.heading, { marginTop: 22 }]}>{t('buddy.speaks')}</Text>
          <View style={styles.chips}>
            {buddy.languages.map((l) => (
              <View key={l} style={[styles.chip, { backgroundColor: AppColors.buddyColorLight }]}>
                <Text style={[styles.chipText, { color: AppColors.buddyColor, fontFamily: FontFamily.semiBold }]}>{l}</Text>
              </View>
            ))}
          </View>

          <Text style={[styles.heading, { marginTop: 22 }]}>{t('buddy.interests')}</Text>
          <View style={styles.chips}>
            {buddy.interests.map((i) => (
              <View key={i} style={[styles.chip, { backgroundColor: AppColors.surfaceVariant }]}>
                <Text style={[styles.chipText, { color: AppColors.textSecondary }]}>{i}</Text>
              </View>
            ))}
          </View>

          <BookSection buddyId={buddy.id} />
        </View>
      </ScrollView>

      <View style={[styles.topBar, { top: insets.top + 8 }]} pointerEvents="box-none">
        <RoundButton icon="arrow-back" label={t('buddy.back')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/buddy'))} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <RoundButton icon="home-outline" label={t('nav.home')} onPress={() => router.navigate('/home')} />
          <RoundButton icon="heart-outline" label={t('buddy.save_buddy')} onPress={() => {}} />
        </View>
      </View>
    </View>
  );
}

const BOOK_IDS = ['buddy-volunteer', 'buddy-video', 'buddy-physical'];

function BookSection({ buddyId }: { buddyId: string }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { data: services } = useServices(true);
  const options = BOOK_IDS.map((id) => services?.find((x) => x.id === id)).filter((x) => !!x);
  const [pick, setPick] = useState<string | null>(null);
  const [mode, setMode] = useState<BookingMode>('online');
  const [when, setWhen] = useState<Date | null>(null);
  const [slotError, setSlotError] = useState<string | null>(null);
  const selected = options.find((o) => o.id === pick) ?? options[0];
  if (!selected) return null;

  const effMode: BookingMode = selected.id === 'buddy-physical' ? 'in_person' : selected.id === 'buddy-volunteer' ? mode : 'online';
  const next = () => {
    if (!when) return setSlotError(t('services.select_appointment'));
    router.push({ pathname: '/checkout/[id]', params: { id: selected.id, buddyId, startAt: when.toISOString(), mode: effMode } });
  };

  return (
    <View style={{ marginTop: 26, gap: 10 }}>
      <Text style={[styles.heading, { marginBottom: 0 }]}>{t('buddy.book_title')}</Text>
      <Text style={styles.subLabel}>{t('buddy.choose_option')}</Text>
      {options.map((o) => {
        const on = o.id === selected.id;
        const st = CATEGORY_STYLE[o.category];
        return (
          <Pressable key={o.id} onPress={() => setPick(o.id)} style={[styles.option, on && styles.optionOn]}>
            <View style={[styles.optIcon, { backgroundColor: st.bg }]}>{st.icon(st.color, 20)}</View>
            <View style={{ flex: 1 }}>
              <Text style={styles.optName}>{localized(o.name, i18n.language)}</Text>
              <Text style={styles.optSub}>{priceLabel(o, t)}</Text>
            </View>
            {on ? <Ionicons name="checkmark-circle" size={22} color={AppColors.buddyColor} /> : null}
          </Pressable>
        );
      })}
      {selected.id === 'buddy-volunteer' ? (
        <>
          <Text style={styles.subLabel}>{t('buddy.choose_mode')}</Text>
          <ModeChips value={mode} onChange={setMode} />
        </>
      ) : null}
      <Text style={styles.subLabel}>{t('buddy.choose_slot')}</Text>
      <SlotPicker
        buddyId={buddyId}
        value={when}
        onChange={(d) => {
          setWhen(d);
          setSlotError(null);
        }}
      />
      <FormError text={slotError} />
      <View style={{ marginTop: 8, marginBottom: 20 }}>
        <Button title={t('services.continue')} onPress={next} />
      </View>
    </View>
  );
}

function RoundButton({ icon, onPress, label }: { icon: keyof typeof Ionicons.glyphMap; onPress: () => void; label: string }) {
  return (
    <Pressable onPress={onPress} accessibilityLabel={label} style={styles.round}>
      <Ionicons name={icon} size={22} color="#fff" />
    </Pressable>
  );
}

function Stat({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={styles.statValue}>{icon}{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppColors.background },
  topBar: { position: 'absolute', left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between' },
  round: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.25)', alignItems: 'center', justifyContent: 'center' },
  hero: { alignItems: 'center', paddingHorizontal: 20, paddingBottom: 22 },
  avatar: { width: 96, height: 96, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.25)', borderWidth: 2, borderColor: 'rgba(255,255,255,0.55)', alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: FontFamily.extraBold, fontSize: 32, color: '#fff' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  name: { fontFamily: FontFamily.bold, fontSize: 22, color: '#fff' },
  university: { fontFamily: FontFamily.regular, fontSize: 14, color: 'rgba(255,255,255,0.85)', marginTop: 4 },
  body: { padding: 20 },
  stats: { flexDirection: 'row', alignItems: 'center', backgroundColor: AppColors.surface, borderRadius: 18, borderWidth: 1, borderColor: AppColors.border, padding: 16 },
  sep: { width: 1, height: 42, backgroundColor: AppColors.border },
  statValue: { fontFamily: FontFamily.extraBold, fontSize: 20, color: AppColors.textPrimary },
  statLabel: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textHint, marginTop: 4 },
  heading: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textPrimary, marginBottom: 10 },
  bioCard: { backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border, padding: 16 },
  bio: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 22, color: AppColors.textSecondary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  chipText: { fontFamily: FontFamily.medium, fontSize: 14 },
  subLabel: { fontFamily: FontFamily.medium, fontSize: 13, color: AppColors.textSecondary },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, backgroundColor: AppColors.surface, borderRadius: 14, borderWidth: 1, borderColor: AppColors.border },
  optionOn: { borderColor: AppColors.buddyColor, backgroundColor: AppColors.buddyColorLight },
  optIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  optName: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textPrimary },
  optSub: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary, marginTop: 2 },
});
