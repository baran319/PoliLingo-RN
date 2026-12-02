import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Buddy } from '@/data/buddies';
import { AppColors, FontFamily } from '@/theme';

export function BuddyCard({ buddy }: { buddy: Buddy }) {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <Pressable onPress={() => router.push({ pathname: '/buddy/[id]', params: { id: buddy.id } })} style={styles.card}>
      <View style={styles.top}>
        <View style={[styles.avatar, { backgroundColor: buddy.avatarColor }]}>
          <Text style={styles.initials}>{buddy.initials}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{buddy.name}</Text>
            {buddy.isVerified ? (
              <View style={styles.badge}>
                <Ionicons name="checkmark-circle" size={12} color={AppColors.buddyColor} />
                <Text style={styles.badgeText}>{t('buddy.verified')}</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.university}>{buddy.university}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color="#FFC107" />
            <Text style={styles.rating}>{buddy.rating}</Text>
            <Text style={styles.helped}>{t('buddy.helped_count', { count: buddy.helped })}</Text>
          </View>
        </View>
        <Text style={{ fontSize: 24 }}>{buddy.countryFlag}</Text>
      </View>

      <View style={styles.langs}>
        {buddy.languages.map((l) => (
          <View key={l} style={styles.lang}>
            <Text style={styles.langText}>{l}</Text>
          </View>
        ))}
      </View>

      {/* Flutter'da bu iki buton henüz bir işlem yapmıyor (onPressed boş); aynı bırakıldı */}
      <View style={styles.actions}>
        <Pressable style={[styles.btn, styles.outline]}>
          <Ionicons name="chatbubble-outline" size={16} color={AppColors.buddyColor} />
          <Text style={[styles.btnText, { color: AppColors.buddyColor }]}>{t('buddy.message')}</Text>
        </Pressable>
        <Pressable style={[styles.btn, { backgroundColor: AppColors.buddyColor }]}>
          <Ionicons name="person-add-outline" size={16} color="#fff" />
          <Text style={[styles.btnText, { color: '#fff' }]}>{t('buddy.connect')}</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: AppColors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AppColors.border,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: FontFamily.bold, fontSize: 18, color: '#fff' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  name: { fontFamily: FontFamily.bold, fontSize: 16, color: AppColors.textPrimary },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: AppColors.buddyColorLight, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { fontFamily: FontFamily.bold, fontSize: 10, color: AppColors.buddyColor },
  university: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary, marginTop: 3 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 4 },
  rating: { fontFamily: FontFamily.bold, fontSize: 12, color: AppColors.textPrimary, marginRight: 5 },
  helped: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textHint },
  langs: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  lang: { backgroundColor: AppColors.surfaceVariant, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  langText: { fontFamily: FontFamily.semiBold, fontSize: 11, color: AppColors.textSecondary },
  actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  btn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 14, paddingVertical: 10 },
  outline: { borderWidth: 1.5, borderColor: AppColors.buddyColor },
  btnText: { fontFamily: FontFamily.semiBold, fontSize: 14 },
});
