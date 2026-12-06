import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { doc, serverTimestamp, setDoc, type DocumentData } from 'firebase/firestore';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useMyOrders } from '@/features/services/ordersApi';
import { findGuideSupport, useServices } from '@/features/services/servicesApi';
import { db } from '@/lib/firebase';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily, Typography } from '@/theme';
import { overallProgress, PROGRESS_TRACKS, readCompleted, type ProgressTrack } from './progress';

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  residence: 'home-outline',
  banking: 'business-outline',
  education: 'school-outline',
  health: 'medkit-outline',
  transport: 'bus-outline',
};

type Props = { uid: string | undefined; profile: DocumentData | null; loading: boolean; error: string | null };

function Bar({ value, color, height }: { value: number; color: string; height: number }) {
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: color + '1F', overflow: 'hidden' }}>
      <View style={{ height, width: `${Math.round(value * 100)}%`, backgroundColor: color }} />
    </View>
  );
}

export function ProgressOverview({ uid, profile, loading, error }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [saving, setSaving] = useState<Set<string>>(new Set());
  const { data: services } = useServices(true);
  const { data: orders } = useMyOrders(uid);

  const heading = <Text style={styles.heading}>{t('home.progress')}</Text>;
  const message = (text: string) => (
    <View>
      {heading}
      <View style={[styles.card, { padding: 18 }]}>
        <Text style={Typography.bodyMedium}>{text}</Text>
      </View>
    </View>
  );

  if (!uid) return message(t('home.sign_in_progress'));
  if (error) return message(t('home.load_progress_error', { error }));
  if (loading) return <ActivityIndicator style={{ padding: 24 }} color={AppColors.primary} />;

  const { completed, total, value } = overallProgress(profile);

  const toggle = async (track: ProgressTrack, index: number, done: boolean) => {
    const steps = readCompleted(profile, track);
    steps[index] = done;
    setSaving((s) => new Set(s).add(track.id));
    try {
      // Flutter ile aynı: progress.{trackId}.{completedSteps, updatedAt}, merge
      await setDoc(
        doc(db, 'users', uid),
        { progress: { [track.id]: { completedSteps: steps, updatedAt: serverTimestamp() } } },
        { merge: true },
      );
    } catch (e) {
      showToast(t('home.save_progress_error', { error: e instanceof Error ? e.message : String(e) }));
    } finally {
      setSaving((s) => {
        const next = new Set(s);
        next.delete(track.id);
        return next;
      });
    }
  };

  return (
    <View>
      {heading}
      <View style={styles.card}>
        <View style={styles.overallRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.overallTitle}>{t('home.overall_progress')}</Text>
            <View style={{ marginTop: 8 }}>
              <Bar value={value} color={AppColors.primary} height={8} />
            </View>
          </View>
          <Text style={styles.percent}>{Math.round(value * 100)}%</Text>
        </View>
        <Text style={styles.steps}>{t('home.steps_completed', { completed, total })}</Text>
        <View style={styles.divider} />

        {PROGRESS_TRACKS.map((track) => {
          const steps = readCompleted(profile, track);
          const count = steps.filter(Boolean).length;
          const open = expanded === track.id;
          const busy = saving.has(track.id);
          return (
            <View key={track.id}>
              <Pressable onPress={() => setExpanded(open ? null : track.id)} style={styles.trackRow}>
                <Ionicons name={ICONS[track.category] ?? 'checkbox-outline'} size={24} color={track.color} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.trackTitle}>{t(track.titleKey)}</Text>
                  <View style={{ marginTop: 7 }}>
                    <Bar value={steps.length ? count / steps.length : 0} color={track.color} height={5} />
                  </View>
                </View>
                <Text style={styles.trackCount}>{count}/{steps.length}</Text>
                <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={22} color={AppColors.textSecondary} />
              </Pressable>

              {open ? (
                <View style={{ paddingBottom: 4 }}>
                  {track.stepKeys.map((key, i) => (
                    <Pressable key={key} disabled={busy} onPress={() => toggle(track, i, !steps[i])} style={styles.stepRow}>
                      <Ionicons
                        name={steps[i] ? 'checkbox' : 'square-outline'}
                        size={22}
                        color={steps[i] ? track.color : AppColors.textSecondary}
                      />
                      <Text style={[styles.stepText, busy && { opacity: 0.5 }]}>{t(key)}</Text>
                    </Pressable>
                  ))}
                  <Pressable
                    onPress={() => router.push({ pathname: '/guide/[id]', params: { id: track.guideId } })}
                    style={styles.openBtn}>
                    <Ionicons name="book-outline" size={18} color={AppColors.primary} />
                    <Text style={styles.openText}>{t('guides.open')}</Text>
                  </Pressable>
                  {(() => {
                    const support = findGuideSupport(services, track.guideId);
                    if (!support) return null;
                    // Liste yeniden eskiye sıralı; iptal/iade edilmemiş en yeni destek siparişi
                    const order = orders?.find((o) => o.serviceId === support.id && o.status !== 'cancelled' && o.status !== 'refunded');
                    return order ? (
                      <Pressable onPress={() => router.push({ pathname: '/purchases/[id]', params: { id: order.id } })} style={styles.openBtn}>
                        <Ionicons name="people-circle-outline" size={18} color={track.color} />
                        <Text style={[styles.openText, { color: track.color }]}>{t('services.support_status', { status: t(`purchases.status.${order.status}`) })}</Text>
                      </Pressable>
                    ) : (
                      <Pressable onPress={() => router.push({ pathname: '/services/[id]', params: { id: support.id } })} style={styles.openBtn}>
                        <Ionicons name="people-circle-outline" size={18} color={track.color} />
                        <Text style={[styles.openText, { color: track.color }]}>{t('services.get_help')}</Text>
                      </Pressable>
                    );
                  })()}
                </View>
              ) : null}
              <View style={styles.divider} />
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textPrimary, marginBottom: 14 },
  card: { backgroundColor: AppColors.surface, borderRadius: 20, borderWidth: 1, borderColor: AppColors.border, overflow: 'hidden' },
  overallRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingTop: 18, paddingBottom: 10 },
  overallTitle: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textPrimary },
  percent: { fontFamily: FontFamily.extraBold, fontSize: 18, color: AppColors.primary },
  steps: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary, paddingHorizontal: 18, paddingBottom: 8 },
  divider: { height: 1, backgroundColor: AppColors.divider },
  trackRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 12 },
  trackTitle: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.textPrimary },
  trackCount: { fontFamily: FontFamily.semiBold, fontSize: 12, color: AppColors.textSecondary },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 9 },
  stepText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textPrimary },
  openBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-end', paddingHorizontal: 16, paddingVertical: 10 },
  openText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.primary },
});
