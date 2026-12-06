export const LANG_CODES = ['en', 'tr', 'ar', 'ru', 'fr', 'es'] as const;
export type LocalizedText = Record<(typeof LANG_CODES)[number], string>;

export type ServiceCategory = 'ai' | 'guide' | 'buddy' | 'city';
export type ServiceUnit = 'per_document' | 'per_pack' | 'per_task' | 'per_session' | 'per_hour' | 'per_service' | 'free';
export type ServiceDelivery = 'credit' | 'request' | 'appointment';

/** Kullanım hakları: users/{uid}.credits alanıyla aynı anahtarlar. */
export type CreditKey = 'aiQuestions' | 'documentAnalysis';
export type Credits = Partial<Record<CreditKey, number>>;

/** Firestore `services/{id}` */
export type Service = {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  category: ServiceCategory;
  unit: ServiceUnit;
  price: number;
  currency: 'TRY';
  durationMinutes: number | null;
  active: boolean;
  order: number;
  delivery: ServiceDelivery;
  grants: Credits;
  relatedGuideId: string | null;
  relatedBuddyId: string | null;
};

export type OrderStatus = 'pending' | 'paid' | 'completed' | 'cancelled' | 'refund_requested' | 'refunded';

/** endAt = startAt + hizmet süresi (süre yoksa 60 dk); sipariş kuralı bunu doğrular, mesajlaşma bu ana kadar açıktır. */
export type Appointment = { buddyId: string; startAt: Date; endAt: Date; mode: 'online' | 'in_person' };
export const DEFAULT_APPOINTMENT_MINUTES = 60;

/** Firestore `orders/{id}`: hizmet adı/fiyatı sipariş anındaki kopyadır. */
export type Order = {
  id: string;
  uid: string;
  userName: string;
  userEmail: string;
  serviceId: string;
  serviceName: LocalizedText;
  unit: ServiceUnit;
  price: number;
  currency: 'TRY';
  grants: Credits;
  status: OrderStatus;
  createdAt: Date | null;
  updatedAt: Date | null;
  paidAt: Date | null;
  appointment: Appointment | null;
  note: string;
};

/** users/{uid}.aiDaily: günlük ücretsiz AI sorusu sayacı. */
export type AiDaily = { date: string; used: number };

export const FREE_AI_QUESTIONS_PER_DAY = 10;
