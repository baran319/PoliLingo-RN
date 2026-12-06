import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppColors, FontFamily } from '@/theme';
import { money } from './format';
import { localized } from './servicesApi';
import type { Service, ServiceCategory } from './types';

export const CATEGORY_STYLE: Record<ServiceCategory, { color: string; bg: string; icon: (c: string, size: number) => React.ReactNode }> = {
  ai: { color: AppColors.aiColor, bg: AppColors.aiColorLight, icon: (c, s) => <MaterialCommunityIcons name="robot" size={s} color={c} /> },
  guide: { color: AppColors.guidesColor, bg: AppColors.guidesColorLight, icon: (c, s) => <Ionicons name="book" size={s} color={c} /> },
  buddy: { color: AppColors.buddyColor, bg: AppColors.buddyColorLight, icon: (c, s) => <Ionicons name="people" size={s} color={c} /> },
  city: { color: AppColors.primary, bg: AppColors.surfaceVariant, icon: (c, s) => <Ionicons name="business" size={s} color={c} /> },
};

/** "₺99 · per document" ya da "Free". */
export function priceLabel(s: Service, t: (k: string) => string): string {
  return s.unit === 'free' || s.price === 0 ? t('services.free') : `${money(s.price)} · ${t(`services.units.${s.unit}`)}`;
}

export function ServiceCard({ service, onPress }: { service: Service; onPress: () => void }) {
  const { t, i18n } = useTranslation();
  const st = CATEGORY_STYLE[service.category];
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
      <View style={[styles.icon, { backgroundColor: st.bg }]}>{st.icon(st.color, 24)}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{localized(service.name, i18n.language)}</Text>
        <Text numberOfLines={2} style={styles.desc}>{localized(service.description, i18n.language)}</Text>
        <Text style={[styles.price, { color: st.color }]}>{priceLabel(service, t)}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={AppColors.textHint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, backgroundColor: AppColors.surface, borderRadius: 18, borderWidth: 1, borderColor: AppColors.border },
  icon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary },
  desc: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 17, color: AppColors.textSecondary, marginTop: 3 },
  price: { fontFamily: FontFamily.bold, fontSize: 13, marginTop: 6 },
});
