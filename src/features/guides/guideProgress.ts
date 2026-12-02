import type { DocumentData } from 'firebase/firestore';

import { progressKey, type Guide } from '@/data/guides';

/** Firestore'dan gelen listeyi verilen uzunlukta bool dizisine çevirir (Flutter _readChecks). */
export function readChecks(data: unknown, length: number): boolean[] {
  const values = Array.isArray(data) ? data : [];
  return Array.from({ length }, (_, i) => values[i] === true);
}

type GuideProgressData = { completedSteps?: unknown; checkedDocuments?: unknown };

export function progressData(profile: DocumentData | null, guide: Guide): GuideProgressData {
  const all = (profile?.progress ?? {}) as Record<string, GuideProgressData | undefined>;
  return all[progressKey(guide.id)] ?? {};
}

export function guideProgress(profile: DocumentData | null, guide: Guide) {
  const steps = readChecks(progressData(profile, guide).completedSteps, guide.steps.length);
  return { steps, count: steps.filter(Boolean).length };
}

export function savedGuideIds(profile: DocumentData | null): Set<string> {
  const list = profile?.savedGuides;
  return new Set(Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : []);
}
