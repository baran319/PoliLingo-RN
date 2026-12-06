import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { TurkishPhraseCards } from '@/features/phrases/TurkishPhraseCards';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily } from '@/theme';

// 110/155/156 Türkiye'de 112'ye bağlandı (İçişleri Bakanlığı, 2021): kartlar kaldırıldı, altta not var.
const NUMBERS = [
  { number: '112', label: 'sos.emergency_ambulance', icon: '🆘', color: '#D32F2F' },
  { number: '114', label: 'sos.poison_help', icon: '☠️', color: '#4E342E' },
  { number: '182', label: 'sos.mhrs', icon: '📅', color: '#00838F' },
  { number: '157', label: 'sos.yimer', icon: '🌐', color: '#00695C' },
];

const HOSPITALS = [
  { name: 'Istanbul Univ. Hospital', city: 'Istanbul', type: 'Public', phone: '+90 212 414 20 00' },
  { name: 'American Hospital', city: 'Istanbul', type: 'Private', phone: '+90 212 311 20 00' },
  { name: 'Hacettepe University Hospital', city: 'Ankara', type: 'Public', phone: '+90 312 305 50 00' },
  { name: 'Ege University Hospital', city: 'Izmir', type: 'Public', phone: '+90 232 390 40 00' },
];

const TIPS = ['sos.tip_passport', 'sos.tip_emergency_numbers', 'sos.tip_address', 'sos.tip_insurance', 'sos.tip_public_hospital'];


export default function SosScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const call = (number: string) =>
    Linking.openURL(`tel:${number.replace(/\s/g, '')}`).catch(() => showToast(t('city_guide.link_error')));

  return (
    <View style={styles.screen}>
      <View style={[styles.bar, { paddingTop: insets.top }]}>
        <View style={styles.barRow}>
          <View style={styles.barIcon}>
            <Ionicons name="alert-circle" size={18} color="#fff" />
          </View>
          <Text style={styles.barTitle}>{t('sos.title')}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => call('112')} style={styles.bigShadow}>
          <LinearGradient colors={['#B71C1C', '#D32F2F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.big}>
            <Ionicons name="call" size={32} color="#fff" />
            <View>
              <Text style={styles.bigTitle}>{t('sos.call_112')}</Text>
              <Text style={styles.bigSub}>{t('sos.general_emergency_free')}</Text>
            </View>
          </LinearGradient>
        </Pressable>

        <Text style={styles.section}>🚨 {t('sos.emergency_numbers')}</Text>
        <View style={styles.grid}>
          {NUMBERS.map((n) => (
            <Pressable key={n.label} onPress={() => call(n.number)} style={[styles.numCard, { backgroundColor: n.color + '14', borderColor: n.color + '40' }]}>
              <View style={styles.numTop}>
                <Text style={{ fontSize: 22 }}>{n.icon}</Text>
                <View style={[styles.numBadge, { backgroundColor: n.color }]}>
                  <Text style={styles.numBadgeText}>{n.number}</Text>
                </View>
              </View>
              <Text style={[styles.numLabel, { color: n.color }]}>{t(n.label)}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.note}>{t('sos.use_112_note')}</Text>

        <TurkishPhraseCards />

        <Text style={styles.section}>🏥 {t('sos.hospitals_major_cities')}</Text>
        <View style={{ gap: 10 }}>
          {HOSPITALS.map((h) => {
            const priv = h.type === 'Private';
            return (
              <View key={h.name} style={styles.hospital}>
                <View style={styles.hospIcon}>
                  <Text style={{ fontSize: 22 }}>🏥</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.hospTop}>
                    <Text style={styles.hospName}>{h.name}</Text>
                    <View style={[styles.hospType, { backgroundColor: priv ? AppColors.warningLight : AppColors.guidesColorLight }]}>
                      <Text style={[styles.hospTypeText, { color: priv ? AppColors.warning : AppColors.guidesColor }]}>{t(priv ? 'sos.private' : 'sos.public')}</Text>
                    </View>
                  </View>
                  <View style={styles.hospBottom}>
                    <Ionicons name="location-outline" size={12} color={AppColors.textHint} />
                    <Text style={styles.hospCity}>{h.city}</Text>
                    <View style={{ flex: 1 }} />
                    <Pressable onPress={() => call(h.phone)} style={styles.hospPhone} hitSlop={6}>
                      <Ionicons name="call-outline" size={13} color={AppColors.primary} />
                      <Text style={styles.hospPhoneText}>{h.phone}</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.tips}>
          <View style={styles.tipsHead}>
            <Text style={{ fontSize: 20 }}>⚠️</Text>
            <Text style={styles.tipsTitle}>{t('sos.important_tips')}</Text>
          </View>
          {TIPS.map((k) => (
            <View key={k} style={styles.tip}>
              <Ionicons name="information-circle-outline" size={15} color={AppColors.warning} style={{ marginTop: 2 }} />
              <Text style={styles.tipText}>{t(k)}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  note: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 18, color: AppColors.textSecondary, marginTop: -4 },
  screen: { flex: 1, backgroundColor: AppColors.background },
  bar: { backgroundColor: AppColors.surface },
  barRow: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  barIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: AppColors.sosColor, alignItems: 'center', justifyContent: 'center' },
  barTitle: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textPrimary },
  content: { padding: 16, gap: 24, paddingBottom: 40 },
  bigShadow: { borderRadius: 24, shadowColor: AppColors.sosColor, shadowOpacity: 0.4, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  big: { borderRadius: 24, padding: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  bigTitle: { fontFamily: FontFamily.extraBold, fontSize: 28, letterSpacing: 1, color: '#fff' },
  bigSub: { fontFamily: FontFamily.regular, fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  section: { fontFamily: FontFamily.bold, fontSize: 17, color: AppColors.textPrimary, marginBottom: -14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  numCard: { width: '48.5%', aspectRatio: 1.8, borderRadius: 16, borderWidth: 1, padding: 12, justifyContent: 'space-between' },
  numTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  numBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  numBadgeText: { fontFamily: FontFamily.extraBold, fontSize: 14, color: '#fff' },
  numLabel: { fontFamily: FontFamily.semiBold, fontSize: 12 },
  hospital: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, backgroundColor: AppColors.surface, borderWidth: 1, borderColor: AppColors.border },
  hospIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: AppColors.sosColorLight, alignItems: 'center', justifyContent: 'center' },
  hospTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hospName: { flex: 1, fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textPrimary },
  hospType: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6 },
  hospTypeText: { fontFamily: FontFamily.bold, fontSize: 10 },
  hospBottom: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 3 },
  hospCity: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textHint },
  hospPhone: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  hospPhoneText: { fontFamily: FontFamily.semiBold, fontSize: 11, color: AppColors.primary },
  tips: { padding: 18, borderRadius: 16, backgroundColor: AppColors.warningLight, borderWidth: 1, borderColor: 'rgba(249,168,37,0.4)' },
  tipsHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  tipsTitle: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary },
  tip: { flexDirection: 'row', gap: 8, marginBottom: 7 },
  tipText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 18, color: AppColors.textPrimary },
});
