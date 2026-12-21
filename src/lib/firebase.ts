import { initializeApp } from 'firebase/app';
import { getAuth, browserLocalPersistence, setPersistence } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import type { PlayerId } from '../types';

export const firebaseConfig = {
  apiKey: 'AIzaSyBWqAfaG19e-HGBn1aHD6gh5Xa0pRSFyMs',
  authDomain: 'jogo-do-casal-c1026.firebaseapp.com',
  projectId: 'jogo-do-casal-c1026',
  storageBucket: 'jogo-do-casal-c1026.firebasestorage.app',
  messagingSenderId: '1067847725757',
  appId: '1:1067847725757:web:982f6e3b8a771bdfa2fdd4',
  measurementId: 'G-6L5N6VX6WH',
};

/**
 * Only these two email addresses can access the portal.
 * Update Melissa's email here AND in firestore.rules to match the account created in Firebase Auth.
 */
export const AUTHORIZED_PLAYERS: Record<PlayerId, { email: string; displayName: string }> = {
  samuel: {
    email: 's4mueleuzebio@gmail.com',
    displayName: 'Samuel',
  },
  melissa: {
    // TODO: Replace with Melissa's exact Firebase Auth email address
    email: 'melissa@example.com',
    displayName: 'Melissa',
  },
};

export const AUTHORIZED_EMAILS = [
  AUTHORIZED_PLAYERS.samuel.email.trim().toLowerCase(),
  AUTHORIZED_PLAYERS.melissa.email.trim().toLowerCase(),
];

export function resolveAuthorizedPlayer(email: string | null | undefined): { id: PlayerId; name: string; email: string } | null {
  if (!email) return null;
  const normalized = email.trim().toLowerCase();
  if (normalized === AUTHORIZED_PLAYERS.samuel.email.trim().toLowerCase()) {
    return { id: 'samuel', name: AUTHORIZED_PLAYERS.samuel.displayName, email: normalized };
  }
  if (normalized === AUTHORIZED_PLAYERS.melissa.email.trim().toLowerCase()) {
    return { id: 'melissa', name: AUTHORIZED_PLAYERS.melissa.displayName, email: normalized };
  }
  return null;
}

export function isEmailAuthorized(email: string | null | undefined): boolean {
  return resolveAuthorizedPlayer(email) !== null;
}

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Keep session persisted across app reloads on phones (Add to Home Screen)
setPersistence(auth, browserLocalPersistence).catch(() => {
  // Ignore persistence errors in restricted private browsing frames
});

/**
 * Checks connectivity to Firestore on authenticated startup.
 */
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'game', 'state'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('the client is offline')) {
      return false;
    }
    // Permission denied or missing doc still means server is reachable
    return true;
  }
}
