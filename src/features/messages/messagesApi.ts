import { addDoc, collection, collectionGroup, onSnapshot, orderBy, query, serverTimestamp, Timestamp } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/lib/firebase';
import type { Order } from '@/features/services/types';

export type MessageFrom = 'user' | 'buddy';
/** Firestore `orders/{orderId}/messages/{id}` */
export type Message = { id: string; orderId: string; uid: string; from: MessageFrom; text: string; createdAt: Date | null; reported: boolean };

type Live<T> = { data: T | null; loading: boolean; error: string | null };

function parse(id: string, orderId: string, d: Record<string, unknown>): Message {
  return {
    id,
    orderId,
    uid: typeof d.uid === 'string' ? d.uid : '',
    from: d.from === 'buddy' ? 'buddy' : 'user',
    text: typeof d.text === 'string' ? d.text : '',
    createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toDate() : null,
    reported: d.reported === true,
  };
}

/** Bir siparişin mesajları (canlı, eskiden yeniye). Kurallar: yalnızca sipariş sahibi ve admin okur. */
export function useMessages(orderId: string): Live<Message[]> {
  const [state, setState] = useState<Live<Message[]> & { orderId?: string }>({ data: null, loading: true, error: null });
  useEffect(() => {
    return onSnapshot(
      query(collection(db, 'orders', orderId, 'messages'), orderBy('createdAt')),
      (snap) => setState({ orderId, data: snap.docs.map((d) => parse(d.id, orderId, d.data())), loading: false, error: null }),
      (e) => setState({ orderId, data: null, loading: false, error: e.message }),
    );
  }, [orderId]);
  if (state.orderId !== orderId) return { data: null, loading: true, error: null };
  return state;
}

/** Admin: tüm siparişlerin mesajları (collection group; sıralama istemcide, indeks gerekmez). */
export function useAllMessages(): Live<Message[]> {
  const [state, setState] = useState<Live<Message[]>>({ data: null, loading: true, error: null });
  useEffect(() => {
    return onSnapshot(
      query(collectionGroup(db, 'messages')),
      (snap) =>
        setState({
          data: snap.docs.map((d) => parse(d.id, d.ref.parent.parent?.id ?? '', d.data())),
          loading: false,
          error: null,
        }),
      (e) => setState({ data: null, loading: false, error: e.message }),
    );
  }, []);
  return state;
}

export async function sendMessage(orderId: string, uid: string, from: MessageFrom, text: string): Promise<void> {
  await addDoc(collection(db, 'orders', orderId, 'messages'), {
    uid,
    from,
    text: text.trim().slice(0, 1000),
    createdAt: serverTimestamp(),
    reported: false,
  });
}

/**
 * open: yazılabilir · expired: randevu süresi doldu · closed: sipariş iptal/iade/iade talebi vb.
 * Admin için süre kontrolü yoktur (kural da böyle), yalnızca sipariş durumu bakılır.
 */
export type ChatState = 'open' | 'expired' | 'closed';
export function chatState(order: Order, now: number, asAdmin = false): ChatState {
  if (!order.appointment || (order.status !== 'paid' && order.status !== 'completed')) return 'closed';
  if (!asAdmin && now > order.appointment.endAt.getTime()) return 'expired';
  return 'open';
}
