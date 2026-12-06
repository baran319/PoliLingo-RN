import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/lib/firebase';

const HOUR = 3600000;

/** `bookings` belge kimliği: aynı buddy + aynı saat = aynı kimlik, böylece çakışma transaction'da yakalanır. */
export const bookingKey = (buddyId: string, startAt: Date) => `${buddyId}_${Math.floor(startAt.getTime() / HOUR)}`;

export type SlotDay = { date: Date; slots: Date[] };

/** Bugünden başlayarak 7 gün; her gün buddy'nin müsait saatleri, yalnızca şu andan en az 1 saat sonrası. */
export function buildDays(availableHours: number[], now: number): SlotDay[] {
  const days: SlotDay[] = [];
  const base = new Date(now);
  base.setHours(0, 0, 0, 0);
  for (let i = 0; i < 7; i++) {
    const date = new Date(base);
    date.setDate(base.getDate() + i);
    const slots = availableHours
      .map((h) => {
        const d = new Date(date);
        d.setHours(h, 0, 0, 0);
        return d;
      })
      .filter((d) => d.getTime() > now + HOUR);
    days.push({ date, slots });
  }
  return days;
}

/** Bir buddy'nin dolu saatleri (canlı). Değer: bookingKey kümesi. */
export function useBuddyBookings(buddyId: string | null): Set<string> {
  const [state, setState] = useState<{ buddyId: string; keys: Set<string> } | null>(null);
  useEffect(() => {
    if (!buddyId) return;
    return onSnapshot(
      query(collection(db, 'bookings'), where('buddyId', '==', buddyId)),
      (snap) => setState({ buddyId, keys: new Set(snap.docs.map((d) => d.id)) }),
      () => setState({ buddyId, keys: new Set() }),
    );
  }, [buddyId]);
  return state && state.buddyId === buddyId ? state.keys : new Set();
}
