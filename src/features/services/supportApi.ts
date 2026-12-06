import { addDoc, collection, doc, onSnapshot, orderBy, query, serverTimestamp, Timestamp, updateDoc, where, writeBatch } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/lib/firebase';

export type SupportType = 'help' | 'refund' | 'report';
export type SupportStatus = 'open' | 'resolved';

/** Firestore `support_requests/{id}` */
export type SupportRequest = {
  id: string;
  uid: string;
  userEmail: string;
  orderId: string | null;
  type: SupportType;
  message: string;
  status: SupportStatus;
  createdAt: Date | null;
};

type Live<T> = { data: T | null; loading: boolean; error: string | null };
type User = { uid: string; email: string | null };

function parse(id: string, d: Record<string, unknown>): SupportRequest {
  return {
    id,
    uid: typeof d.uid === 'string' ? d.uid : '',
    userEmail: typeof d.userEmail === 'string' ? d.userEmail : '',
    orderId: typeof d.orderId === 'string' ? d.orderId : null,
    type: d.type === 'refund' ? 'refund' : d.type === 'report' ? 'report' : 'help',
    message: typeof d.message === 'string' ? d.message : '',
    status: d.status === 'resolved' ? 'resolved' : 'open',
    createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toDate() : null,
  };
}

/** Admin: tüm destek talepleri, en yeni üstte. */
export function useAllSupportRequests(): Live<SupportRequest[]> {
  const [state, setState] = useState<Live<SupportRequest[]>>({ data: null, loading: true, error: null });
  useEffect(() => {
    return onSnapshot(
      query(collection(db, 'support_requests'), orderBy('createdAt', 'desc')),
      (snap) => setState({ data: snap.docs.map((d) => parse(d.id, d.data())), loading: false, error: null }),
      (e) => setState({ data: null, loading: false, error: e.message }),
    );
  }, []);
  return state;
}

/** Kullanıcı: kendi talepleri (kurallar gereği where uid==; sıralama istemcide). */
export function useMySupportRequests(uid: string | undefined): Live<SupportRequest[]> {
  const [state, setState] = useState<Live<SupportRequest[]> & { uid?: string }>({ data: null, loading: true, error: null });
  useEffect(() => {
    if (!uid) return;
    return onSnapshot(
      query(collection(db, 'support_requests'), where('uid', '==', uid)),
      (snap) => {
        const list = snap.docs.map((d) => parse(d.id, d.data()));
        list.sort((a, b) => (b.createdAt?.getTime() ?? Number.MAX_SAFE_INTEGER) - (a.createdAt?.getTime() ?? Number.MAX_SAFE_INTEGER));
        setState({ uid, data: list, loading: false, error: null });
      },
      (e) => setState({ uid, data: null, loading: false, error: e.message }),
    );
  }, [uid]);
  if (!uid || state.uid !== uid) return { data: null, loading: !!uid, error: null };
  return state;
}

function payload(user: User, type: SupportType, message: string, orderId: string | null) {
  return {
    uid: user.uid,
    userEmail: user.email ?? '',
    ...(orderId ? { orderId } : {}),
    type,
    message: message.trim().slice(0, 1000),
    status: 'open' as const,
    createdAt: serverTimestamp(),
  };
}

export async function sendHelpMessage(user: User, message: string): Promise<void> {
  await addDoc(collection(db, 'support_requests'), payload(user, 'help', message, null));
}

/** İade talebi: sipariş durumunu 'refund_requested' yapar ve sebebi support_requests'e yazar (tek batch). */
export async function requestRefund(user: User, orderId: string, reason: string): Promise<void> {
  const batch = writeBatch(db);
  batch.update(doc(db, 'orders', orderId), { status: 'refund_requested', updatedAt: serverTimestamp() });
  batch.set(doc(collection(db, 'support_requests')), payload(user, 'refund', reason, orderId));
  await batch.commit();
}

export function setSupportStatus(id: string, status: SupportStatus): Promise<void> {
  return updateDoc(doc(db, 'support_requests', id), { status });
}

/** Mesaj şikâyeti: mesajı 'reported' yapar ve support_requests'e type 'report' yazar (tek batch). */
export async function reportMessage(user: User, orderId: string, messageId: string, text: string): Promise<void> {
  const batch = writeBatch(db);
  batch.update(doc(db, 'orders', orderId, 'messages', messageId), { reported: true });
  batch.set(doc(collection(db, 'support_requests')), payload(user, 'report', `Bildirilen mesaj: ${text}`, orderId));
  await batch.commit();
}
