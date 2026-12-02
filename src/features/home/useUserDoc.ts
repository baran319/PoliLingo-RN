import { doc, onSnapshot, type DocumentData } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/lib/firebase';

type State = { data: DocumentData | null; loading: boolean; error: string | null };

/** users/{uid} belgesini canlı dinler (Flutter StreamBuilder karşılığı). */
export function useUserDoc(uid: string | undefined): State {
  const [state, setState] = useState<State & { uid?: string }>({ data: null, loading: true, error: null });

  useEffect(() => {
    if (!uid) return;
    return onSnapshot(
      doc(db, 'users', uid),
      (snap) => setState({ uid, data: snap.data() ?? {}, loading: false, error: null }),
      (e) => setState({ uid, data: null, loading: false, error: e.message }),
    );
  }, [uid]);

  // uid değişince eski kullanıcının verisini gösterme
  if (!uid || state.uid !== uid) return { data: null, loading: !!uid, error: null };
  return state;
}
