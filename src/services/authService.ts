import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth';
import {doc, setDoc} from 'firebase/firestore';
import {FIREBASE_MISSING_MSG, auth, db} from '../lib/firebase';

export interface SignUpPayload {
  email: string;
  password: string;
  fullName: string;
  department: string;
  academicYear: string;
}

function ensureFirebase() {
  if (!auth || !db) {
    throw new Error(FIREBASE_MISSING_MSG);
  }
  return {auth, db};
}

function formatAuthError(err: unknown): Error {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = String((err as {code: string}).code);
    if (code === 'auth/email-already-in-use') {
      return new Error('An account with this college email already exists.');
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return new Error('Invalid email or password.');
    }
    if (code === 'auth/weak-password') {
      return new Error('Password should be at least 6 characters.');
    }
    if (code === 'auth/invalid-email') {
      return new Error('Please enter a valid email address.');
    }
    if (code === 'auth/requires-recent-login') {
      return new Error('Please sign in again before changing your password.');
    }
  }
  return err instanceof Error ? err : new Error('Authentication failed.');
}

export async function signUpStudent(payload: SignUpPayload) {
  const {auth: fbAuth, db: fbDb} = ensureFirebase();
  try {
    const cred = await createUserWithEmailAndPassword(
      fbAuth,
      payload.email.trim(),
      payload.password,
    );

    await updateProfile(cred.user, {displayName: payload.fullName.trim()});

    await setDoc(doc(fbDb, 'profiles', cred.user.uid), {
      id: cred.user.uid,
      full_name: payload.fullName.trim(),
      college_email: payload.email.trim(),
      department: payload.department.trim(),
      academic_year: payload.academicYear.trim(),
      avatar_url: null,
      created_at: new Date().toISOString(),
    });

    try {
      await sendEmailVerification(cred.user);
    } catch {
      // Verification email is optional if rate-limited during testing
    }

    return cred;
  } catch (err) {
    throw formatAuthError(err);
  }
}

export async function signInStudent(email: string, password: string) {
  const {auth: fbAuth} = ensureFirebase();
  try {
    return await signInWithEmailAndPassword(fbAuth, email.trim(), password);
  } catch (err) {
    throw formatAuthError(err);
  }
}

export async function signOutStudent() {
  const {auth: fbAuth} = ensureFirebase();
  await signOut(fbAuth);
}

export async function sendPasswordReset(email: string) {
  const {auth: fbAuth} = ensureFirebase();
  try {
    await sendPasswordResetEmail(fbAuth, email.trim());
  } catch (err) {
    throw formatAuthError(err);
  }
}

export async function updateStudentPassword(newPassword: string) {
  const {auth: fbAuth} = ensureFirebase();
  if (!fbAuth.currentUser) {
    throw new Error('No signed-in user found.');
  }
  try {
    await updatePassword(fbAuth.currentUser, newPassword);
  } catch (err) {
    throw formatAuthError(err);
  }
}
