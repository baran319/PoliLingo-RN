import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BUDDIES } from '@/data/buddies';
import { dateTimeLabel } from '@/features/services/format';
import { reportMessage } from '@/features/services/supportApi';
import type { Order } from '@/features/services/types';
import { useAuthStore } from '@/store/authStore';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily } from '@/theme';
import { chatState, sendMessage, useMessages, type Message, type MessageFrom } from './messagesApi';

type Props = { order: Order; asAdmin?: boolean };

/** Randevuya bağlı sohbet. asAdmin: admin buddy adına yazar (metinler Türkçe sabit). */
export function ChatView({ order, asAdmin = false }: Props) {
  const { t: tUser, i18n } = useTranslation();
  const t = asAdmin ? i18n.getFixedT('tr') : tUser;
  const user = useAuthStore((s) => s.user);
  const { data, loading, error } = useMessages(order.id);
  const [now, setNow] = useState(() => Date.now());
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef<FlatList<Message>>(null);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const buddy = BUDDIES.find((b) => b.id === order.appointment?.buddyId);
  const buddyName = buddy?.name ?? 'Buddy';
  const me: MessageFrom = asAdmin ? 'buddy' : 'user';
  const state = chatState(order, now, asAdmin);

  const send = async () => {
    const msg = text.trim();
    if (!user || busy || !msg) return;
    setBusy(true);
    try {
      await sendMessage(order.id, user.uid, me, msg);
      setText('');
    } catch {
      showToast(t('chat.send_failed'));
    } finally {
      setBusy(false);
    }
  };

  const report = (m: Message) => {
    if (!user) return;
    Alert.alert(t('chat.report_title'), t('chat.report_body'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('chat.report'),
        style: 'destructive',
        onPress: () => {
          reportMessage(user, order.id, m.id, m.text)
            .then(() => showToast(t('chat.report_done')))
            .catch(() => showToast(t('chat.send_failed')));
        },
      },
    ]);
  };

  if (loading) return <ActivityIndicator color={AppColors.primary} style={{ marginTop: 40 }} />;
  if (error) return <Text style={styles.notice}>{t('chat.load_error', { error })}</Text>;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      {state === 'open' && !asAdmin && order.appointment ? (
        <Text style={styles.openUntil}>{t('chat.open_until', { date: dateTimeLabel(order.appointment.endAt) })}</Text>
      ) : null}
      <FlatList
        ref={listRef}
        data={data ?? []}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: 16, gap: 10, flexGrow: 1 }}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        ListEmptyComponent={<Text style={styles.notice}>{t('chat.empty')}</Text>}
        renderItem={({ item: m }) => {
          const mine = m.from === me;
          return (
            <View style={[styles.row, mine && { justifyContent: 'flex-end' }]}>
              <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
                {!mine ? <Text style={styles.sender}>{m.from === 'buddy' ? buddyName : order.userName || t('chat.user')}</Text> : null}
                <Text style={[styles.text, mine && { color: '#fff' }]}>{m.text}</Text>
                <View style={styles.meta}>
                  {m.reported ? <Text style={[styles.metaText, mine && { color: 'rgba(255,255,255,0.8)' }]}>{t('chat.reported')}</Text> : null}
                  <Text style={[styles.metaText, mine && { color: 'rgba(255,255,255,0.7)' }]}>{m.createdAt ? dateTimeLabel(m.createdAt) : '…'}</Text>
                </View>
                {!asAdmin && m.from === 'buddy' && !m.reported ? (
                  <Pressable onPress={() => report(m)} hitSlop={6} style={styles.reportBtn}>
                    <Ionicons name="flag-outline" size={13} color={AppColors.textHint} />
                    <Text style={styles.reportText}>{t('chat.report')}</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          );
        }}
      />

      {state === 'open' ? (
        <View style={styles.inputBar}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={asAdmin ? t('chat.reply_as', { buddy: buddyName }) : t('chat.placeholder')}
            placeholderTextColor={AppColors.textHint}
            maxLength={1000}
            multiline
            style={styles.input}
          />
          <Pressable onPress={send} disabled={busy || !text.trim()} style={[styles.send, (busy || !text.trim()) && { opacity: 0.5 }]}>
            <Ionicons name="send" size={20} color="#fff" />
          </Pressable>
        </View>
      ) : (
        <View style={styles.closed}>
          <Ionicons name="lock-closed-outline" size={18} color={AppColors.textSecondary} />
          <Text style={styles.closedText}>{t(state === 'expired' ? 'chat.expired' : 'chat.closed')}</Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  notice: { padding: 24, textAlign: 'center', fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary },
  openUntil: { textAlign: 'center', paddingVertical: 8, fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary, backgroundColor: AppColors.surfaceVariant },
  row: { flexDirection: 'row' },
  bubble: { maxWidth: '80%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16, gap: 4 },
  mine: { backgroundColor: AppColors.primary, borderBottomRightRadius: 4 },
  theirs: { backgroundColor: AppColors.surface, borderWidth: 1, borderColor: AppColors.border, borderBottomLeftRadius: 4 },
  sender: { fontFamily: FontFamily.bold, fontSize: 11, color: AppColors.buddyColor },
  text: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: AppColors.textPrimary },
  meta: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  metaText: { fontFamily: FontFamily.regular, fontSize: 10, color: AppColors.textHint },
  reportBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  reportText: { fontFamily: FontFamily.medium, fontSize: 11, color: AppColors.textHint },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, padding: 12, backgroundColor: AppColors.surface, borderTopWidth: 1, borderTopColor: AppColors.border },
  input: { flex: 1, maxHeight: 120, minHeight: 44, borderRadius: 22, backgroundColor: AppColors.surfaceVariant, paddingHorizontal: 16, paddingVertical: 12, fontFamily: FontFamily.regular, fontSize: 15, color: AppColors.textPrimary },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: AppColors.primary, alignItems: 'center', justifyContent: 'center' },
  closed: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 16, backgroundColor: AppColors.surfaceVariant, borderTopWidth: 1, borderTopColor: AppColors.border },
  closedText: { flex: 1, fontFamily: FontFamily.medium, fontSize: 13, color: AppColors.textSecondary },
});
