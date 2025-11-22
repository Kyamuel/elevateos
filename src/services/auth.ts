import { auth } from './firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  User as FirebaseUser,
  signOut as firebaseSignOut,
} from 'firebase/auth';

export type AuthProfile = {
  id: string;
  email: string;
  name?: string;
  photoUrl?: string;
};

export async function signIn(email: string, password: string): Promise<AuthProfile> {
  const res = await signInWithEmailAndPassword(auth, email, password);
  const u = res.user;
  return { id: u.uid, email: u.email || email, name: u.displayName || undefined, photoUrl: u.photoURL || undefined };
}

export async function register(email: string, password: string): Promise<AuthProfile> {
  const res = await createUserWithEmailAndPassword(auth, email, password);
  const u = res.user;
  return { id: u.uid, email: u.email || email, name: u.displayName || undefined, photoUrl: u.photoURL || undefined };
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

export function listenAuth(callback: (user: AuthProfile | null) => void) {
  return onAuthStateChanged(auth, (u: FirebaseUser | null) => {
    if (!u) return callback(null);
    callback({ id: u.uid, email: u.email || '', name: u.displayName || undefined, photoUrl: u.photoURL || undefined });
  });
}