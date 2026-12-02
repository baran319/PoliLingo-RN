import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail as fbSendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';

import { auth, db, storage } from '@/lib/firebase';

// Flutter auth_service.dart ile aynı alan adları ve akış.

export async function signIn(email: string, password: string) {
  await signInWithEmailAndPassword(auth, email.trim(), password);
}

export type RegisterInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  country: string;
  university: string;
  city: string;
};

export async function register(input: RegisterInput) {
  const credential = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);
  const user = credential.user;
  const fullName = `${input.firstName.trim()} ${input.lastName.trim()}`.trim();

  await updateProfile(user, { displayName: fullName });
  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    displayName: fullName,
    email: input.email.trim(),
    country: input.country,
    university: input.university,
    city: input.city,
    photoURL: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateProfilePhoto(bytes: Blob | Uint8Array | ArrayBuffer, contentType: string) {
  const user = auth.currentUser;
  if (!user) throw new Error('A signed-in user is required to upload a profile photo.');

  const photoRef = ref(storage, `profile_photos/${user.uid}/profile`);
  await uploadBytes(photoRef, bytes, { contentType });
  const photoURL = await getDownloadURL(photoRef);
  await updateProfile(user, { photoURL });
  await setDoc(
    doc(db, 'users', user.uid),
    { photoURL, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export function sendPasswordResetEmail(email: string) {
  return fbSendPasswordResetEmail(auth, email.trim());
}

/** Firebase hata kodunu çeviri anahtarına çevirir. */
export function authErrorKey(code: string): string {
  switch (code) {
    case 'auth/email-already-in-use': return 'auth.err_email_exists';
    case 'auth/invalid-email': return 'auth.err_invalid_email';
    case 'auth/user-disabled': return 'auth.err_disabled';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential': return 'auth.err_credentials';
    case 'auth/weak-password': return 'auth.err_weak_password';
    case 'auth/too-many-requests': return 'auth.err_too_many';
    case 'auth/network-request-failed': return 'auth.err_network';
    case 'auth/operation-not-allowed': return 'auth.err_not_enabled';
    default: return 'auth.err_generic';
  }
}
