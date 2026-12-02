import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { AppColors, FontFamily, Typography } from '@/theme';

export const SPOT_CATEGORIES = ['food', 'cafe', 'housing', 'shop', 'other'] as const;

export type SpotSuggestion = { name: string; category: string; address: string; rating: number; visitedAt: Date };

export function dateLabel(d: Date): string {
  return `${String(d.getFullYear()).padStart(4, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

type Props = { visible: boolean; onSubmit: (s: SpotSuggestion) => void; onClose: () => void };

/** Flutter _SpotSuggestionSheet karşılığı. Açılırken içerik sıfırlanır (Modal kapanınca unmount). */
export function SpotSuggestionSheet({ visible, onSubmit, onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      {visible ? <SheetBody onSubmit={onSubmit} /> : null}
    </Modal>
  );
}

function SheetBody({ onSubmit }: { onSubmit: (s: SpotSuggestion) => void }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState<string>('food');
  const [rating, setRating] = useState(0);
  const [visitedAt, setVisitedAt] = useState(() => new Date());
  const [submitted, setSubmitted] = useState(false);

  const nameMissing = submitted && !name.trim();
  const addressMissing = submitted && !address.trim();

  const submit = () => {
    setSubmitted(true);
    if (!name.trim() || !address.trim() || rating === 0) return;
    onSubmit({ name: name.trim(), category, address: address.trim(), rating, visitedAt });
  };

  const pickDate = () => {
    DateTimePickerAndroid.open({
      value: visitedAt,
      mode: 'date',
      maximumDate: new Date(),
      minimumDate: new Date(2000, 0, 1),
      onValueChange: (_e, date) => setVisitedAt(date),
    });
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheetWrap}>
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text style={Typography.titleLarge}>{t('student_spots.suggest_title')}</Text>

          <Text style={styles.label}>{t('student_spots.place_name')}</Text>
          <TextInput value={name} onChangeText={setName} maxLength={80} style={[styles.input, nameMissing && styles.inputError]} />
          {nameMissing ? <Text style={styles.error}>{t('student_spots.required')}</Text> : null}

          <Text style={styles.label}>{t('student_spots.category')}</Text>
          <View style={styles.chips}>
            {SPOT_CATEGORIES.map((c) => {
              const on = c === category;
              return (
                <Pressable key={c} onPress={() => setCategory(c)} style={[styles.chip, on && styles.chipOn]}>
                  <Text style={[styles.chipText, on && { color: AppColors.primaryDark }]}>{t(`student_spots.categories.${c}`)}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>{t('student_spots.address')}</Text>
          <TextInput value={address} onChangeText={setAddress} maxLength={160} style={[styles.input, addressMissing && styles.inputError]} />
          {addressMissing ? <Text style={styles.error}>{t('student_spots.required')}</Text> : null}

          <Text style={[styles.label, { color: AppColors.textPrimary, fontFamily: FontFamily.semiBold }]}>{t('student_spots.your_rating')}</Text>
          <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map((s) => (
              <Pressable key={s} onPress={() => setRating(s)} hitSlop={4} style={{ padding: 4 }}>
                <Ionicons name={s <= rating ? 'star' : 'star-outline'} size={30} color="#F9A825" />
              </Pressable>
            ))}
          </View>
          {rating === 0 ? <Text style={[styles.hint, submitted && { color: AppColors.error }]}>{t('student_spots.rating_required')}</Text> : null}

          <View style={styles.dateRow}>
            {Platform.OS === 'android' ? (
              <Pressable onPress={pickDate} style={styles.dateBtn}>
                <Ionicons name="calendar-outline" size={20} color={AppColors.primary} />
                <Text style={styles.dateText}>{t('student_spots.visit_date', { date: dateLabel(visitedAt) })}</Text>
              </Pressable>
            ) : (
              <>
                <Text style={styles.dateText}>{t('student_spots.visit_date', { date: '' })}</Text>
                <DateTimePicker
                  value={visitedAt}
                  mode="date"
                  display="compact"
                  maximumDate={new Date()}
                  minimumDate={new Date(2000, 0, 1)}
                  onValueChange={(_e, date) => setVisitedAt(date)}
                />
              </>
            )}
          </View>

          <Button title={t('student_spots.submit')} onPress={submit} style={{ marginTop: 14 }} />
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheetWrap: { position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '90%' },
  sheet: { backgroundColor: AppColors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  label: { fontFamily: FontFamily.medium, fontSize: 13, color: AppColors.textSecondary, marginTop: 14, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: AppColors.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontFamily: FontFamily.regular, fontSize: 16, color: AppColors.textPrimary },
  inputError: { borderColor: AppColors.error },
  error: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.error, marginTop: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: AppColors.border, backgroundColor: AppColors.surface },
  chipOn: { borderColor: AppColors.primaryLight, backgroundColor: 'rgba(30,136,229,0.16)' },
  chipText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.textPrimary },
  stars: { flexDirection: 'row' },
  hint: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textSecondary, marginLeft: 4 },
  dateRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 8 },
  dateBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 },
  dateText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.primary },
});
