import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  Timestamp,
  type DocumentData,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/lib/firebase';
import { SERVICES_SEED } from './servicesSeed';
import {
  DEFAULT_APPOINTMENT_MINUTES,
  FREE_AI_QUESTIONS_PER_DAY,
  LANG_CODES,
  type AiDaily,
  type CreditKey,
  type Credits,
  type LocalizedText,
  type Order,
  type Service,
} from './types';

/** Çok dilli metinden seçili dili al; yoksa İngilizce. */
export function localized(text: LocalizedText | undefined, lang: string): string {
  if (!text) return '';
  const code = lang.split('-')[0] as keyof LocalizedText;
  return text[code] || text.en || '';
}

function toLocalized(v: unknown): LocalizedText {
  const src = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const out = {} as LocalizedText;
  for (const k of LANG_CODES) out[k] = typeof src[k] === 'string' ? (src[k] as string) : '';
  return out;
}

function toCredits(v: unknown): Credits {
  const src = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const out: Credits = {};
  if (typeof src.aiQuestions === 'number') out.aiQuestions = src.aiQuestions;
  if (typeof src.documentAnalysis === 'number') out.documentAnalysis = src.documentAnalysis;
  return out;
}

const toDate = (v: unknown): Date | null => (v instanceof Timestamp ? v.toDate() : null);

export function parseService(id: string, d: DocumentData): Service {
  return {
    id,
    name: toLocalized(d.name),
    description: toLocalized(d.description),
    category: d.category ?? 'ai',
    unit: d.unit ?? 'per_service',
    price: typeof d.price === 'number' ? d.price : 0,
    currency: 'TRY',
    durationMinutes: typeof d.durationMinutes === 'number' ? d.durationMinutes : null,
    active: d.active !== false,
    order: typeof d.order === 'number' ? d.order : 0,
    delivery: d.delivery ?? 'request',
    grants: toCredits(d.grants),
    relatedGuideId: typeof d.relatedGuideId === 'string' ? d.relatedGuideId : null,
    relatedBuddyId: typeof d.relatedBuddyId === 'string' ? d.relatedBuddyId : null,
  };
}

export function parseOrder(id: string, d: DocumentData): Order {
  const ap = d.appointment;
  return {
    id,
    uid: d.uid ?? '',
    userName: d.userName ?? '',
    userEmail: d.userEmail ?? '',
    serviceId: d.serviceId ?? '',
    serviceName: toLocalized(d.serviceName),
    unit: d.unit ?? 'per_service',
    price: typeof d.price === 'number' ? d.price : 0,
    currency: 'TRY',
    grants: toCredits(d.grants),
    status: d.status ?? 'pending',
    createdAt: toDate(d.createdAt),
    updatedAt: toDate(d.updatedAt),
    paidAt: toDate(d.paidAt),
    appointment: ap
      ? (() => {
          const startAt = toDate(ap.startAt) ?? new Date(0);
          // Eski siparişlerde endAt yok: 60 dk varsayımı (kural da aynısını yapar)
          const endAt = toDate(ap.endAt) ?? new Date(startAt.getTime() + DEFAULT_APPOINTMENT_MINUTES * 60000);
          return { buddyId: ap.buddyId ?? '', startAt, endAt, mode: ap.mode === 'in_person' ? ('in_person' as const) : ('online' as const) };
        })()
      : null,
    note: typeof d.note === 'string' ? d.note : '',
  };
}

type Live<T> = { data: T | null; loading: boolean; error: string | null };

/** `services` koleksiyonunu canlı dinler. `onlyActive` ile pasifler gizlenir. */
export function useServices(onlyActive = true): Live<Service[]> {
  const [state, setState] = useState<Live<Service[]>>({ data: null, loading: true, error: null });
  useEffect(() => {
    return onSnapshot(
      query(collection(db, 'services'), orderBy('order')),
      (snap) => {
        const list = snap.docs.map((d) => parseService(d.id, d.data()));
        setState({ data: onlyActive ? list.filter((s) => s.active) : list, loading: false, error: null });
      },
      (e) => setState({ data: null, loading: false, error: e.message }),
    );
  }, [onlyActive]);
  return state;
}

/** Rehbere bağlı (relatedGuideId) aktif destek hizmetini bulur; yoksa null. */
export function findGuideSupport(services: Service[] | null, guideId: string): Service | null {
  return services?.find((s) => s.active && s.relatedGuideId === guideId) ?? null;
}

/** Tek hizmeti canlı dinler (pasif olsa da döner; `active` alanına bak). `data` null ise bulunamadı. */
export function useService(id: string | undefined): Live<Service> & { notFound: boolean } {
  const [state, setState] = useState<Live<Service> & { notFound: boolean; id?: string }>({ data: null, loading: true, error: null, notFound: false });
  useEffect(() => {
    if (!id) return;
    return onSnapshot(
      doc(db, 'services', id),
      (snap) => setState({ id, data: snap.exists() ? parseService(snap.id, snap.data()) : null, loading: false, error: null, notFound: !snap.exists() }),
      (e) => setState({ id, data: null, loading: false, error: e.message, notFound: false }),
    );
  }, [id]);
  if (!id || state.id !== id) return { data: null, loading: !!id, error: null, notFound: false };
  return state;
}

/** Örnek kataloğu yükler (yalnızca admin). Var olan hizmetlerin üzerine yazmaz. Eklenen sayıyı döner. */
export async function seedServices(): Promise<number> {
  let added = 0;
  for (const s of SERVICES_SEED) {
    const ref = doc(db, 'services', s.id);
    if ((await getDoc(ref)).exists()) continue;
    const { id: _id, ...data } = s;
    await setDoc(ref, data);
    added += 1;
  }
  return added;
}

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Kalan ücretsiz günlük AI sorusu (kullanılmış sayaç bugüne ait değilse tamamı kalır). */
export function freeAiRemaining(profile: DocumentData | null | undefined): number {
  const daily = profile?.aiDaily as Partial<AiDaily> | undefined;
  const used = daily?.date === todayKey() && typeof daily.used === 'number' ? daily.used : 0;
  return Math.max(0, FREE_AI_QUESTIONS_PER_DAY - used);
}

export function creditsOf(profile: DocumentData | null | undefined): Required<Credits> {
  const c = toCredits(profile?.credits);
  return { aiQuestions: c.aiQuestions ?? 0, documentAnalysis: c.documentAnalysis ?? 0 };
}

/** Satın alma sonrası kullanım hakkı ekler (transaction; sayılar artar). */
export async function grantCredits(uid: string, grants: Credits): Promise<void> {
  const ref = doc(db, 'users', uid);
  await runTransaction(db, async (tx) => {
    const cur = creditsOf((await tx.get(ref)).data());
    const next: Credits = {
      aiQuestions: cur.aiQuestions + (grants.aiQuestions ?? 0),
      documentAnalysis: cur.documentAnalysis + (grants.documentAnalysis ?? 0),
    };
    tx.set(ref, { credits: next }, { merge: true });
  });
}

export class NoCreditsError extends Error {
  constructor(public key: CreditKey) {
    super(`no_credits:${key}`);
  }
}

/** Bir AI sorusu harca: önce günlük ücretsiz kota, sonra satın alınmış hak. Hak yoksa NoCreditsError. */
export async function consumeAiQuestion(uid: string): Promise<'free' | 'paid'> {
  const ref = doc(db, 'users', uid);
  return runTransaction(db, async (tx) => {
    const data = (await tx.get(ref)).data();
    const daily = data?.aiDaily as Partial<AiDaily> | undefined;
    const today = todayKey();
    const used = daily?.date === today && typeof daily.used === 'number' ? daily.used : 0;
    if (used < FREE_AI_QUESTIONS_PER_DAY) {
      tx.set(ref, { aiDaily: { date: today, used: used + 1 } }, { merge: true });
      return 'free';
    }
    const cur = creditsOf(data);
    if (cur.aiQuestions <= 0) throw new NoCreditsError('aiQuestions');
    tx.set(ref, { credits: { ...cur, aiQuestions: cur.aiQuestions - 1 } }, { merge: true });
    return 'paid';
  });
}

/** Bir belge analizi hakkı harca. Hak yoksa NoCreditsError. */
export async function consumeDocumentAnalysis(uid: string): Promise<void> {
  const ref = doc(db, 'users', uid);
  await runTransaction(db, async (tx) => {
    const cur = creditsOf((await tx.get(ref)).data());
    if (cur.documentAnalysis <= 0) throw new NoCreditsError('documentAnalysis');
    tx.set(ref, { credits: { ...cur, documentAnalysis: cur.documentAnalysis - 1 } }, { merge: true });
  });
}
