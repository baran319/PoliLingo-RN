import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { contentKey, GUIDES, GUIDES_LAST_VERIFIED, type GuideResource } from '@/data/guides';
import { ReportOutdatedSheet } from '@/features/guides/ReportOutdatedSheet';
import { progressData, readChecks, savedGuideIds } from '@/features/guides/guideProgress';
import { saveGuideProgress, setGuideSaved } from '@/features/guides/saveGuide';
import { findGuideSupport, useServices } from '@/features/services/servicesApi';
import { useUserDoc } from '@/features/home/useUserDoc';
import { useAuthStore } from '@/store/authStore';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily } from '@/theme';

export default function GuideDetailScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  // Flutter ile aynı: bilinmeyen id ilk rehbere düşer
  const guide = GUIDES.find((g) => g.id === id) ?? GUIDES[0];
  const key = contentKey(guide.id);
  const user = useAuthStore((s) => s.user);
  const { data: profile, loading, error } = useUserDoc(user?.uid);
  const { data: services } = useServices(true);
  const support = findGuideSupport(services, guide.id);
  const [saving, setSaving] = useState(false);
  const [savingBookmark, setSavingBookmark] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/guides'));

  if (!user) {
    return (
      <View style={styles.container}>
        <AppHeader title={t('guides.title')} back showHome />
        <View style={styles.center}>
          <Text style={styles.msg}>{t('guides.sign_in_required')}</Text>
        </View>
      </View>
    );
  }
  if (error || loading) {
    return (
      <View style={styles.container}>
        <AppHeader title={t(`guide_content.${key}.title`)} back showHome />
        <View style={styles.center}>
          {error ? <Text style={styles.msg}>{t('guides.load_detail_error', { error })}</Text> : <ActivityIndicator color={guide.color} />}
        </View>
      </View>
    );
  }

  const data = progressData(profile, guide);
  const completedSteps = readChecks(data.completedSteps, guide.steps.length);
  const checkedDocuments = readChecks(data.checkedDocuments, guide.documents.length);
  const isSaved = savedGuideIds(profile).has(guide.id);
  const count = completedSteps.filter(Boolean).length;
  const value = guide.steps.length ? count / guide.steps.length : 0;

  const persist = async (steps: boolean[], docs: boolean[]) => {
    setSaving(true);
    try {
      await saveGuideProgress(user.uid, guide, steps, docs);
    } catch (e) {
      showToast(t('guides.save_progress_error', { error: e instanceof Error ? e.message : String(e) }));
    } finally {
      setSaving(false);
    }
  };

  const toggleBookmark = async () => {
    setSavingBookmark(true);
    try {
      await setGuideSaved(user.uid, guide.id, !isSaved);
    } catch (e) {
      showToast(t('guides.save_error', { error: e instanceof Error ? e.message : String(e) }));
    } finally {
      setSavingBookmark(false);
    }
  };

  const openResource = async (r: GuideResource) => {
    try {
      await Linking.openURL(r.url);
    } catch {
      showToast(t('guides.open_error', { title: r.title }));
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={[guide.color, guide.color + 'BF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: insets.top + 64 }]}>
          <View style={styles.heroRow}>
            <Text style={{ fontSize: 40 }}>{guide.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text numberOfLines={2} style={styles.heroTitle}>{t(`guide_content.${key}.title`)}</Text>
              <View style={styles.durationRow}>
                <Ionicons name="time-outline" size={13} color="rgba(255,255,255,0.7)" />
                <Text style={styles.duration}>{t(`guide_content.${key}.duration`, { defaultValue: guide.duration })}</Text>
              </View>
            </View>
          </View>
          <View style={styles.heroProgress}>
            <View style={styles.heroTrack}>
              <View style={{ height: 7, width: `${Math.round(value * 100)}%`, backgroundColor: '#fff' }} />
            </View>
            <Text style={styles.heroCount}>{count}/{guide.steps.length}</Text>
          </View>
        </LinearGradient>
        {saving ? <ActivityIndicator color={guide.color} style={{ height: 2 }} /> : null}

        <View style={styles.body}>
          <Text style={styles.description}>{t(`guide_content.${key}.description`)}</Text>

          <View style={styles.verified}>
            <Ionicons name="link-outline" size={16} color={AppColors.guidesColor} />
            <Text style={styles.verifiedText}>{t('guides.verified_badge', { date: GUIDES_LAST_VERIFIED, count: guide.sources.length })}</Text>
          </View>

          <View style={styles.notice}>
            <Ionicons name="information-circle-outline" size={24} color={AppColors.warning} />
            <Text style={styles.noticeText}>{t('guides.verify_notice')}</Text>
          </View>

          <SectionHeader icon="document-text-outline" title={t('guides.documents')} color={guide.color} />
          <View style={styles.docsCard}>
            {guide.documents.map((d, i) => (
              <Pressable
                key={d}
                disabled={saving}
                onPress={() => {
                  const updated = [...checkedDocuments];
                  updated[i] = !updated[i];
                  persist(completedSteps, updated);
                }}
                style={styles.docRow}>
                <Ionicons
                  name={checkedDocuments[i] ? 'checkbox' : 'square-outline'}
                  size={22}
                  color={checkedDocuments[i] ? guide.color : AppColors.textSecondary}
                />
                <Text style={styles.docText}>{t(`guide_content.${key}.doc_${i + 1}`, { defaultValue: d })}</Text>
              </Pressable>
            ))}
          </View>

          <SectionHeader icon="checkbox-outline" title={t('guides.process')} color={guide.color} />
          {guide.steps.map((s, i) => {
            const done = completedSteps[i];
            return (
              <View
                key={i}
                style={[
                  styles.step,
                  done && { backgroundColor: guide.color + '0F', borderColor: guide.color + '66' },
                ]}>
                <View style={[styles.stepNum, { backgroundColor: done ? guide.color : AppColors.surfaceVariant }]}>
                  {done ? (
                    <Ionicons name="checkmark" size={18} color="#fff" />
                  ) : (
                    <Text style={[styles.stepNumText, { color: guide.color }]}>{i + 1}</Text>
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.stepTitle, done && { color: AppColors.textSecondary, textDecorationLine: 'line-through' }]}>
                    {t(`guide_content.${key}.step_${i + 1}`)}
                  </Text>
                  <Text style={styles.stepDesc}>{t(`guide_content.${key}.step_${i + 1}_desc`, { defaultValue: s.description })}</Text>
                </View>
                <Pressable
                  disabled={saving}
                  hitSlop={8}
                  onPress={() => {
                    const updated = [...completedSteps];
                    updated[i] = !done;
                    persist(updated, checkedDocuments);
                  }}
                  style={{ padding: 4, opacity: saving ? 0.5 : 1 }}>
                  <Ionicons name={done ? 'checkbox' : 'square-outline'} size={24} color={done ? guide.color : AppColors.textSecondary} />
                </Pressable>
              </View>
            );
          })}

          {count === guide.steps.length ? (
            <LinearGradient
              colors={[AppColors.guidesColor, AppColors.guidesColor + 'B3']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.congrats}>
              <Text style={{ fontSize: 36 }}>🎉</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.congratsTitle}>{t('guides.completed')}</Text>
                <Text style={styles.congratsText}>{t('guides.completed_saved')}</Text>
              </View>
            </LinearGradient>
          ) : null}

          <View style={{ marginTop: 24 }}>
            <SectionHeader icon="shield-checkmark-outline" title={t('guides.sources')} color={guide.color} />
          </View>
          <Text style={styles.updated}>{t('guides.updated_notice', { date: GUIDES_LAST_VERIFIED })}</Text>
          {guide.sources.map((r, i) => (
            <Pressable key={r.url} onPress={() => openResource(r)} style={styles.source}>
              <Ionicons name="open-outline" size={22} color={guide.color} />
              <Text style={styles.sourceText}>{t(`guide_content.${key}.source_${i + 1}`, { defaultValue: r.title })}</Text>
              <Ionicons name="chevron-forward" size={20} color={AppColors.textSecondary} />
            </Pressable>
          ))}
          <Pressable onPress={() => setReportOpen(true)} style={[styles.reportBtn, { borderColor: guide.color }]}>
            <Ionicons name="flag-outline" size={20} color={guide.color} />
            <Text style={[styles.reportBtnText, { color: guide.color }]}>{t('guides.report_outdated')}</Text>
          </Pressable>
          {support ? (
            <View style={styles.supportCard}>
              <Ionicons name="people-circle-outline" size={30} color={guide.color} />
              <View style={{ flex: 1 }}>
                <Text style={styles.supportDesc}>{t('services.get_support_desc')}</Text>
                <Pressable
                  onPress={() => router.push({ pathname: '/services/[id]', params: { id: support.id } })}
                  style={[styles.supportBtn, { backgroundColor: guide.color }]}>
                  <Text style={styles.supportBtnText}>{t('services.get_support')}</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
          <View style={{ height: 28 }} />
        </View>
      </ScrollView>

      <ReportOutdatedSheet visible={reportOpen} onClose={() => setReportOpen(false)} uid={user.uid} guideId={guide.id} guideTitle={t(`guide_content.${key}.title`)} />

      {/* Sabit üst butonlar (Flutter pinned AppBar karşılığı) */}
      <View style={[styles.topBar, { top: insets.top + 8 }]} pointerEvents="box-none">
        <RoundButton icon="arrow-back" onPress={goBack} label={t('common.back')} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <RoundButton icon="home-outline" onPress={() => router.navigate('/home')} label={t('nav.home')} />
          <RoundButton
            icon={isSaved ? 'bookmark' : 'bookmark-outline'}
            onPress={toggleBookmark}
            disabled={savingBookmark}
            label={isSaved ? t('guides.remove_saved') : t('guides.save_guide')}
          />
        </View>
      </View>
    </View>
  );
}

function RoundButton({ icon, onPress, label, disabled }: { icon: keyof typeof Ionicons.glyphMap; onPress: () => void; label: string; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityLabel={label} style={[styles.round, disabled && { opacity: 0.5 }]}>
      <Ionicons name={icon} size={22} color="#fff" />
    </Pressable>
  );
}

function SectionHeader({ icon, title, color }: { icon: keyof typeof Ionicons.glyphMap; title: string; color: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  verified: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  verifiedText: { flex: 1, fontFamily: FontFamily.medium, fontSize: 12, color: AppColors.guidesColor },
  reportBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 16, minHeight: 50, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1.5, backgroundColor: AppColors.surface },
  reportBtnText: { flexShrink: 1, textAlign: 'center', fontFamily: FontFamily.semiBold, fontSize: 14 },
  supportCard: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginTop: 20, padding: 16, borderRadius: 16, backgroundColor: AppColors.surface, borderWidth: 1, borderColor: AppColors.border },
  supportDesc: { fontFamily: FontFamily.regular, fontSize: 13, lineHeight: 19, color: AppColors.textSecondary },
  supportBtn: { alignSelf: 'flex-start', marginTop: 10, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  supportBtnText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: '#fff' },
  container: { flex: 1, backgroundColor: AppColors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  msg: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary, textAlign: 'center' },
  topBar: { position: 'absolute', left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between' },
  round: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.25)', alignItems: 'center', justifyContent: 'center' },
  hero: { paddingHorizontal: 20, paddingBottom: 20 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroTitle: { fontFamily: FontFamily.extraBold, fontSize: 22, color: '#fff', letterSpacing: -0.5 },
  durationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  duration: { fontFamily: FontFamily.regular, fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  heroProgress: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 },
  heroTrack: { flex: 1, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden' },
  heroCount: { fontFamily: FontFamily.bold, fontSize: 13, color: '#fff' },
  body: { padding: 20 },
  description: { fontFamily: FontFamily.regular, fontSize: 15, lineHeight: 22, color: AppColors.textSecondary },
  notice: { flexDirection: 'row', gap: 10, backgroundColor: AppColors.warningLight, borderRadius: 14, borderWidth: 1, borderColor: AppColors.warning + '4D', padding: 14, marginTop: 14, marginBottom: 24 },
  noticeText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 17, color: AppColors.textPrimary },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sectionTitle: { fontFamily: FontFamily.bold, fontSize: 17, color: AppColors.textPrimary },
  docsCard: { backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border, paddingVertical: 8, marginBottom: 24 },
  docRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10 },
  docText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textPrimary },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border, paddingVertical: 12, paddingLeft: 16, paddingRight: 12, marginBottom: 12 },
  stepNum: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { fontFamily: FontFamily.bold, fontSize: 14 },
  stepTitle: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textPrimary },
  stepDesc: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 17, color: AppColors.textSecondary, marginTop: 4 },
  congrats: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 20, padding: 20, marginTop: 8 },
  congratsTitle: { fontFamily: FontFamily.bold, fontSize: 18, color: '#fff' },
  congratsText: { fontFamily: FontFamily.regular, fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  updated: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 17, color: AppColors.textSecondary, marginTop: -6, marginBottom: 8 },
  source: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 8 },
  sourceText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textPrimary },
});
