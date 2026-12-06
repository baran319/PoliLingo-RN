import { Redirect } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { FeedbackTab } from '@/features/admin/FeedbackTab';
import { MessagesTab } from '@/features/admin/MessagesTab';
import { OrdersTab } from '@/features/admin/OrdersTab';
import { ServicesTab } from '@/features/admin/ServicesTab';
import { SummaryTab } from '@/features/admin/SummaryTab';
import { SupportTab } from '@/features/admin/SupportTab';
import { useIsAdmin } from '@/features/services/useIsAdmin';
import { useAuthStore } from '@/store/authStore';
import { AppColors, FontFamily } from '@/theme';

const TABS = [
  { key: 'services', label: 'Hizmetler' },
  { key: 'orders', label: 'Siparişler' },
  { key: 'support', label: 'Destek' },
  { key: 'messages', label: 'Mesajlar' },
  { key: 'feedback', label: 'Geri bildirim' },
  { key: 'summary', label: 'Özet' },
] as const;
type Tab = (typeof TABS)[number]['key'];

/** Yönetici paneli: yalnızca users/{uid}.role === 'admin'. Metinler bilerek yalnızca Türkçe. */
export default function AdminScreen() {
  const { user, ready } = useAuthStore();
  const { isAdmin, loading } = useIsAdmin();
  const [tab, setTab] = useState<Tab>('services');

  if (ready && !user) return <Redirect href="/login" />;
  if (!ready || loading) {
    return (
      <View style={[styles.screen, { justifyContent: 'center' }]}>
        <ActivityIndicator color={AppColors.primary} />
      </View>
    );
  }
  if (!isAdmin) return <Redirect href="/home" />;

  return (
    <View style={styles.screen}>
      <AppHeader title="Yönetici paneli" back showHome />
      <View style={styles.tabs}>
        {TABS.map((t) => {
          const on = t.key === tab;
          return (
            <Pressable key={t.key} onPress={() => setTab(t.key)} style={[styles.tab, on && styles.tabOn]}>
              <Text style={[styles.tabText, on && { color: AppColors.primary }]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flex: 1 }}>{tab === 'services' ? <ServicesTab /> : tab === 'orders' ? <OrdersTab /> : tab === 'support' ? <SupportTab /> : tab === 'messages' ? <MessagesTab /> : tab === 'feedback' ? <FeedbackTab /> : <SummaryTab />}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: AppColors.background },
  tabs: { flexDirection: 'row', backgroundColor: AppColors.surface, borderBottomWidth: 1, borderBottomColor: AppColors.border },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 14, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabOn: { borderBottomColor: AppColors.primary },
  tabText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.textHint },
});
