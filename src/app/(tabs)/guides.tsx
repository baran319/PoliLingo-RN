import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { contentKey, GUIDES, type Guide } from '@/data/guides';
import { GuideCard } from '@/features/guides/GuideCard';
import { guideProgress, savedGuideIds } from '@/features/guides/guideProgress';
import { setGuideSaved } from '@/features/guides/saveGuide';
import { useUserDoc } from '@/features/home/useUserDoc';
import { useAuthStore } from '@/store/authStore';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily } from '@/theme';

const CATEGORIES = [
  { id: 'all', label: 'guides.all', emoji: '📚' },
  { id: 'residence', label: 'guides.residence', emoji: '🏠' },
  { id: 'banking', label: 'guides.banking', emoji: '🏦' },
  { id: 'health', label: 'guides.health', emoji: '🏥' },
  { id: 'transport', label: 'guides.transport', emoji: '🚇' },
  { id: 'education', label: 'guides.education', emoji: '🎓' },
];

export default function GuidesScreen() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const { data: profile, loading, error } = useUserDoc(user?.uid);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [alphabetical, setAlphabetical] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const saved = savedGuideIds(profile);
  const title = (g: Guide) => t(`guide_content.${contentKey(g.id)}.title`);
  const prog = (g: Guide) => guideProgress(profile, g).count;

  const inProgress = GUIDES.filter((g) => prog(g) > 0 && prog(g) < g.steps.length).length;
  const completedCount = GUIDES.filter((g) => prog(g) === g.steps.length).length;

  const q = query.trim().toLowerCase();
  const guides = GUIDES.filter((g) => {
    if (category !== 'all' && g.category !== category) return false;
    if (savedOnly && !saved.has(g.id)) return false;
    if (q) {
      const key = contentKey(g.id);
      // Flutter ile aynı: yerelleştirilmiş başlık/açıklama + kategori + İngilizce adım ve belge metinleri
      const hay = `${title(g)} ${t(`guide_content.${key}.description`)} ${g.category} ${g.steps.map((s) => s.title).join(' ')} ${g.documents.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }).sort((a, b) => {
    if (!alphabetical) {
      const aStarted = prog(a) > 0 && prog(a) < a.steps.length;
      const bStarted = prog(b) > 0 && prog(b) < b.steps.length;
      if (aStarted !== bStarted) return aStarted ? -1 : 1;
    }
    return title(a).localeCompare(title(b));
  });

  const toggleSaved = async (g: Guide) => {
    if (!user) return;
    try {
      await setGuideSaved(user.uid, g.id, !saved.has(g.id));
    } catch (e) {
      showToast(t('guides.save_error', { error: e instanceof Error ? e.message : String(e) }));
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader title={t('guides.title')} />
      {error ? (
        <View style={styles.errorBox}>
          <Text style={{ color: AppColors.error }}>{t('guides.load_error', { error })}</Text>
        </View>
      ) : null}

      <View style={styles.stats}>
        <Stat label={t('guides.total_guides')} value={GUIDES.length} color={AppColors.primary} />
        <Stat label={t('guides.in_progress')} value={inProgress} color={AppColors.warning} />
        <Stat label={t('guides.completed')} value={completedCount} color={AppColors.guidesColor} />
      </View>

      <View style={styles.searchWrap}>
        <View style={styles.search}>
          <Ionicons name="search" size={20} color={AppColors.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('guides.search_hint')}
            placeholderTextColor={AppColors.textHint}
            style={styles.searchInput}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel={t('common.clear')}>
              <Ionicons name="close" size={20} color={AppColors.textSecondary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={styles.chipsWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {CATEGORIES.map((c) => {
            const active = category === c.id;
            return (
              <Pressable key={c.id} onPress={() => setCategory(c.id)} style={[styles.chip, active && { backgroundColor: AppColors.guidesColor }]}>
                <Text style={{ fontSize: 14 }}>{c.emoji}</Text>
                <Text style={[styles.chipText, active && { color: '#fff' }]}>{t(c.label)}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.toolbar}>
        <Pressable onPress={() => setSavedOnly((v) => !v)} style={[styles.savedChip, savedOnly && { backgroundColor: AppColors.guidesColor }]}>
          <Ionicons name={savedOnly ? 'bookmark' : 'bookmark-outline'} size={18} color={savedOnly ? '#fff' : AppColors.guidesColor} />
          <Text style={[styles.savedText, savedOnly && { color: '#fff' }]}>{t('guides.saved')}</Text>
        </Pressable>
        <Pressable onPress={() => setSortOpen(true)} style={styles.sort} accessibilityLabel={t('guides.sort_guides')}>
          <Ionicons name="swap-vertical" size={22} color={AppColors.textSecondary} />
          <Text style={styles.sortText}>{alphabetical ? t('guides.sort_alphabetical') : t('guides.continue_first')}</Text>
        </Pressable>
      </View>

      {loading ? <ActivityIndicator color={AppColors.guidesColor} style={{ height: 2 }} /> : <View style={{ height: 2 }} />}

      <FlatList
        data={guides}
        keyExtractor={(g) => g.id}
        contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        renderItem={({ item }) => (
          <GuideCard guide={item} completed={prog(item)} isSaved={saved.has(item.id)} onSave={user ? () => toggleSaved(item) : undefined} />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="book-outline" size={44} color={AppColors.textHint} />
            <Text style={styles.emptyText}>{savedOnly ? t('guides.no_saved') : t('guides.no_results')}</Text>
          </View>
        }
      />

      <Modal transparent visible={sortOpen} animationType="fade" onRequestClose={() => setSortOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setSortOpen(false)}>
          <View style={styles.menu}>
            {[
              { value: false, label: t('guides.sort_in_progress') },
              { value: true, label: t('guides.sort_alphabetical') },
            ].map((o) => (
              <Pressable
                key={String(o.value)}
                onPress={() => {
                  setAlphabetical(o.value);
                  setSortOpen(false);
                }}
                style={styles.menuItem}>
                <Text style={[styles.menuText, alphabetical === o.value && { color: AppColors.guidesColor, fontFamily: FontFamily.bold }]}>{o.label}</Text>
                {alphabetical === o.value ? <Ionicons name="checkmark" size={18} color={AppColors.guidesColor} /> : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={[styles.stat, { backgroundColor: color + '14' }]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppColors.background },
  errorBox: { backgroundColor: AppColors.errorLight, padding: 12 },
  stats: { flexDirection: 'row', gap: 12, backgroundColor: AppColors.surface, paddingHorizontal: 20, paddingBottom: 12 },
  stat: { flex: 1, borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  statValue: { fontFamily: FontFamily.extraBold, fontSize: 22 },
  statLabel: { fontFamily: FontFamily.medium, fontSize: 10, color: AppColors.textHint },
  searchWrap: { backgroundColor: AppColors.surface, paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: AppColors.surfaceVariant, borderRadius: 14, borderWidth: 1, borderColor: AppColors.border, paddingHorizontal: 14 },
  searchInput: { flex: 1, paddingVertical: 11, fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textPrimary },
  chipsWrap: { backgroundColor: AppColors.surface, borderTopWidth: 1, borderTopColor: AppColors.divider },
  chips: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: AppColors.surfaceVariant, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  chipText: { fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textSecondary },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 10 },
  savedChip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: AppColors.border, backgroundColor: AppColors.surface, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 7 },
  savedText: { fontFamily: FontFamily.medium, fontSize: 14, color: AppColors.textPrimary },
  sort: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sortText: { fontFamily: FontFamily.semiBold, fontSize: 12, color: AppColors.textSecondary },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  emptyText: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary, textAlign: 'center' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.25)', justifyContent: 'center', padding: 32 },
  menu: { backgroundColor: AppColors.surface, borderRadius: 14, paddingVertical: 6 },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 14 },
  menuText: { fontFamily: FontFamily.regular, fontSize: 15, color: AppColors.textPrimary },
});
