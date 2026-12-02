import { arrayRemove, arrayUnion, doc, serverTimestamp, setDoc } from 'firebase/firestore';

import { progressKey, type Guide } from '@/data/guides';
import { db } from '@/lib/firebase';

// Flutter ile aynı alanlar: users/{uid}.savedGuides (id dizisi) ve
// users/{uid}.progress.{key}.{completedSteps, checkedDocuments, updatedAt}
export function setGuideSaved(uid: string, guideId: string, save: boolean) {
  return setDoc(
    doc(db, 'users', uid),
    { savedGuides: save ? arrayUnion(guideId) : arrayRemove(guideId) },
    { merge: true },
  );
}

export function saveGuideProgress(uid: string, guide: Guide, completedSteps: boolean[], checkedDocuments: boolean[]) {
  return setDoc(
    doc(db, 'users', uid),
    {
      progress: {
        [progressKey(guide.id)]: { completedSteps, checkedDocuments, updatedAt: serverTimestamp() },
      },
    },
    { merge: true },
  );
}
