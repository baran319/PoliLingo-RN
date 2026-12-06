import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BUDDIES } from '@/data/buddies';
import { openChat } from '@/features/messages/openChat';
import { dateTimeLabel } from '@/features/services/format';
import { useMyOrders } from '@/features/services/ordersApi';
import { StatusBadge } from '@/features/services/OrderCard';
import { localized } from '@/features/services/servicesApi';
import { useAuthStore } from '@/store/authStore';
import { AppColors, FontFamily } from '@/theme';

/** Bağlantılarım: randevulu siparişler (iptal/iade edilenler hariç), en yakın randevu üstte. */
export function ConnectionsList({ onBrowse }: { onBrowse: () => void }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { data, loading } = useMyOrders(user?.uid);

  if (loading) return <ActivityIndicator color={AppColors.buddyColor} style={{ marginTop: 40 }} />;
  const list = (data ?? [])
    .filter((o) => o.appointment && o.status !== 'cancelled' && o.status !== 'refunded')
    .sort((a, b) => a.appointment!.startAt.getTime() - b.appointment!.startAt.getTime());

  if (list.length === 0) {
    return (
      <View style={styles.empty}>
        <View style={styles.emptyIcon}>
          <Ionicons name="people-outline" size={40} color={AppColors.buddyColor} />
        </View>
        <Text style={styles.emptyTitle}>{t('buddy.no_connections')}</Text>
        <Text style={styles.emptySub}>{t('buddy.connect_prompt')}</Text>
        <Pressable onPress={onBrowse} style={styles.browseBtn}>
          <Ionicons name="search" size={20} color="#fff" />
          <Text style={styles.browseText}>{t('buddy.browse')}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      {list.map((o) => {
        const buddy = BUDDIES.find((b) => b.id === o.appointment!.buddyId);
        return (
          <Pressable key={o.id} onPress={() => router.push({ pathname: '/purchases/[id]', params: { id: o.id } })} style={styles.card}>
            <View style={[styles.avatar, { backgroundColor: buddy?.avatarColor ?? AppColors.buddyColor }]}>
              <Text style={styles.initials}>{buddy?.initials ?? '?'}</Text>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.name}>{buddy?.name ?? '—'}</Text>
              <Text style={styles.sub}>{localized(o.serviceName, i18n.language)}</Text>
              <Text style={styles.sub}>
                {dateTimeLabel(o.appointment!.startAt)} · {t(o.appointment!.mode === 'online' ? 'services.mode_online' : 'services.mode_in_person')}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 8 }}>
              <StatusBadge status={o.status} />
              <Pressable onPress={() => openChat(router, o, t)} hitSlop={8} accessibilityLabel={t('chat.send_message')} style={styles.msgBtn}>
                <Ionicons name="chatbubble-ellipses-outline" size={20} color={AppColors.buddyColor} />
              </Pressable>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border },
  msgBtn: { width: 36, height: 36, borderRadius: 12, backgroundColor: AppColors.buddyColorLight, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: FontFamily.bold, fontSize: 16, color: '#fff' },
  name: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary },
  sub: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  emptyIcon: { width: 80, height: 80, borderRadius: 24, backgroundColor: AppColors.buddyColorLight, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  emptyTitle: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textPrimary },
  emptySub: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary, textAlign: 'center' },
  browseBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: AppColors.buddyColor, borderRadius: 14, paddingHorizontal: 24, paddingVertical: 14, marginTop: 12 },
  browseText: { fontFamily: FontFamily.semiBold, fontSize: 16, color: '#fff' },
});
