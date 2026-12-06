import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProfileDrawer } from '@/features/home/ProfileDrawer';
import { ProgressOverview } from '@/features/home/ProgressOverview';
import { useUserDoc } from '@/features/home/useUserDoc';
import { useAuthStore } from '@/store/authStore';
import { AppColors, FontFamily, Gradients } from '@/theme';

type QuickItem = { label: string; icon: React.ReactNode; color: string; bg: string; route: Href };

const QUICK: QuickItem[] = [
  { label: 'city_guide.title', color: '#6D90B8', bg: AppColors.primaryLight, route: '/city-guide',
    icon: <Ionicons name="business" size={22} color="#6D90B8" /> },
  { label: 'nav.ai', color: AppColors.aiColor, bg: AppColors.aiColorLight, route: '/ai',
    icon: <MaterialCommunityIcons name="robot" size={22} color={AppColors.aiColor} /> },
  { label: 'buddy.find', color: AppColors.buddyColor, bg: AppColors.buddyColorLight, route: '/buddy',
    icon: <Ionicons name="people" size={22} color={AppColors.buddyColor} /> },
  { label: 'nav.guides', color: AppColors.guidesColor, bg: AppColors.guidesColorLight, route: '/guides',
    icon: <Ionicons name="book" size={22} color={AppColors.guidesColor} /> },
  { label: 'nav.community', color: AppColors.communityColor, bg: AppColors.communityColorLight, route: '/community',
    icon: <Ionicons name="chatbubbles" size={22} color={AppColors.communityColor} /> },
  { label: 'services.title', color: AppColors.primaryDark, bg: AppColors.surfaceVariant, route: '/services',
    icon: <Ionicons name="pricetag" size={22} color={AppColors.primaryDark} /> },
  { label: 'nav.sos', color: AppColors.sosColor, bg: AppColors.sosColorLight, route: '/sos',
    icon: <Ionicons name="medkit" size={22} color={AppColors.sosColor} /> },
];

// Flutter'da bu zamanlar sabit metin; aynen bırakıldı.
const ANNOUNCEMENTS = [
  { title: 'home.announcement_sgk_title', desc: 'home.announcement_sgk_desc', time: '2h ago', icon: '🏥' },
  { title: 'home.announcement_buddy_title', desc: 'home.announcement_buddy_desc', time: '5h ago', icon: '🤝' },
  { title: 'home.announcement_event_title', desc: 'home.announcement_event_desc', time: '1d ago', icon: '🎉' },
];

const TIPS = [
  { key: 'home.daily_tip_1', icon: '💡' },
  { key: 'home.daily_tip_2', icon: '📱' },
  { key: 'home.daily_tip_3', icon: '🚇' },
];

export default function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const { data: profile, loading, error } = useUserDoc(user?.uid);
  const [tip, setTip] = useState(0);
  const [drawer, setDrawer] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('home.greeting_morning') : hour < 17 ? t('home.greeting_afternoon') : t('home.greeting_evening');
  const saved = user?.displayName?.trim();
  const displayName = saved || user?.email?.split('@')[0] || 'Student';
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
  const photo = user?.photoURL && !photoFailed ? user.photoURL : null;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <LinearGradient {...Gradients.primary} style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>{greeting} 👋</Text>
            <Text numberOfLines={1} style={styles.name}>{displayName}</Text>
            <View style={styles.emailPill}>
              <Text numberOfLines={1} style={styles.email}>{user?.email ?? t('home.member')}</Text>
            </View>
          </View>
          <Pressable onPress={() => setDrawer(true)} accessibilityLabel={t('home.open_profile')} style={styles.avatar}>
            {photo ? (
              <Image source={{ uri: photo }} style={styles.avatarImg} contentFit="cover" onError={() => setPhotoFailed(true)} />
            ) : (
              <Text style={styles.initials}>{initials}</Text>
            )}
          </Pressable>
        </LinearGradient>

        <View style={styles.body}>
          <Pressable onPress={() => setTip((i) => (i + 1) % TIPS.length)}>
            <LinearGradient {...Gradients.ai} style={styles.tip}>
              <Text style={{ fontSize: 32 }}>{TIPS[tip].icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.tipLabel}>{t('home.daily_tip')}</Text>
                <Text style={styles.tipText}>{t(TIPS[tip].key)}</Text>
              </View>
            </LinearGradient>
          </Pressable>

          <Text style={[styles.heading, { marginTop: 28 }]}>{t('home.quick_access')}</Text>
          <View style={styles.grid}>
            {QUICK.map((q) => (
              <Pressable
                key={q.label}
                onPress={() => router.navigate(q.route)}
                style={[styles.quick, { backgroundColor: q.bg, borderColor: q.color + '33' }]}>
                <View style={[styles.quickIcon, { backgroundColor: q.color + '26' }]}>{q.icon}</View>
                <View style={styles.quickRow}>
                  <Text style={[styles.quickLabel, { color: q.color }]}>{t(q.label)}</Text>
                  <Ionicons name="chevron-forward" size={14} color={q.color + '99'} />
                </View>
              </Pressable>
            ))}
          </View>

          <View style={{ marginTop: 28 }}>
            <ProgressOverview uid={user?.uid} profile={profile} loading={loading} error={error} />
          </View>

          <View style={styles.annHeader}>
            <Text style={styles.heading}>{t('home.announcements')}</Text>
            <Text style={styles.seeAll}>{t('home.announcement_all')}</Text>
          </View>
          {ANNOUNCEMENTS.map((a) => (
            <View key={a.title} style={styles.ann}>
              <View style={styles.annIcon}>
                <Text style={{ fontSize: 22 }}>{a.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.annTitle}>{t(a.title)}</Text>
                <Text numberOfLines={1} style={styles.annDesc}>{t(a.desc)}</Text>
              </View>
              <Text style={styles.annTime}>{a.time}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <ProfileDrawer
        visible={drawer}
        onClose={() => setDrawer(false)}
        user={user}
        profile={profile}
        displayName={displayName}
        initials={initials}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppColors.background },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 20, paddingBottom: 28 },
  greeting: { fontFamily: FontFamily.medium, fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  name: { fontFamily: FontFamily.extraBold, fontSize: 24, color: '#fff', letterSpacing: -0.5, marginTop: 4 },
  emailPill: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, marginTop: 6 },
  email: { fontFamily: FontFamily.medium, fontSize: 12, color: '#fff' },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImg: { width: 52, height: 52 },
  initials: { fontFamily: FontFamily.bold, fontSize: 18, color: '#fff' },
  body: { padding: 20 },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    borderRadius: 20,
    shadowColor: AppColors.aiColor,
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  tipLabel: { fontFamily: FontFamily.semiBold, fontSize: 11, letterSpacing: 0.5, color: 'rgba(255,255,255,0.7)' },
  tipText: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 20, color: '#fff', marginTop: 4 },
  heading: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textPrimary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 14 },
  quick: { width: '48%', flexGrow: 1, aspectRatio: 1.55, borderRadius: 18, borderWidth: 1, padding: 16, justifyContent: 'space-between' },
  quickIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  quickRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  quickLabel: { fontFamily: FontFamily.bold, fontSize: 14, flexShrink: 1 },
  annHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 28, marginBottom: 12 },
  seeAll: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.primary },
  ann: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: AppColors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.border,
    padding: 14,
    marginBottom: 10,
  },
  annIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: AppColors.surfaceVariant, alignItems: 'center', justifyContent: 'center' },
  annTitle: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.textPrimary },
  annDesc: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary, marginTop: 3 },
  annTime: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textHint },
});
