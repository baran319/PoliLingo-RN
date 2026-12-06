import { addDoc, collection, onSnapshot, orderBy, query, serverTimestamp, Timestamp } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/lib/firebase';

export const FEEDBACK_FEATURES = ['guides', 'ai', 'buddy', 'sos', 'city', 'community', 'services'] as const;
export type FeedbackFeature = (typeof FEEDBACK_FEATURES)[number];
export type FeedbackType = 'outdated_info' | 'general';

/** Firestore `feedback/{id}`: yalnızca uid saklanır (e-posta yok). */
export type Feedback = {
  id: string;
  uid: string;
  type: FeedbackType;
  guideId: string | null;
  rating: number | null;
  feature: string | null;
  message: string;
  lang: string;
  createdAt: Date | null;
};

/** Rehberde güncel olmayan bilgi bildirimi. */
export async function submitOutdatedInfo(uid: string, guideId: string, message: string, lang: string): Promise<void> {
  await addDoc(collection(db, 'feedback'), {
    uid,
    type: 'outdated_info',
    guideId,
    message: message.trim().slice(0, 1000),
    lang: lang.slice(0, 8),
    createdAt: serverTimestamp(),
  });
}

/** Genel geri bildirim. Kural message alanını her kayıtta ister: yazılmadıysa boş metin gider. */
export async function submitGeneralFeedback(uid: string, rating: number, feature: FeedbackFeature | null, message: string, lang: string): Promise<void> {
  await addDoc(collection(db, 'feedback'), {
    uid,
    type: 'general',
    rating,
    ...(feature ? { feature } : {}),
    message: message.trim().slice(0, 1000),
    lang: lang.slice(0, 8),
    createdAt: serverTimestamp(),
  });
}

type Live<T> = { data: T | null; loading: boolean; error: string | null };

/** Admin: tüm geri bildirimler, en yeni üstte. */
export function useAllFeedback(): Live<Feedback[]> {
  const [state, setState] = useState<Live<Feedback[]>>({ data: null, loading: true, error: null });
  useEffect(() => {
    return onSnapshot(
      query(collection(db, 'feedback'), orderBy('createdAt', 'desc')),
      (snap) =>
        setState({
          data: snap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              uid: typeof x.uid === 'string' ? x.uid : '',
              type: x.type === 'outdated_info' ? 'outdated_info' : 'general',
              guideId: typeof x.guideId === 'string' ? x.guideId : null,
              rating: typeof x.rating === 'number' ? x.rating : null,
              feature: typeof x.feature === 'string' ? x.feature : null,
              message: typeof x.message === 'string' ? x.message : '',
              lang: typeof x.lang === 'string' ? x.lang : '',
              createdAt: x.createdAt instanceof Timestamp ? x.createdAt.toDate() : null,
            } satisfies Feedback;
          }),
          loading: false,
          error: null,
        }),
      (e) => setState({ data: null, loading: false, error: e.message }),
    );
  }, []);
  return state;
}
