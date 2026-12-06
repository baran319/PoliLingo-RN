import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { updateService } from '@/features/services/ordersApi';
import { seedServices, useServices } from '@/features/services/servicesApi';
import type { Service } from '@/features/services/types';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily } from '@/theme';
import { CATEGORY_LABEL, money, UNIT_LABEL } from './labels';
import { ServiceEditSheet } from './ServiceEditSheet';

export function ServicesTab() {
  const { data, loading, error } = useServices(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [seeding, setSeeding] = useState(false);

  const toggle = async (s: Service, active: boolean) => {
    try {
      await updateService(s.id, { active });
    } catch (e) {
      showToast(`Güncellenemedi: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  const seed = async () => {
    setSeeding(true);
    try {
      const n = await seedServices();
      showToast(n > 0 ? `${n} hizmet eklendi.` : 'Katalog zaten yüklü.');
    } catch (e) {
      showToast(`Yüklenemedi: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setSeeding(false);
    }
  };

  if (loading) return <ActivityIndicator color={AppColors.primary} style={{ marginTop: 40 }} />;
  if (error) return <Text style={styles.error}>Hizmetler yüklenemedi: {error}</Text>;

  return (
    <ScrollView contentContainerStyle={styles.list}>
      {data && data.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Henüz hizmet yok. Örnek kataloğu (9 hizmet) yükleyebilirsin.</Text>
          <Button title="Örnek kataloğu yükle" onPress={seed} loading={seeding} style={{ marginTop: 14 }} />
        </View>
      ) : null}
      {data?.map((s) => (
        <Pressable key={s.id} onPress={() => setEditing(s)} style={[styles.card, !s.active && { opacity: 0.55 }]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{s.name.tr || s.name.en}</Text>
            <Text style={styles.meta}>
              {CATEGORY_LABEL[s.category]} · {s.unit === 'free' ? 'ücretsiz' : `${money(s.price)} / ${UNIT_LABEL[s.unit]}`}
              {s.durationMinutes ? ` · ${s.durationMinutes} dk` : ''}
            </Text>
          </View>
          <Switch value={s.active} onValueChange={(v) => toggle(s, v)} trackColor={{ true: AppColors.primaryLight }} />
        </Pressable>
      ))}
      <ServiceEditSheet service={editing} onClose={() => setEditing(null)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 10, paddingBottom: 40 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border },
  name: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textPrimary },
  meta: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary, marginTop: 4 },
  empty: { padding: 20, backgroundColor: AppColors.surface, borderRadius: 16, borderWidth: 1, borderColor: AppColors.border },
  emptyText: { fontFamily: FontFamily.regular, fontSize: 14, color: AppColors.textSecondary, textAlign: 'center' },
  error: { padding: 20, fontFamily: FontFamily.regular, color: AppColors.error },
});
