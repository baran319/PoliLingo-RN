import { onAuthStateChanged, type User } from 'firebase/auth';
import { create } from 'zustand';

import { auth } from '@/lib/firebase';

type AuthState = {
  user: User | null;
  /** Firebase kalıcı oturumu okunup ilk durum bildirilene kadar false. */
  ready: boolean;
};

export const useAuthStore = create<AuthState>(() => ({ user: null, ready: false }));

let unsubscribe: (() => void) | null = null;

/** Uygulama açılışında bir kez çağrılır. */
export function startAuthListener() {
  if (unsubscribe) return;
  unsubscribe = onAuthStateChanged(auth, (user) => {
    useAuthStore.setState({ user, ready: true });
  });
}
