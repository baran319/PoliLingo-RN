import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ONBOARDING_DONE_KEY } from '@/lib/storageKeys';
import { AppColors, FontFamily } from '@/theme';

type Page = { emoji: string; colors: [string, string]; n: 1 | 2 | 3; features: string[] };

const PAGES: Page[] = [
  { emoji: '🌍', colors: ['#1565C0', '#1E88E5'], n: 1, features: ['feature_ai', 'feature_guides', 'feature_sos'] },
  { emoji: '🤝', colors: ['#00838F', '#00ACC1'], n: 2, features: ['feature_buddy', 'feature_chat', 'feature_culture'] },
  { emoji: '📋', colors: ['#2E7D32', '#43A047'], n: 3, features: ['feature_checklists', 'feature_links', 'feature_progress'] },
];

export default function OnboardingScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList<Page>>(null);
  const [scrollX] = useState(() => new Animated.Value(0));
  const [page, setPage] = useState(0);
  const last = page === PAGES.length - 1;

  const finish = async () => {
    await AsyncStorage.setItem(ONBOARDING_DONE_KEY, '1');
    router.replace('/login');
  };
  const goTo = (i: number) => listRef.current?.scrollToIndex({ index: i, animated: true });

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Animated.FlatList
        ref={listRef as never}
        data={PAGES}
        keyExtractor={(p) => String(p.n)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        renderItem={({ item }) => (
          <LinearGradient colors={item.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width }}>
            <View style={[styles.page, { paddingTop: insets.top + 80 }]}>
              <View style={styles.emojiBox}>
                <Text style={{ fontSize: 72 }}>{item.emoji}</Text>
              </View>
              <Text style={styles.title}>{t(`onboarding.page${item.n}_title`)}</Text>
              <Text style={styles.desc}>{t(`onboarding.page${item.n}_desc`)}</Text>
              {item.features.map((f) => (
                <View key={f} style={styles.feature}>
                  <View style={styles.check}>
                    <Ionicons name="checkmark" size={16} color="#fff" />
                  </View>
                  <Text style={styles.featureText}>{t(`onboarding.${f}`)}</Text>
                </View>
              ))}
            </View>
          </LinearGradient>
        )}
      />

      <Pressable onPress={finish} style={[styles.skip, { top: insets.top + 12 }]}>
        <Text style={styles.skipText}>{t('onboarding.skip')}</Text>
      </Pressable>

      <View style={[styles.bottom, { bottom: Math.max(insets.bottom, 16) + 32 }]}>
        <View style={styles.dots}>
          {PAGES.map((_, i) => {
            const input = [(i - 1) * width, i * width, (i + 1) * width];
            return (
              <Animated.View
                key={i}
                style={[
                  styles.dot,
                  {
                    width: scrollX.interpolate({ inputRange: input, outputRange: [8, 24, 8], extrapolate: 'clamp' }),
                    opacity: scrollX.interpolate({ inputRange: input, outputRange: [0.35, 1, 0.35], extrapolate: 'clamp' }),
                  },
                ]}
              />
            );
          })}
        </View>
        <View style={styles.controls}>
          {page > 0 ? (
            <Pressable onPress={() => goTo(page - 1)} style={styles.back}>
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </Pressable>
          ) : (
            <View style={{ width: 52 }} />
          )}
          <Pressable onPress={last ? finish : () => goTo(page + 1)} style={styles.next}>
            <Text style={styles.nextText}>{last ? t('onboarding.get_started') : t('onboarding.next')}</Text>
            <Ionicons name="arrow-forward" size={20} color={AppColors.primary} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppColors.primary },
  page: { flex: 1, paddingHorizontal: 32 },
  emojiBox: {
    alignSelf: 'center',
    width: 140,
    height: 140,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 48,
  },
  title: { fontFamily: FontFamily.extraBold, fontSize: 36, lineHeight: 43, color: '#fff', letterSpacing: -1 },
  desc: { fontFamily: FontFamily.regular, fontSize: 16, lineHeight: 26, color: 'rgba(255,255,255,0.85)', marginTop: 16, marginBottom: 32 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  check: { width: 28, height: 28, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  featureText: { fontFamily: FontFamily.medium, fontSize: 15, color: '#fff' },
  skip: { position: 'absolute', right: 24, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  skipText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: '#fff' },
  bottom: { position: 'absolute', left: 24, right: 24 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: 28 },
  dot: { height: 8, borderRadius: 4, backgroundColor: '#fff' },
  controls: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: { width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  next: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 32,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  nextText: { fontFamily: FontFamily.bold, fontSize: 16, color: AppColors.primary },
});
