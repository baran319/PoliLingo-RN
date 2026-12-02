import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { EVENTS, GROUPS, POSTS, type Group, type Post } from '@/data/community';
import { AppColors, FontFamily } from '@/theme';

const TABS = ['feed', 'events', 'groups'] as const;
type Tab = (typeof TABS)[number];

export default function CommunityScreen() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>('feed');
  const [composeOpen, setComposeOpen] = useState(false);

  return (
    <View style={styles.screen}>
      <AppHeader
        title={t('community.title')}
        back
        right={
          <Pressable onPress={() => setComposeOpen(true)} hitSlop={8} style={{ padding: 8 }}>
            <Ionicons name="create-outline" size={24} color={AppColors.textPrimary} />
          </Pressable>
        }
      />
      <View style={styles.tabs}>
        {TABS.map((k) => {
          const on = k === tab;
          return (
            <Pressable key={k} onPress={() => setTab(k)} style={[styles.tab, on && styles.tabOn]}>
              <Text style={[styles.tabText, on && { color: AppColors.communityColor }]}>{t(`community.${k}`)}</Text>
            </Pressable>
          );
        })}
      </View>
      {tab === 'feed' ? <FeedTab /> : tab === 'events' ? <EventsTab /> : <GroupsTab />}
      <ComposeSheet visible={composeOpen} onClose={() => setComposeOpen(false)} />
    </View>
  );
}

function FeedTab() {
  const [posts, setPosts] = useState<Post[]>(POSTS);
  const toggleLike = (i: number) =>
    setPosts((ps) => ps.map((p, idx) => (idx === i ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : p)));

  return (
    <FlatList
      data={posts}
      keyExtractor={(p) => p.author}
      contentContainerStyle={styles.list}
      ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      renderItem={({ item: p, index }) => {
        const heart = p.liked ? '#F44336' : AppColors.textHint;
        return (
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={[styles.avatar, { backgroundColor: p.color }]}>
                <Text style={styles.avatarText}>{p.initials}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.author}>{p.author}</Text>
                <Text style={styles.time}>{p.time}</Text>
              </View>
              <View style={[styles.tag, { backgroundColor: p.tagColor + '1A' }]}>
                <Text style={[styles.tagText, { color: p.tagColor }]}>{p.tag}</Text>
              </View>
            </View>
            <Text style={styles.content}>{p.content}</Text>
            <View style={[styles.row, { marginTop: 14, gap: 20 }]}>
              <Pressable onPress={() => toggleLike(index)} style={styles.action}>
                <Ionicons name={p.liked ? 'heart' : 'heart-outline'} size={20} color={heart} />
                <Text style={[styles.actionText, { color: heart }]}>{p.likes}</Text>
              </Pressable>
              <View style={styles.action}>
                <Ionicons name="chatbubble-outline" size={20} color={AppColors.textHint} />
                <Text style={styles.actionText}>{p.comments}</Text>
              </View>
              <View style={{ flex: 1 }} />
              <Ionicons name="share-social-outline" size={20} color={AppColors.textHint} />
            </View>
          </View>
        );
      }}
    />
  );
}

function EventsTab() {
  const { t } = useTranslation();
  return (
    <ScrollView contentContainerStyle={[styles.list, { gap: 14 }]}>
      {EVENTS.map((e) => (
        <View key={e.title} style={[styles.card, { padding: 0 }]}>
          <View style={[styles.eventHead, { backgroundColor: e.color + '14' }]}>
            <Text style={{ fontSize: 32 }}>{e.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.eventTitle}>{e.title}</Text>
              <Text style={[styles.eventDate, { color: e.color }]}>{e.date}</Text>
            </View>
          </View>
          <View style={styles.eventBody}>
            <Ionicons name="location-outline" size={14} color={AppColors.textHint} />
            <Text style={styles.eventLoc}>{e.location}</Text>
            <View style={[styles.attend, { backgroundColor: e.color + '1A' }]}>
              <Ionicons name="people-outline" size={14} color={e.color} />
              <Text style={[styles.attendText, { color: e.color }]}>{t('community.attendees', { count: e.attendees })}</Text>
            </View>
            <Pressable style={[styles.joinBtn, { backgroundColor: e.color }]}>
              <Text style={styles.joinText}>{t('community.join')}</Text>
            </Pressable>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

function GroupsTab() {
  const { t } = useTranslation();
  const [groups, setGroups] = useState<Group[]>(GROUPS);
  const toggle = (i: number) => setGroups((gs) => gs.map((g, idx) => (idx === i ? { ...g, joined: !g.joined } : g)));

  return (
    <ScrollView contentContainerStyle={[styles.list, { gap: 12 }]}>
      {groups.map((g, i) => (
        <View key={g.name} style={[styles.group, { borderColor: g.joined ? g.color + '66' : AppColors.border }]}>
          <View style={[styles.groupIcon, { backgroundColor: g.color + '1A' }]}>
            <Text style={{ fontSize: 26 }}>{g.emoji}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.groupName}>{g.name}</Text>
            <Text numberOfLines={1} style={styles.groupDesc}>{g.desc}</Text>
            <Text style={styles.members}>{t('community.members', { count: g.members })}</Text>
          </View>
          <Pressable
            onPress={() => toggle(i)}
            style={[styles.groupBtn, g.joined ? { backgroundColor: g.color + '1A', borderWidth: 1, borderColor: g.color } : { backgroundColor: g.color }]}>
            <Text style={[styles.groupBtnText, { color: g.joined ? g.color : '#fff' }]}>{g.joined ? t('community.joined') : t('community.join')}</Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

/** Flutter'da gönderi ekleme penceresi işlevsizdi (Post yalnızca kapatır); aynı. */
function ComposeSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheetWrap}>
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}>
          <Text style={styles.sheetTitle}>{t('community.share_title')}</Text>
          <TextInput multiline numberOfLines={4} autoFocus placeholder={t('community.compose_hint')} placeholderTextColor={AppColors.textHint} style={styles.compose} textAlignVertical="top" />
          <View style={[styles.row, { marginTop: 16, justifyContent: 'space-between' }]}>
            <Pressable style={styles.photoBtn}>
              <Ionicons name="image-outline" size={18} color={AppColors.communityColor} />
              <Text style={styles.photoText}>{t('community.photo')}</Text>
            </Pressable>
            <Pressable onPress={onClose} style={styles.postBtn}>
              <Text style={styles.postText}>{t('community.post')}</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  tabs: { flexDirection: 'row', backgroundColor: AppColors.surface, borderBottomWidth: 1, borderBottomColor: AppColors.border },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 14, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabOn: { borderBottomColor: AppColors.communityColor },
  tabText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.textHint },
  list: { padding: 16, paddingBottom: 32 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  card: { backgroundColor: AppColors.surface, borderRadius: 20, borderWidth: 1, borderColor: AppColors.border, padding: 16, gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: FontFamily.bold, fontSize: 14, color: '#fff' },
  author: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textPrimary },
  time: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textHint },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  tagText: { fontFamily: FontFamily.bold, fontSize: 11 },
  content: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 22, color: AppColors.textPrimary },
  action: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  actionText: { fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textHint },
  eventHead: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  eventTitle: { fontFamily: FontFamily.bold, fontSize: 16, color: AppColors.textPrimary },
  eventDate: { fontFamily: FontFamily.semiBold, fontSize: 13, marginTop: 4 },
  eventBody: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 16, flexWrap: 'wrap' },
  eventLoc: { flex: 1, minWidth: 120, fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textSecondary },
  attend: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  attendText: { fontFamily: FontFamily.bold, fontSize: 12 },
  joinBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  joinText: { fontFamily: FontFamily.semiBold, fontSize: 13, color: '#fff' },
  group: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, borderWidth: 1, backgroundColor: AppColors.surface },
  groupIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  groupName: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary },
  groupDesc: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textSecondary, marginTop: 2 },
  members: { fontFamily: FontFamily.semiBold, fontSize: 11, color: AppColors.textHint, marginTop: 4 },
  groupBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  groupBtnText: { fontFamily: FontFamily.bold, fontSize: 12 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheetWrap: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  sheet: { backgroundColor: AppColors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  sheetTitle: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textPrimary, marginBottom: 16 },
  compose: { height: 110, borderWidth: 1, borderColor: AppColors.border, borderRadius: 12, padding: 14, fontFamily: FontFamily.regular, fontSize: 15, color: AppColors.textPrimary },
  photoBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: AppColors.communityColor },
  photoText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.communityColor },
  postBtn: { paddingHorizontal: 22, paddingVertical: 11, borderRadius: 12, backgroundColor: AppColors.communityColor },
  postText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: '#fff' },
});
