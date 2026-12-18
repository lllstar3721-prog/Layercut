import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import firebaseConfig from '../firebase-applet-config.json';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export interface LCAuthUser {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  emailVerified: boolean;
}

type AuthListener = (user: LCAuthUser | null, ready: boolean) => void;

const listeners = new Set<AuthListener>();
let currentUser: LCAuthUser | null = null;
let authReady = false;

function normalizeUser(user: User | null): LCAuthUser | null {
  if (!user) return null;
  return {
    uid: user.uid,
    displayName: (user.displayName || user.email?.split('@')[0] || 'Creator').slice(0, 100),
    email: (user.email || '').slice(0, 254),
    photoURL: (user.photoURL || '').slice(0, 500),
    emailVerified: Boolean(user.emailVerified),
  };
}

function emit() {
  listeners.forEach((fn) => {
    try {
      fn(currentUser, authReady);
    } catch (e) {
      console.error('Auth listener error:', e);
    }
  });
}

async function syncUserProfile(user: User): Promise<void> {
  if (!user.emailVerified) return;
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const payload = {
    displayName: (user.displayName || user.email?.split('@')[0] || 'Creator').slice(0, 100),
    email: (user.email || '').slice(0, 254),
    photoURL: (user.photoURL || '').slice(0, 500),
  };
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const existing = snap.data();
      if (
        existing.displayName === payload.displayName &&
        existing.email === payload.email &&
        existing.photoURL === payload.photoURL
      ) {
        return;
      }
      await updateDoc(ref, {
        displayName: payload.displayName,
        email: payload.email,
        photoURL: payload.photoURL,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid: user.uid,
        displayName: payload.displayName,
        email: payload.email,
        photoURL: payload.photoURL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

onAuthStateChanged(auth, (user) => {
  currentUser = normalizeUser(user);
  authReady = true;
  emit();
});

const LC_AUTH = {
  isReady(): boolean {
    return authReady;
  },
  getUser(): LCAuthUser | null {
    return currentUser;
  },
  subscribe(fn: AuthListener): () => void {
    listeners.add(fn);
    fn(currentUser, authReady);
    return () => {
      listeners.delete(fn);
    };
  },
  async signInWithGoogle(): Promise<LCAuthUser> {
    const cred = await signInWithPopup(auth, googleProvider);
    await syncUserProfile(cred.user).catch((err) => {
      console.warn('Profile sync deferred:', err);
    });
    currentUser = normalizeUser(cred.user);
    authReady = true;
    emit();
    return currentUser!;
  },
  async signOut(): Promise<void> {
    await fbSignOut(auth);
    currentUser = null;
    emit();
  },
  async submitReport(input: {
    category: string;
    message: string;
    appVersion?: string;
  }): Promise<{ ok: boolean; savedToCloud: boolean; error?: string }> {
    const allowedCats = ['bug', 'playback', 'export', 'audio', 'effects', 'other'];
    const category = allowedCats.includes(input.category) ? input.category : 'bug';
    const message = String(input.message || '').trim().slice(0, 2000);
    if (message.length < 5) {
      return { ok: false, savedToCloud: false, error: 'Please enter at least 5 characters.' };
    }
    const appVersion = String(input.appVersion || '1.0.0').slice(0, 32);
    if (!auth.currentUser || !auth.currentUser.emailVerified) {
      return {
        ok: true,
        savedToCloud: false,
        error: 'Report noted locally. Sign in with Google to send reports to our team.',
      };
    }
    const colPath = 'supportReports';
    try {
      await addDoc(collection(db, colPath), {
        reporterId: auth.currentUser.uid,
        category,
        message,
        appVersion,
        status: 'open',
        createdAt: serverTimestamp(),
      });
      return { ok: true, savedToCloud: true };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, colPath);
    }
  },
};

const LC_MP4 = {
  Muxer,
  ArrayBufferTarget,
  hasWebCodecs(): boolean {
    return typeof window !== 'undefined' && 'VideoEncoder' in window && 'VideoFrame' in window;
  },
};

declare global {
  interface Window {
    LC_AUTH: typeof LC_AUTH;
    LC_MP4: typeof LC_MP4;
  }
}

window.LC_AUTH = LC_AUTH;
window.LC_MP4 = LC_MP4;
