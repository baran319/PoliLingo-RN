import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components/TabBar';
import { useAuthStore } from '@/store/authStore';
import { AppColors } from '@/theme';

export default function TabsLayout() {
  const { user, ready } = useAuthStore();
  if (ready && !user) return <Redirect href="/login" />;

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: AppColors.background } }}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="ai" />
      <Tabs.Screen name="buddy" />
      <Tabs.Screen name="guides" />
      <Tabs.Screen name="sos" />
    </Tabs>
  );
}
