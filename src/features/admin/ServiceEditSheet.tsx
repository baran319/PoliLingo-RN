import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { errorBorder, FormError } from '@/components/FormError';
import { updateService } from '@/features/services/ordersApi';
import type { Service } from '@/features/services/types';
import { showToast } from '@/store/toastStore';
import { AppColors, FontFamily } from '@/theme';

type Props = { service: Service | null; onClose: () => void };

export function ServiceEditSheet({ service, onClose }: Props) {
  return (
    <Modal visible={!!service} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      {service ? <Body key={service.id} service={service} onClose={onClose} /> : null}
    </Modal>
  );
}

function Body({ service, onClose }: { service: Service; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const [price, setPrice] = useState(String(service.price));
  const [duration, setDuration] = useState(service.durationMinutes ? String(service.durationMinutes) : '');
  const [saving, setSaving] = useState(false);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [durationError, setDurationError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const save = async () => {
    const p = Number(price.trim().replace(',', '.'));
    const badPrice = !price.trim() || !Number.isFinite(p) || p < 0;
    let d: number | null = null;
    let badDuration = false;
    if (duration.trim()) {
      d = Number(duration.trim());
      badDuration = !Number.isInteger(d) || d <= 0;
    }
    setPriceError(badPrice ? 'Fiyat 0 veya daha büyük bir sayı olmalı.' : null);
    setDurationError(badDuration ? 'Süre pozitif bir tam sayı (dakika) olmalı ya da boş bırakılmalı.' : null);
    setSaveError(null);
    if (badPrice || badDuration) return;
    setSaving(true);
    try {
      await updateService(service.id, { price: p, durationMinutes: d });
      showToast('Hizmet güncellendi.');
      onClose();
    } catch (e) {
      // Pencere açıkken toast arkada kalır; sunucu hatası pencerenin içinde gösterilir
      setSaveError(`Kaydedilemedi: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.wrap}>
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <Text style={styles.title}>{service.name.tr || service.name.en}</Text>
        <Text style={styles.label}>Fiyat (₺)</Text>
        <TextInput
          value={price}
          onChangeText={(v) => {
            setPrice(v);
            setPriceError(null);
          }}
          keyboardType="decimal-pad"
          style={[styles.input, !!priceError && errorBorder]}
        />
        <FormError text={priceError} />
        <Text style={styles.label}>Süre (dakika, boş olabilir)</Text>
        <TextInput
          value={duration}
          onChangeText={(v) => {
            setDuration(v);
            setDurationError(null);
          }}
          keyboardType="number-pad"
          style={[styles.input, !!durationError && errorBorder]}
        />
        <FormError text={durationError} />
        <FormError text={saveError} />
        <Button title="Kaydet" onPress={save} loading={saving} style={{ marginTop: 18 }} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  sheet: { backgroundColor: AppColors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  title: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textPrimary },
  label: { fontFamily: FontFamily.medium, fontSize: 13, color: AppColors.textSecondary, marginTop: 16, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: AppColors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontFamily: FontFamily.regular, fontSize: 16, color: AppColors.textPrimary },
});
