import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppColors, FontFamily } from '@/theme';

type TabDef = {
  name: string;
  labelKey: string;
  color: string;
  icon: (active: boolean, color: string) => React.ReactNode;
};

// Flutter MainShell ile aynı sıra, renkler ve etiketler
const TABS: TabDef[] = [
  { name: 'home', labelKey: 'nav.home', color: AppColors.primary,
    icon: (a, c) => <Ionicons name={a ? 'home' : 'home-outline'} size={24} color={c} /> },
  { name: 'ai', labelKey: 'nav.ai', color: AppColors.aiColor,
    icon: (a, c) => <MaterialCommunityIcons name={a ? 'robot' : 'robot-outline'} size={24} color={c} /> },
  { name: 'buddy', labelKey: 'nav.buddy', color: AppColors.buddyColor,
    icon: (a, c) => <Ionicons name={a ? 'people' : 'people-outline'} size={24} color={c} /> },
  { name: 'guides', labelKey: 'nav.guides', color: AppColors.guidesColor,
    icon: (a, c) => <Ionicons name={a ? 'book' : 'book-outline'} size={24} color={c} /> },
  { name: 'sos', labelKey: 'nav.sos', color: AppColors.sosColor,
    icon: (a, c) => <Ionicons name={a ? 'medkit' : 'medkit-outline'} size={24} color={c} /> },
];

export function TabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const { t } = useTranslation();
  const activeName = state.routes[state.index]?.name;

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {TABS.map((tab) => {
        const route = state.routes.find((r) => r.name === tab.name);
        if (!route) return null;
        const active = activeName === tab.name;
        const color = active ? tab.color : AppColors.textHint;
        return (
          <Pressable key={tab.name} onPress={() => navigateToTab(route.key)} style={styles.itemWrap}>
            <View style={[styles.item, active && { backgroundColor: tab.color + '1A' }]}>
              {tab.icon(active, color)}
              <Text style={[styles.label, { color, fontFamily: active ? FontFamily.bold : FontFamily.medium }]}>
                {t(tab.labelKey)}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: AppColors.surface,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    paddingTop: 8,
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
  },
  itemWrap: { flex: 1, alignItems: 'center' },
  item: { alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 14, gap: 4 },
  label: { fontSize: 10 },
});
