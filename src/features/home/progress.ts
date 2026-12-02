import { contentKey, GUIDES, progressKey } from '@/data/guides';

export type ProgressTrack = {
  id: string; // Firestore: users/{uid}.progress.{id}
  guideId: string;
  titleKey: string;
  color: string;
  category: string;
  stepKeys: string[];
};

export const PROGRESS_TRACKS: ProgressTrack[] = GUIDES.map((g) => ({
  id: progressKey(g.id),
  guideId: g.id,
  titleKey: `guide_content.${contentKey(g.id)}.title`,
  color: g.color,
  category: g.category,
  stepKeys: g.steps.map((_, i) => `guide_content.${contentKey(g.id)}.step_${i + 1}`),
}));

/** Firestore'daki completedSteps dizisini adım sayısı uzunluğunda bool dizisine çevirir. */
export function readCompleted(profile: Record<string, unknown> | null, track: ProgressTrack): boolean[] {
  const progress = (profile?.progress ?? {}) as Record<string, { completedSteps?: unknown[] } | undefined>;
  const saved = progress[track.id]?.completedSteps;
  const list = Array.isArray(saved) ? saved : [];
  return track.stepKeys.map((_, i) => list[i] === true);
}

export function overallProgress(profile: Record<string, unknown> | null) {
  let completed = 0;
  let total = 0;
  for (const track of PROGRESS_TRACKS) {
    const steps = readCompleted(profile, track);
    total += steps.length;
    completed += steps.filter(Boolean).length;
  }
  return { completed, total, value: total === 0 ? 0 : completed / total };
}
