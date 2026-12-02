import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { I18nextProvider } from 'react-i18next';

import { ToastHost } from '@/components/ToastHost';
import i18n, { loadSavedLanguage } from '@/i18n';
import { startAuthListener } from '@/store/authStore';
import { AppColors } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold });
  const [langReady, setLangReady] = useState(false);

  useEffect(() => {
    startAuthListener();
    loadSavedLanguage().finally(() => setLangReady(true));
  }, []);

  const ready = fontsLoaded && langReady;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <I18nextProvider i18n={i18n}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: AppColors.background } }}
      />
      <ToastHost />
    </I18nextProvider>
  );
}
