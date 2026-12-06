import { collection, doc, onSnapshot, orderBy, query, runTransaction, serverTimestamp, Timestamp, updateDoc, where, writeBatch } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { bookingKey } from '@/features/buddy/slots';
import { db } from '@/lib/firebase';
import { creditsOf, parseOrder, parseService } from './servicesApi';
import { DEFAULT_APPOINTMENT_MINUTES, type Order, type OrderStatus, type Service } from './types';

type Live<T> = { data: T | null; loading: boolean; error: string | null };

/** Admin: tüm siparişler, en yeni üstte (tek alan sıralaması, bileşik indeks gerekmez). */
export function useAllOrders(): Live<Order[]> {
  const [state, setState] = useState<Live<Order[]>>({ data: null, loading: true, error: null });
  useEffect(() => {
    return onSnapshot(
      query(collection(db, 'orders'), orderBy('createdAt', 'desc')),
      (snap) => setState({ data: snap.docs.map((d) => parseOrder(d.id, d.data())), loading: false, error: null }),
      (e) => setState({ data: null, loading: false, error: e.message }),
    );
  }, []);
  return state;
}

/** Kullanıcı: kendi siparişleri. Kurallar gereği where('uid','==',uid) şart; sıralama istemcide (indeks gerekmesin). */
export function useMyOrders(uid: string | undefined): Live<Order[]> {
  const [state, setState] = useState<Live<Order[]> & { uid?: string }>({ data: null, loading: true, error: null });
  useEffect(() => {
    if (!uid) return;
    return onSnapshot(
      query(collection(db, 'orders'), where('uid', '==', uid)),
      (snap) => {
        const list = snap.docs.map((d) => parseOrder(d.id, d.data()));
        list.sort((a, b) => (b.createdAt?.getTime() ?? Date.now()) - (a.createdAt?.getTime() ?? Date.now()));
        setState({ uid, data: list, loading: false, error: null });
      },
      (e) => setState({ uid, data: null, loading: false, error: e.message }),
    );
  }, [uid]);
  if (!uid || state.uid !== uid) return { data: null, loading: !!uid, error: null };
  return state;
}

/** Randevulu sipariş iptal/iade edilince `bookings` kaydı da silinir, saat yeniden açılır. */
export async function updateOrderStatus(order: Order, status: OrderStatus): Promise<void> {
  const orderRef = doc(db, 'orders', order.id);
  if (order.appointment && (status === 'cancelled' || status === 'refunded')) {
    const batch = writeBatch(db);
    batch.update(orderRef, { status, updatedAt: serverTimestamp() });
    batch.delete(doc(db, 'bookings', bookingKey(order.appointment.buddyId, order.appointment.startAt)));
    await batch.commit();
    return;
  }
  await updateDoc(orderRef, { status, updatedAt: serverTimestamp() });
}

export function updateService(serviceId: string, patch: { price?: number; durationMinutes?: number | null; active?: boolean }): Promise<void> {
  return updateDoc(doc(db, 'services', serviceId), patch);
}

export type PurchaseErrorCode = 'not_available' | 'price_changed' | 'slot_taken';
export class PurchaseError extends Error {
  constructor(public code: PurchaseErrorCode) {
    super(code);
  }
}

export type PurchaseInput = {
  user: { uid: string; displayName: string | null; email: string | null };
  /** Ekranda gösterilen hizmet; fiyat/aktiflik işlem sırasında sunucudaki kayıtla yeniden doğrulanır. */
  service: Service;
  appointment?: { buddyId: string; startAt: Date; mode: 'online' | 'in_person' } | null;
  note?: string;
};

/**
 * Satın alma: sipariş doğrudan 'paid' yazılır (kurallar kullanıcının pending→paid yapmasına izin vermez).
 * Hak içeren hizmetlerde (AI paketi, belge analizi) sipariş ve `users/{uid}.credits` artışı TEK transaction'da yazılır.
 * Gerçek ödeme yok; kart bilgisi alınmaz (docs/DEMO_PLANI.md §0.1).
 */
export async function purchaseService({ user, service, appointment, note }: PurchaseInput): Promise<string> {
  const serviceRef = doc(db, 'services', service.id);
  const userRef = doc(db, 'users', user.uid);
  const orderRef = doc(collection(db, 'orders'));

  await runTransaction(db, async (tx) => {
    const sSnap = await tx.get(serviceRef);
    if (!sSnap.exists() || sSnap.data().active === false) throw new PurchaseError('not_available');
    const fresh = parseService(sSnap.id, sSnap.data());
    if (fresh.price !== service.price) throw new PurchaseError('price_changed');

    const bookingRef = appointment ? doc(db, 'bookings', bookingKey(appointment.buddyId, appointment.startAt)) : null;
    if (bookingRef && (await tx.get(bookingRef)).exists()) throw new PurchaseError('slot_taken');

    const minutes = Number.isInteger(fresh.durationMinutes) && fresh.durationMinutes! > 0 ? fresh.durationMinutes! : DEFAULT_APPOINTMENT_MINUTES;
    const hasGrants = (fresh.grants.aiQuestions ?? 0) > 0 || (fresh.grants.documentAnalysis ?? 0) > 0;
    const cur = hasGrants ? creditsOf((await tx.get(userRef)).data()) : null;

    tx.set(orderRef, {
      uid: user.uid,
      userName: user.displayName ?? '',
      userEmail: user.email ?? '',
      serviceId: fresh.id,
      serviceName: fresh.name,
      unit: fresh.unit,
      price: fresh.price,
      currency: fresh.currency,
      grants: fresh.grants,
      status: 'paid',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      paidAt: serverTimestamp(),
      appointment: appointment
        ? {
            buddyId: appointment.buddyId,
            startAt: Timestamp.fromDate(appointment.startAt),
            // endAt = startAt + hizmet süresi (kural da aynısını doğrular)
            endAt: Timestamp.fromMillis(appointment.startAt.getTime() + minutes * 60000),
            mode: appointment.mode,
          }
        : null,
      note: (note ?? '').trim().slice(0, 300),
    });

    if (bookingRef && appointment) {
      tx.set(bookingRef, { buddyId: appointment.buddyId, startAt: Timestamp.fromDate(appointment.startAt), orderId: orderRef.id, createdAt: serverTimestamp() });
    }

    if (cur) {
      tx.set(
        userRef,
        {
          credits: {
            aiQuestions: cur.aiQuestions + (fresh.grants.aiQuestions ?? 0),
            documentAnalysis: cur.documentAnalysis + (fresh.grants.documentAnalysis ?? 0),
          },
        },
        { merge: true },
      );
    }
  });

  return orderRef.id;
}
