import { addDoc, collection, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/lib/firebase';
import { parseOrder } from './servicesApi';
import type { Order, OrderStatus, Service } from './types';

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

export function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  return updateDoc(doc(db, 'orders', orderId), { status, updatedAt: serverTimestamp() });
}

export function updateService(serviceId: string, patch: { price?: number; durationMinutes?: number | null; active?: boolean }): Promise<void> {
  return updateDoc(doc(db, 'services', serviceId), patch);
}

/**
 * GEÇİCİ (Aşama B'de kaldırılacak): yönetici panelinde test için örnek 'paid' sipariş oluşturur.
 * Kurallara uygun: kendi uid'i, status 'paid', fiyat services kaydıyla aynı.
 */
export async function createSampleOrder(user: { uid: string; displayName: string | null; email: string | null }, service: Service): Promise<void> {
  await addDoc(collection(db, 'orders'), {
    uid: user.uid,
    userName: user.displayName ?? '',
    userEmail: user.email ?? '',
    serviceId: service.id,
    serviceName: service.name,
    unit: service.unit,
    price: service.price,
    currency: service.currency,
    grants: service.grants,
    status: 'paid',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    paidAt: serverTimestamp(),
    appointment: null,
    note: '',
  });
}
