import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppColors, FontFamily } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export function SectionHeader({ icon, title }: { icon: IconName; title: string }) {
  return (
    <View style={styles.header}>
      <Ionicons name={icon} size={21} color={AppColors.primaryDark} />
      <Text style={styles.headerText}>{title}</Text>
    </View>
  );
}

type Props = { icon: IconName; title: string; description: string; onPress?: () => void; actionLabel?: string };

/** Flutter _ResourceCard karşılığı. */
export function ResourceCard({ icon, title, description, onPress, actionLabel }: Props) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
      <View style={styles.avatar}>
        <Ionicons name={icon} size={22} color={AppColors.primaryDark} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.desc}>{description}</Text>
      </View>
      {onPress ? (
        actionLabel ? (
          <Text style={styles.action}>{actionLabel}</Text>
        ) : (
          <Ionicons name="open-outline" size={18} color={AppColors.textSecondary} />
        )
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerText: { fontFamily: FontFamily.bold, fontSize: 17, color: AppColors.textPrimary, flexShrink: 1 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: AppColors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: AppColors.surfaceVariant, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary },
  desc: { fontFamily: FontFamily.regular, fontSize: 14, lineHeight: 20, color: AppColors.textSecondary, marginTop: 4 },
  action: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.primary },
});
