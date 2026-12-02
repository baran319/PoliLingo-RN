import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { AppColors, Typography } from '@/theme';

// Aşama 4'te gerçek ekranlarla değiştirilecek geçici yer tutucu.
export function ComingSoon({ title, emoji, back }: { title: string; emoji: string; back?: boolean }) {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Text style={{ fontSize: 56 }}>{emoji}</Text>
      <Text style={Typography.headlineLarge}>{title}</Text>
      <Text style={Typography.bodyMedium}>Coming soon · Aşama 4</Text>
      {back ? <Button title="←" variant="outline" onPress={() => router.back()} style={styles.btn} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24, backgroundColor: AppColors.background },
  btn: { marginTop: 24, minWidth: 120 },
});
