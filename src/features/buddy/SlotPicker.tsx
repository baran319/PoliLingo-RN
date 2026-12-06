import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BUDDIES } from '@/data/buddies';
import { AppColors, FontFamily } from '@/theme';
import { buildDays, bookingKey, useBuddyBookings } from './slots';

const p2 = (n: number) => String(n).padStart(2, '0');

function dayLabel(d: Date, lang: string): string {
  try {
    return d.toLocaleDateString(lang, { weekday: 'short', day: 'numeric', month: 'short' });
  } catch {
    return `${p2(d.getDate())}.${p2(d.getMonth() + 1)}`;
  }
}

type Props = { buddyId: string | null; value: Date | null; onChange: (d: Date | null) => void };

/** 7 günlük, saat başı randevu seçici. Dolu saatler (bookings) devre dışı görünür. */
export function SlotPicker({ buddyId, value, onChange }: Props) {
  const { t, i18n } = useTranslation();
  const [now] = useState(() => Date.now());
  const [dayIdx, setDayIdx] = useState(0);
  const booked = useBuddyBookings(buddyId);
  const buddy = BUDDIES.find((b) => b.id === buddyId);

  if (!buddy) return <Text style={styles.hint}>{t('buddy.pick_buddy_first')}</Text>;

  const days = buildDays(buddy.availableHours, now);
  const day = days[Math.min(dayIdx, days.length - 1)];

  return (
    <View style={{ gap: 10 }}>
      <View style={styles.days}>
        {days.map((d, i) => {
          const on = i === dayIdx;
          return (
            <Pressable key={d.date.toISOString()} onPress={() => setDayIdx(i)} style={[styles.day, on && styles.dayOn]}>
              <Text style={[styles.dayText, on && { color: '#fff' }]}>{dayLabel(d.date, i18n.language)}</Text>
            </Pressable>
          );
        })}
      </View>
      {day.slots.length === 0 ? (
        <Text style={styles.hint}>{t('buddy.no_slots')}</Text>
      ) : (
        <View style={styles.slots}>
          {day.slots.map((s) => {
            const taken = booked.has(bookingKey(buddy.id, s));
            const on = !!value && value.getTime() === s.getTime();
            return (
              <Pressable
                key={s.toISOString()}
                disabled={taken}
                onPress={() => onChange(on ? null : s)}
                style={[styles.slot, on && styles.slotOn, taken && styles.slotTaken]}
              >
                <Text style={[styles.slotText, on && { color: '#fff' }, taken && styles.slotTextTaken]}>{`${p2(s.getHours())}:00`}</Text>
                {taken ? <Text style={styles.takenLabel}>{t('buddy.booked')}</Text> : null}
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

export type BookingMode = 'online' | 'in_person';

/** Çevrim içi / yüz yüze seçimi (yalnızca gönüllü buddy hizmetinde seçilebilir). */
export function ModeChips({ value, onChange }: { value: BookingMode; onChange: (m: BookingMode) => void }) {
  const { t } = useTranslation();
  return (
    <View style={styles.modes}>
      {(['online', 'in_person'] as const).map((m) => {
        const on = m === value;
        return (
          <Pressable key={m} onPress={() => onChange(m)} style={[styles.mode, on && styles.modeOn]}>
            <Ionicons name={m === 'online' ? 'videocam-outline' : 'walk-outline'} size={16} color={on ? '#fff' : AppColors.textSecondary} />
            <Text style={[styles.modeText, on && { color: '#fff' }]}>{t(m === 'online' ? 'services.mode_online' : 'services.mode_in_person')}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  hint: { fontFamily: FontFamily.regular, fontSize: 13, color: AppColors.textSecondary },
  days: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  day: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, backgroundColor: AppColors.surface, borderWidth: 1, borderColor: AppColors.border },
  dayOn: { backgroundColor: AppColors.buddyColor, borderColor: AppColors.buddyColor },
  dayText: { fontFamily: FontFamily.semiBold, fontSize: 12, color: AppColors.textPrimary },
  slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: { minWidth: 76, alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, backgroundColor: AppColors.surface, borderWidth: 1, borderColor: AppColors.border },
  slotOn: { backgroundColor: AppColors.primary, borderColor: AppColors.primary },
  slotTaken: { backgroundColor: AppColors.surfaceVariant, opacity: 0.6 },
  slotText: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textPrimary },
  slotTextTaken: { textDecorationLine: 'line-through', color: AppColors.textHint },
  takenLabel: { fontFamily: FontFamily.regular, fontSize: 10, color: AppColors.textHint },
  modes: { flexDirection: 'row', gap: 8 },
  mode: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 12, backgroundColor: AppColors.surface, borderWidth: 1, borderColor: AppColors.border },
  modeOn: { backgroundColor: AppColors.buddyColor, borderColor: AppColors.buddyColor },
  modeText: { fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textSecondary },
});
