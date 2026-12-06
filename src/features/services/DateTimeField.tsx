import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppColors, FontFamily } from '@/theme';

const p = (n: number) => String(n).padStart(2, '0');
export const dateTimeLabel = (d: Date) => `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;

type Props = { value: Date | null; onChange: (d: Date) => void };

/** Tarih + saat seçici: Android'de önce tarih sonra saat penceresi, iOS'ta kompakt seçici. */
export function DateTimeField({ value, onChange }: Props) {
  const { t } = useTranslation();
  const [fallback] = useState(() => new Date(Date.now() + 24 * 3600 * 1000));
  const base = value ?? fallback;

  const openAndroid = () => {
    DateTimePickerAndroid.open({
      value: base,
      mode: 'date',
      minimumDate: new Date(),
      onValueChange: (_e, date) => {
        DateTimePickerAndroid.open({
          value: date,
          mode: 'time',
          is24Hour: true,
          onValueChange: (_e2, time) => {
            const next = new Date(date);
            next.setHours(time.getHours(), time.getMinutes(), 0, 0);
            onChange(next);
          },
        });
      },
    });
  };

  if (Platform.OS === 'android') {
    return (
      <Pressable onPress={openAndroid} style={styles.field}>
        <Ionicons name="calendar-outline" size={20} color={AppColors.primary} />
        <Text style={[styles.text, !value && { color: AppColors.textHint }]}>{value ? dateTimeLabel(value) : t('services.pick_datetime')}</Text>
      </Pressable>
    );
  }
  return (
    <View style={styles.field}>
      <Ionicons name="calendar-outline" size={20} color={AppColors.primary} />
      <DateTimePicker value={base} mode="datetime" display="compact" minimumDate={new Date()} onValueChange={(_e, d) => onChange(d)} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: AppColors.border, borderRadius: 12, backgroundColor: AppColors.surface },
  text: { fontFamily: FontFamily.semiBold, fontSize: 15, color: AppColors.textPrimary },
});
