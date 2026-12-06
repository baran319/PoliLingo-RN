import type { useRouter } from 'expo-router';
import type { TFunction } from 'i18next';

import { showToast } from '@/store/toastStore';
import type { Order } from '@/features/services/types';
import { chatState } from './messagesApi';

/** 'Mesaj at': süre dolmuş ya da sipariş kapalıysa uyarı verir, sohbet yine de salt okunur açılır. */
export function openChat(router: ReturnType<typeof useRouter>, order: Order, t: TFunction) {
  const state = chatState(order, Date.now());
  if (state === 'expired') showToast(t('chat.expired'));
  else if (state === 'closed') showToast(t('chat.closed'));
  router.push({ pathname: '/chat/[orderId]', params: { orderId: order.id } });
}
