import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { contentKey, type Guide } from '@/data/guides';
import { AppColors, FontFamily } from '@/theme';

type Props = { guide: Guide; completed: number; isSaved: boolean; onSave?: () => void };

export function GuideCard({ guide, completed, isSaved, onSave }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const key = contentKey(guide.id);
  const total = guide.steps.length;
  const done = completed === total;
  const value = total === 0 ? 0 : completed / total;

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/guide/[id]', params: { id: guide.id } })}
      style={[styles.card, done && { borderColor: AppColors.guidesColor + '66' }]}>
      <View style={styles.top}>
        <View style={[styles.emoji, { backgroundColor: guide.bgColor }]}>
          <Text style={{ fontSize: 26 }}>{guide.emoji}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{t(`guide_content.${key}.title`)}</Text>
          <Text numberOfLines={1} style={styles.desc}>{t(`guide_content.${key}.description`)}</Text>
          <View style={styles.durationRow}>
            <Ionicons name="time-outline" size={12} color={AppColors.textHint} />
            <Text style={styles.duration}>{t(`guide_content.${key}.duration`, { defaultValue: guide.duration })}</Text>
          </View>
        </View>
        <Pressable
          onPress={onSave}
          disabled={!onSave}
          hitSlop={8}
          style={{ padding: 8 }}
          accessibilityLabel={isSaved ? t('guides.remove_saved') : t('guides.save_guide')}>
          <Ionicons
            name={isSaved ? 'bookmark' : 'bookmark-outline'}
            size={24}
            color={isSaved ? AppColors.guidesColor : AppColors.textHint}
          />
        </Pressable>
      </View>
      <View style={styles.progressRow}>
        <View style={[styles.track, { backgroundColor: guide.color + '1F' }]}>
          <View style={{ height: 6, width: `${Math.round(value * 100)}%`, backgroundColor: guide.color }} />
        </View>
        <Text style={[styles.count, done && { color: AppColors.guidesColor }]}>
          {done ? `${t('guides.done')} ✓` : `${completed}/${total}`}
        </Text>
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
  top: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  emoji: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary },
  desc: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary, marginTop: 3 },
  durationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 5 },
  duration: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textHint },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  track: { flex: 1, height: 6, borderRadius: 4, overflow: 'hidden' },
  count: { fontFamily: FontFamily.bold, fontSize: 12, color: AppColors.textSecondary },
});
