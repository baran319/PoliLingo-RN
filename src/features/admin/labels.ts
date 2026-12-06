import { AppColors } from '@/theme';
import type { OrderStatus, ServiceCategory, ServiceUnit } from '@/features/services/types';

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Bekliyor',
  paid: 'Ödendi',
  completed: 'Tamamlandı',
  cancelled: 'İptal',
  refund_requested: 'İade talebi',
  refunded: 'İade edildi',
};

export const STATUS_COLOR: Record<OrderStatus, string> = {
  pending: AppColors.textSecondary,
  paid: AppColors.primary,
  completed: AppColors.success,
  cancelled: AppColors.textHint,
  refund_requested: AppColors.warning,
  refunded: AppColors.error,
};

export const STATUS_ORDER: OrderStatus[] = ['paid', 'pending', 'completed', 'refund_requested', 'refunded', 'cancelled'];

/** Yöneticinin seçebileceği mantıklı durum geçişleri. */
export const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['paid', 'cancelled'],
  paid: ['completed', 'refunded', 'cancelled'],
  completed: ['refunded'],
  refund_requested: ['refunded', 'paid'],
  refunded: [],
  cancelled: [],
};

export const CATEGORY_LABEL: Record<ServiceCategory, string> = { ai: 'AI', guide: 'Rehber', buddy: 'Buddy', city: 'Şehir' };

export const UNIT_LABEL: Record<ServiceUnit, string> = {
  per_document: 'belge başına',
  per_pack: 'paket',
  per_task: 'işlem başına',
  per_session: 'seans',
  per_hour: 'saat başına',
  per_service: 'hizmet başına',
  free: 'ücretsiz',
};

export function money(n: number): string {
  const [int, dec] = n.toFixed(2).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `₺${grouped}${dec === '00' ? '' : ',' + dec}`;
}

export function dateTime(d: Date | null): string {
  if (!d) return '—';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
