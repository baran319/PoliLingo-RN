import { useUserDoc } from '@/features/home/useUserDoc';
import { useAuthStore } from '@/store/authStore';

/** users/{uid}.role === 'admin' ise true. `loading` iken karar verme. */
export function useIsAdmin(): { isAdmin: boolean; loading: boolean } {
  const user = useAuthStore((s) => s.user);
  const { data, loading } = useUserDoc(user?.uid);
  return { isAdmin: data?.role === 'admin', loading };
}
