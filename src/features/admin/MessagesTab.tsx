import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BUDDIES } from '@/data/buddies';
import { ChatView } from '@/features/messages/ChatView';
import { useAllMessages, type Message } from '@/features/messages/messagesApi';
import { useAllOrders } from '@/features/services/ordersApi';
import { orderNo } from '@/features/services/OrderCard';
import { AppColors, FontFamily } from '@/theme';
import { dateTime } from './labels';

type Convo = { orderId: string; last: Message; count: number; reported: boolean };

/** Admin 'Mesajlar': buddy'ler örnek veri olduğu için admin buddy adına cevap verir. */
export function MessagesTab() {
  const { data: msgs, loading, error } = useAllMessages();
  const { data: orders } = useAllOrders();
  const [openId, setOpenId] = useState<string | null>(null);

  if (loading) return <ActivityIndicator color={AppColors.primary} style={{ marginTop: 40 }} />;
  if (error) return <Text style={styles.error}>Mesajlar yüklenemedi: {error}</Text>;

  const open = openId ? orders?.find((o) => o.id === openId) : null;
  if (open) {
    return (
      <View style={{ flex: 1 }}>
        <Pressable onPress={() => setOpenId(null)} style={styles.back}>
          <Ionicons name="chevron-back" size={18} color={AppColors.primary} />
          <Text style={styles.backText}>Konuşmalar · {open.userName || open.userEmail} · #{orderNo(open)}</Text>
        </Pressable>
        <ChatView order={open} asAdmin />
      </View>
    );
  }

  const byOrder = new Map<string, Convo>();
  for (const m of msgs ?? []) {
    const c = byOrder.get(m.orderId);
    const t = m.createdAt?.getTime() ?? Number.MAX_SAFE_INTEGER;
    if (!c) byOrder.set(m.orderId, { orderId: m.orderId, last: m, count: 1, reported: m.reported });
    else {
      c.count += 1;
      c.reported = c.reported || m.reported;
      if (t >= (c.last.createdAt?.getTime() ?? Number.MAX_SAFE_INTEGER)) c.last = m;
    }
  }
  // Yanıt bekleyenler (son mesaj kullanıcıdan) üstte, sonra en yeni
  const list = [...byOrder.values()].sort((a, b) => {
    const wa = a.last.from === 'user' ? 1 : 0;
    const wb = b.last.from === 'user' ? 1 : 0;
    if (wa !== wb) return wb - wa;
    return (b.last.createdAt?.getTime() ?? Number.MAX_SAFE_INTEGER) - (a.last.createdAt?.getTime() ?? Number.MAX_SAFE_INTEGER);
  });

  return (
    <ScrollView contentContainerStyle={styles.list}>
      {list.length === 0 ? <Text style={styles.empty}>Henüz mesaj yok.</Text> : null}
      {list.map((c) => {
        const order = orders?.find((o) => o.id === c.orderId);
        const buddy = BUDDIES.find((b) => b.id === order?.appointment?.buddyId);
        const waiting = c.last.from === 'user';
        return (
          <Pressable key={c.orderId} onPress={() => order && setOpenId(c.orderId)} style={[styles.card, waiting && styles.waiting]}>
            <View style={styles.top}>
              <Text style={styles.name}>{order?.userName || order?.userEmail || 'Kullanıcı'} → {buddy?.name ?? 'Buddy'}</Text>
              {waiting ? <Text style={styles.badge}>Yanıt bekliyor</Text> : null}
            </View>
            <Text numberOfLines={2} style={styles.preview}>{c.last.from === 'user' ? '' : 'Siz: '}{c.last.text}</Text>
            <Text style={styles.meta}>
              Sipariş #{order ? orderNo(order) : c.orderId.slice(0, 6).toUpperCase()} · {c.count} mesaj · {dateTime(c.last.createdAt)}
              {c.reported ? ' · ⚠ Bildirilen mesaj var' : ''}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 10, paddingBottom: 40 },
  card: { padding: 14, backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border, gap: 6 },
  waiting: { borderColor: AppColors.warning },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { flex: 1, fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textPrimary },
  badge: { fontFamily: FontFamily.bold, fontSize: 11, color: AppColors.warning },
  preview: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textPrimary },
  meta: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary },
  empty: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary, textAlign: 'center', paddingVertical: 30 },
  error: { padding: 20, fontFamily: FontFamily.regular, color: AppColors.error },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 12, backgroundColor: AppColors.surface, borderBottomWidth: 1, borderBottomColor: AppColors.border },
  backText: { fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.primary },
});
