import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { ONBOARDING_DONE_KEY } from '@/lib/storageKeys';
import { useAuthStore } from '@/store/authStore';
import { FontFamily } from '@/theme';

// Splash. İlk açılış: dil → onboarding → login. Sonraki açılışlar: oturum varsa home, yoksa login.
export default function SplashScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const authReady = useAuthStore((s) => s.ready);
  const user = useAuthStore((s) => s.user);
  const [minTimePassed, setMinTimePassed] = useState(false);

  const [logo] = useState(() => new Animated.Value(0));
  const [text] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.sequence([
      Animated.timing(logo, { toValue: 1, duration: 900, easing: Easing.out(Easing.back(2)), useNativeDriver: true }),
      Animated.timing(text, { toValue: 1, duration: 600, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();
    const timer = setTimeout(() => setMinTimePassed(true), 3000);
    return () => clearTimeout(timer);
  }, [logo, text]);

  useEffect(() => {
    if (!minTimePassed || !authReady) return;
    let cancelled = false;
    (async () => {
      const done = await AsyncStorage.getItem(ONBOARDING_DONE_KEY);
      if (cancelled) return;
      if (user) router.replace('/home');
      else if (done) router.replace('/login');
      else router.replace('/language');
    })();
    return () => {
      cancelled = true;
    };
  }, [minTimePassed, authReady, user, router]);

  return (
    <LinearGradient
      colors={['#0D47A1', '#1565C0', '#1E88E5']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.center}>
        <Animated.View
          style={[
            styles.logo,
            {
              opacity: logo.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1, 1] }),
              transform: [{ scale: logo.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
            },
          ]}>
          <Text style={styles.logoText}>PL</Text>
        </Animated.View>
        <Animated.View
          style={{
            alignItems: 'center',
            opacity: text,
            transform: [{ translateY: text.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
          }}>
          <Text style={styles.name}>PoliLingo</Text>
          <Text style={styles.tagline}>{t('onboarding.tagline')}</Text>
        </Animated.View>
      </View>
      <ActivityIndicator color="rgba(255,255,255,0.6)" style={styles.spinner} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28 },
  logo: {
    width: 110,
    height: 110,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { fontFamily: FontFamily.extraBold, fontSize: 44, color: '#fff', letterSpacing: -2 },
  name: { fontFamily: FontFamily.extraBold, fontSize: 38, color: '#fff', letterSpacing: -1.5 },
  tagline: { fontFamily: FontFamily.regular, fontSize: 16, color: 'rgba(255,255,255,0.8)', letterSpacing: 0.3, marginTop: 8 },
  spinner: { marginBottom: 48 },
});
