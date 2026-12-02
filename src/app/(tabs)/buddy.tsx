import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { BUDDIES } from '@/data/buddies';
import { BuddyCard } from '@/features/buddy/BuddyCard';
import { AppColors, FontFamily } from '@/theme';

const LANG_FILTERS = ['All', 'English', 'Arabic', 'Russian', 'French'];

export default function BuddyScreen() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<'browse' | 'connections'>('browse');
  const [query, setQuery] = useState('');
  const [lang, setLang] = useState('All');

  const q = query.toLowerCase();
  const buddies = BUDDIES.filter(
    (b) =>
      (!q || b.name.toLowerCase().includes(q) || b.university.toLowerCase().includes(q)) &&
      (lang === 'All' || b.languages.includes(lang)),
  );

  return (
    <View style={styles.container}>
      <AppHeader title={t('buddy.title')} />
      <View style={styles.tabs}>
        {(['browse', 'connections'] as const).map((id) => (
          <Pressable key={id} onPress={() => setTab(id)} style={[styles.tab, tab === id && styles.tabActive]}>
            <Text style={[styles.tabText, tab === id && { color: AppColors.buddyColor }]}>{t(`buddy.${id}`)}</Text>
          </Pressable>
        ))}
      </View>

      {tab === 'browse' ? (
        <>
          <View style={styles.filters}>
            <View style={styles.search}>
              <Ionicons name="search" size={20} color={AppColors.textHint} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={t('buddy.search_hint')}
                placeholderTextColor={AppColors.textHint}
                style={styles.searchInput}
              />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={{ flexGrow: 0 }}>
              {LANG_FILTERS.map((l) => (
                <Pressable key={l} onPress={() => setLang(l)} style={[styles.chip, lang === l && { backgroundColor: AppColors.buddyColor }]}>
                  <Text style={[styles.chipText, lang === l && { color: '#fff' }]}>{l === 'All' ? t('guides.all') : l}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
          <FlatList
            data={buddies}
            keyExtractor={(b) => b.id}
            contentContainerStyle={{ padding: 16, flexGrow: 1 }}
            renderItem={({ item }) => <BuddyCard buddy={item} />}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={{ fontSize: 48 }}>🔍</Text>
                <Text style={styles.emptyText}>{t('buddy.no_buddies')}</Text>
              </View>
            }
          />
        </>
      ) : (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="people-outline" size={40} color={AppColors.buddyColor} />
          </View>
          <Text style={styles.emptyTitle}>{t('buddy.no_connections')}</Text>
          <Text style={styles.emptySub}>{t('buddy.connect_prompt')}</Text>
          <Pressable onPress={() => setTab('browse')} style={styles.browseBtn}>
            <Ionicons name="search" size={20} color="#fff" />
            <Text style={styles.browseText}>{t('buddy.browse')}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppColors.background },
  tabs: { flexDirection: 'row', backgroundColor: AppColors.surface, borderBottomWidth: 1, borderBottomColor: AppColors.divider },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 14, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: AppColors.buddyColor },
  tabText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.textHint },
  filters: { backgroundColor: AppColors.surface, paddingTop: 12, paddingBottom: 12 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, backgroundColor: AppColors.surfaceVariant, borderRadius: 14, borderWidth: 1, borderColor: AppColors.border, paddingHorizontal: 14 },
  searchInput: { flex: 1, paddingVertical: 13, fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textPrimary },
  chips: { paddingHorizontal: 16, paddingTop: 10, gap: 8 },
  chip: { backgroundColor: AppColors.surfaceVariant, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  chipText: { fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textSecondary },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  emptyText: { fontFamily: FontFamily.semiBold, fontSize: 16, color: AppColors.textSecondary, textAlign: 'center', marginTop: 4 },
  emptyIcon: { width: 80, height: 80, borderRadius: 24, backgroundColor: AppColors.buddyColorLight, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  emptyTitle: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textPrimary },
  emptySub: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary, textAlign: 'center' },
  browseBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: AppColors.buddyColor, borderRadius: 14, paddingHorizontal: 24, paddingVertical: 14, marginTop: 12 },
  browseText: { fontFamily: FontFamily.semiBold, fontSize: 16, color: '#fff' },
});
