import {doc, getDoc, setDoc} from 'firebase/firestore';
import {getDownloadURL, ref, uploadBytes} from 'firebase/storage';
import {FIREBASE_MISSING_MSG, auth, db, storage} from '../lib/firebase';
import type {Profile} from '../types/marketplace';

function ensureDb() {
  if (!db) {
    throw new Error(FIREBASE_MISSING_MSG);
  }
  return db;
}

export async function getOwnProfile(userId: string): Promise<Profile | null> {
  const fbDb = ensureDb();
  const snap = await getDoc(doc(fbDb, 'profiles', userId));
  if (snap.exists()) {
    return snap.data() as Profile;
  }

  const current = auth?.currentUser;
  if (current && current.uid === userId) {
    const fallback: Profile = {
      id: userId,
      full_name: current.displayName || current.email?.split('@')[0] || 'Student',
      college_email: current.email || '',
      department: 'Computer Science',
      academic_year: '1st Year',
      avatar_url: current.photoURL || null,
      created_at: new Date().toISOString(),
    };
    await setDoc(doc(fbDb, 'profiles', userId), fallback, {merge: true});
    return fallback;
  }

  return null;
}

export async function updateOwnProfile(
  userId: string,
  updates: Pick<Profile, 'full_name' | 'department' | 'academic_year'>,
): Promise<Profile> {
  const fbDb = ensureDb();
  const payload = {
    full_name: updates.full_name.trim(),
    department: updates.department.trim(),
    academic_year: updates.academic_year.trim(),
  };

  await setDoc(doc(fbDb, 'profiles', userId), payload, {merge: true});
  const updated = await getOwnProfile(userId);
  if (!updated) throw new Error('Unable to reload updated profile.');
  return updated;
}

export async function uploadProfileAvatar(userId: string, file: File): Promise<string> {
  const fbDb = ensureDb();
  if (!storage) throw new Error(FIREBASE_MISSING_MSG);

  const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
  const fileRef = ref(storage, `avatars/${userId}/avatar-${Date.now()}.${ext}`);
  await uploadBytes(fileRef, file);
  const avatarUrl = await getDownloadURL(fileRef);

  await setDoc(doc(fbDb, 'profiles', userId), {avatar_url: avatarUrl}, {merge: true});
  return avatarUrl;
}
