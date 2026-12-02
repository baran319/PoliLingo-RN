import { Redirect } from 'expo-router';
import { signOut } from 'firebase/auth';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { auth } from '@/lib/firebase';
import { useAuthStore } from '@/store/authStore';
import { AppColors, Typography } from '@/theme';

// GEÇİCİ ekran: gerçek Home 3. aşamada (alt sekmeli yapı) yapılacak.
export default function TempHomeScreen() {
  const { t } = useTranslation();
  const { user, ready } = useAuthStore();

  if (ready && !user) return <Redirect href="/login" />;

  return (
    <View style={styles.container}>
      <Text style={Typography.headlineLarge}>{user?.displayName || user?.email || '…'}</Text>
      {user?.displayName && user.email ? <Text style={Typography.bodyMedium}>{user.email}</Text> : null}
      <Button title={t('common.logout')} onPress={() => signOut(auth)} style={styles.btn} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24, backgroundColor: AppColors.background },
  btn: { marginTop: 24, alignSelf: 'stretch' },
});
