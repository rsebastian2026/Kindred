import { FirebaseError, initializeApp } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const firebaseProjectId = firebaseConfig.projectId;

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

export interface AuthDiagnostic {
  code: string;
  title: string;
  detail: string;
  isUnauthorizedDomain: boolean;
  hostname: string;
  consoleUrl: string;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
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

export function describeFirebaseAuthError(error: unknown): AuthDiagnostic {
  const hostname =
    typeof window !== 'undefined' ? window.location.hostname : 'unknown-host';
  const consoleUrl = `https://console.firebase.google.com/project/${firebaseProjectId}/authentication/settings`;

  const code =
    error instanceof FirebaseError
      ? error.code
      : error && typeof error === 'object' && 'code' in error
        ? String((error as { code: unknown }).code)
        : 'auth/unknown';

  if (code === 'auth/unauthorized-domain') {
    return {
      code,
      title: 'Add this deployed domain to Firebase Authorized Domains',
      detail: `Firebase rejected sign-in because "${hostname}" is not yet in your project's Authorized Domains list (common after deploying to GitHub Pages, Vercel, or Netlify).`,
      isUnauthorizedDomain: true,
      hostname,
      consoleUrl,
    };
  }

  if (code === 'auth/operation-not-allowed') {
    return {
      code,
      title: 'Enable Google Sign-In in Firebase Authentication',
      detail:
        'Open Firebase Console → Authentication → Sign-in method and make sure the Google provider is enabled.',
      isUnauthorizedDomain: false,
      hostname,
      consoleUrl,
    };
  }

  if (code === 'auth/popup-blocked') {
    return {
      code,
      title: 'Pop-up was blocked by your browser',
      detail:
        'Please allow pop-ups for this site so the Google account chooser can open.',
      isUnauthorizedDomain: false,
      hostname,
      consoleUrl,
    };
  }

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return {
      code,
      title: 'Gmail sign-in cancelled',
      detail: 'The sign-in window was closed before completing login.',
      isUnauthorizedDomain: false,
      hostname,
      consoleUrl,
    };
  }

  if (code === 'auth/network-request-failed') {
    return {
      code,
      title: 'Network error during Google sign-in',
      detail:
        'Check your internet connection or disable strict tracking/ad blockers on this site and try again.',
      isUnauthorizedDomain: false,
      hostname,
      consoleUrl,
    };
  }

  return {
    code,
    title: 'Unable to complete Gmail sign-in',
    detail: `Firebase returned "${code}". Check Authorized Domains (${hostname}) and Google provider settings in Firebase Console.`,
    isUnauthorizedDomain: false,
    hostname,
    consoleUrl,
  };
}

function isInsideIframe(): boolean {
  try {
    return typeof window !== 'undefined' && window.self !== window.top;
  } catch {
    return true;
  }
}

export async function resolveAuthRedirect(): Promise<boolean> {
  try {
    const result = await getRedirectResult(auth);
    return Boolean(result?.user);
  } catch (error) {
    throw error;
  }
}

export async function signInWithGmail(): Promise<boolean> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return Boolean(result.user);
  } catch (error) {
    const code =
      error instanceof FirebaseError
        ? error.code
        : error && typeof error === 'object' && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';

    // On standalone deployments (e.g. GitHub Pages, outside iframe), fall back to redirect if popups are blocked
    if (
      !isInsideIframe() &&
      (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment')
    ) {
      await signInWithRedirect(auth, googleProvider);
      return false;
    }

    throw error;
  }
}

export async function signOutGmail(): Promise<void> {
  await signOut(auth);
}

export function subscribeToAuthSession(
  callback: (session: { isSignedIn: boolean; uid: string | null }) => void
): () => void {
  return onAuthStateChanged(auth, (user) => {
    callback({
      isSignedIn: Boolean(user),
      uid: user ? user.uid : null,
    });
  });
}
