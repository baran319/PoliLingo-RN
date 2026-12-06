import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, type Href } from 'expo-router';
import { signOut, type User } from 'firebase/auth';
import type { DocumentData } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { nativeLanguageName } from '@/i18n/languages';
import { auth } from '@/lib/firebase';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily, Gradients } from '@/theme';
import { overallProgress } from './progress';

type Props = {
  visible: boolean;
  onClose: () => void;
  user: User | null;
  profile: DocumentData | null;
  displayName: string;
  initials: string;
};

export function ProfileDrawer({ visible, onClose, user, profile, displayName, initials }: Props) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenW } = useWindowDimensions();
  const width = screenW * 0.86;
  const [slide] = useState(() => new Animated.Value(0));
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    if (!visible) return;
    slide.setValue(0);
    Animated.timing(slide, { toValue: 1, duration: 240, useNativeDriver: true }).start();
  }, [visible, slide]);

  // Önce kayarak kapanma animasyonu, sonra üst bileşene haber ver
  const close = (after?: () => void) => {
    Animated.timing(slide, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      onClose();
      after?.();
    });
  };

  const { completed, total, value } = overallProgress(profile);
  const details = [profile?.university, profile?.city].filter((v) => typeof v === 'string' && v).join(' · ');
  const photo = user?.photoURL && !photoFailed ? user.photoURL : null;

  const go = (href: Href) => close(() => router.navigate(href));

  const onSignOut = async () => {
    try {
      await signOut(auth);
      onClose();
      router.replace('/login');
    } catch {
      close(() => showToast(t('auth.err_generic')));
    }
  };

  if (!visible) return null;
  return (
    <Modal transparent visible animationType="none" onRequestClose={() => close()} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.45)', opacity: slide }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => close()} />
      </Animated.View>
      <Animated.View
        style={[
          styles.drawer,
          { width, transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [width, 0] }) }] },
        ]}>
        <LinearGradient {...Gradients.primary} style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <Pressable onPress={() => close()} hitSlop={10} style={styles.close} accessibilityLabel={t('home.close_profile')}>
            <Ionicons name="close" size={24} color="#fff" />
          </Pressable>
          <View style={styles.userRow}>
            <View style={styles.avatar}>
              {photo ? (
                <Image source={{ uri: photo }} style={{ width: 64, height: 64 }} contentFit="cover" onError={() => setPhotoFailed(true)} />
              ) : (
                <Text style={styles.initials}>{initials}</Text>
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={styles.name}>{displayName}</Text>
              <Text numberOfLines={1} style={styles.email}>{user?.email ?? t('home.member')}</Text>
            </View>
          </View>
          <View style={styles.progressRow}>
            <Ionicons name="sparkles" size={18} color="#fff" />
            <Text style={styles.progressText}>{t('home.steps_completed', { completed, total })}</Text>
            <Text style={styles.percent}>{Math.round(value * 100)}%</Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.round(value * 100)}%` }]} />
          </View>
        </LinearGradient>

        <ScrollView contentContainerStyle={styles.list}>
          <Text style={styles.section}>{t('home.profile').toUpperCase()}</Text>
          <InfoTile icon="school-outline" label={t('home.university')} value={details || t('home.not_set')} />
          <InfoTile icon="earth-outline" label={t('home.country')} value={(profile?.country as string) || t('home.not_set')} />

          <ActionTile
            icon={<Text style={{ fontSize: 20 }}>🌐</Text>}
            color={AppColors.primary}
            title={`${t('language.title')} · ${nativeLanguageName(i18n.language)}`}
            onPress={() => close(() => router.push({ pathname: '/language', params: { from: 'home' } }))}
          />

          <ActionTile
            icon={<Ionicons name="pricetag-outline" size={22} color={AppColors.primaryDark} />}
            color={AppColors.primaryDark}
            title={t('services.title')}
            onPress={() => go('/services')}
          />
          <ActionTile
            icon={<Ionicons name="receipt-outline" size={22} color={AppColors.primaryDark} />}
            color={AppColors.primaryDark}
            title={t('purchases.title')}
            onPress={() => go('/purchases')}
          />
          <ActionTile
            icon={<Ionicons name="card-outline" size={22} color={AppColors.primaryDark} />}
            color={AppColors.primaryDark}
            title={t('payments.title')}
            onPress={() => go('/payments')}
          />
          <ActionTile
            icon={<Ionicons name="help-buoy-outline" size={22} color={AppColors.primaryDark} />}
            color={AppColors.primaryDark}
            title={t('help.title')}
            onPress={() => go('/help')}
          />
          <ActionTile
            icon={<Ionicons name="chatbox-ellipses-outline" size={22} color={AppColors.primaryDark} />}
            color={AppColors.primaryDark}
            title={t('feedback.title')}
            onPress={() => go('/feedback')}
          />
          {profile?.role === 'admin' ? (
            <ActionTile
              icon={<Ionicons name="shield-checkmark-outline" size={22} color={AppColors.primaryDark} />}
              color={AppColors.primaryDark}
              title="Yönetici paneli"
              onPress={() => go('/admin')}
            />
          ) : null}

          <Text style={[styles.section, { marginTop: 20 }]}>{t('home.profile_shortcuts').toUpperCase()}</Text>
          <ActionTile icon={<MaterialCommunityIcons name="robot-outline" size={22} color={AppColors.aiColor} />} color={AppColors.aiColor} title={t('nav.ai')} onPress={() => go('/ai')} />
          <ActionTile icon={<Ionicons name="book-outline" size={22} color={AppColors.guidesColor} />} color={AppColors.guidesColor} title={t('nav.guides')} onPress={() => go('/guides')} />
          <ActionTile icon={<Ionicons name="people-outline" size={22} color={AppColors.buddyColor} />} color={AppColors.buddyColor} title={t('buddy.find')} onPress={() => go('/buddy')} />
          <ActionTile icon={<Ionicons name="medkit-outline" size={22} color={AppColors.sosColor} />} color={AppColors.sosColor} title={t('nav.sos')} onPress={() => go('/sos')} />
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <ActionTile icon={<Ionicons name="log-out-outline" size={22} color={AppColors.error} />} color={AppColors.error} title={t('home.sign_out')} onPress={onSignOut} />
        </View>
      </Animated.View>
    </Modal>
  );
}

function InfoTile({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.tile}>
      <View style={[styles.tileIcon, { backgroundColor: AppColors.surfaceVariant }]}>
        <Ionicons name={icon} size={20} color={AppColors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.tileLabel}>{label}</Text>
        <Text style={styles.tileValue}>{value}</Text>
      </View>
    </View>
  );
}

function ActionTile({ icon, color, title, onPress }: { icon: React.ReactNode; color: string; title: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.tile}>
      <View style={[styles.tileIcon, { backgroundColor: color + '1A' }]}>{icon}</View>
      <Text style={[styles.tileValue, { flex: 1 }]}>{title}</Text>
      <Ionicons name="chevron-forward" size={18} color={AppColors.textHint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  drawer: { position: 'absolute', right: 0, top: 0, bottom: 0, backgroundColor: AppColors.background },
  header: { paddingHorizontal: 20, paddingBottom: 22, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  close: { alignSelf: 'flex-end', padding: 4 },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 4 },
  avatar: { width: 64, height: 64, borderRadius: 32, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: FontFamily.bold, fontSize: 20, color: '#fff' },
  name: { fontFamily: FontFamily.bold, fontSize: 18, color: '#fff' },
  email: { fontFamily: FontFamily.regular, fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 18 },
  progressText: { flex: 1, fontFamily: FontFamily.semiBold, fontSize: 13, color: '#fff' },
  percent: { fontFamily: FontFamily.bold, color: '#fff' },
  track: { height: 6, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.25)', overflow: 'hidden', marginTop: 8 },
  fill: { height: 6, backgroundColor: '#fff' },
  list: { paddingHorizontal: 12, paddingTop: 18, paddingBottom: 12 },
  section: { fontFamily: FontFamily.bold, fontSize: 11, letterSpacing: 0.8, color: AppColors.textHint, paddingHorizontal: 12, marginBottom: 8 },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: AppColors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.border,
    padding: 12,
    marginBottom: 8,
  },
  tileIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tileLabel: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textHint },
  tileValue: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.textPrimary },
  footer: { borderTopWidth: 1, borderTopColor: AppColors.divider, padding: 12 },
});
