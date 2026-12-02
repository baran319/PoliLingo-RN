import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { AppColors, FontFamily } from '@/theme';

type Props = { title: string; back?: boolean; showHome?: boolean; right?: React.ReactNode };

/** Flutter AppBar karşılığı: beyaz, ortalanmış başlık. */
export function AppHeader({ title, back, showHome, right }: Props) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t } = useTranslation();
  return (
    <View style={[styles.bar, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <View style={styles.side}>
          {back ? (
            <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} hitSlop={8} style={styles.btn} accessibilityLabel={t('common.back')}>
              <Ionicons name="arrow-back" size={24} color={AppColors.textPrimary} />
            </Pressable>
          ) : null}
        </View>
        <Text numberOfLines={1} style={styles.title}>{title}</Text>
        <View style={[styles.side, { justifyContent: 'flex-end' }]}>
          {right}
          {showHome ? <HomeActionButton /> : null}
        </View>
      </View>
    </View>
  );
}

/** Flutter HomeActionButton karşılığı. */
export function HomeActionButton({ color = AppColors.textPrimary }: { color?: string }) {
  const router = useRouter();
  const { t } = useTranslation();
  return (
    <Pressable onPress={() => router.navigate('/home')} hitSlop={8} style={styles.btn} accessibilityLabel={t('nav.home')}>
      <Ionicons name="home-outline" size={24} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: AppColors.surface },
  row: { height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  side: { width: 96, flexDirection: 'row', alignItems: 'center' },
  btn: { padding: 8 },
  title: { flex: 1, textAlign: 'center', fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textPrimary },
});
