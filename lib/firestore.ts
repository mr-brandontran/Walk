import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from './firebase';
import { encodeGeohash } from './geo';

// Types
export interface UserDoc {
  email: string;
  displayName?: string;
  major?: string;
  year?: string;
  domain: string;
  emailVerifiedAt?: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  profilePicture?: string;
  bio?: string;
  activities?: string[];
  instagramHandle?: string;
  stats: {
    requests90d: number;
    completed90d: number;
    lastWalkAt?: Timestamp;
  };
  popScore: number;
  popBand: 'A' | 'B' | 'C' | 'D' | 'E';
  trustScore?: number;
}

export interface WalkSessionDoc {
  ownerUid: string;
  destinationId?: string;
  destinationName?: string;
  meetPoint: { lat: number; lng: number };
  meetPointGeohash?: string; // For efficient location queries
  departAt: Timestamp;
  pace: 'walk' | 'jog';
  routePref: 'main' | 'welllit';
  coarsePos: { latQ: number; lngQ: number };
  status: 'open' | 'matched' | 'closed';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface MatchDoc {
  aUid: string;
  bUid: string;
  sessionA: string;
  sessionB: string;
  createdAt: Timestamp;
  status: 'active' | 'ended';
}

export interface RatingDoc {
  matchId: string;
  raterUid: string;
  score: number;
  vouchText?: string;
  createdAt: Timestamp;
}

// Privacy guard: prevent writing precise coordinates
function guardPreciseCoords(data: any): void {
  if (data && typeof data === 'object') {
    const keys = Object.keys(data);
    if (keys.includes('preciseCoords') || keys.includes('precisePath')) {
      throw new Error('Cannot write preciseCoords or precisePath fields');
    }
    // Recursively check nested objects
    for (const value of Object.values(data)) {
      if (value && typeof value === 'object') {
        guardPreciseCoords(value);
      }
    }
  }
}

// User operations
export async function getUser(uid: string): Promise<UserDoc | null> {
  const docRef = doc(db, 'users', uid);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? (docSnap.data() as UserDoc) : null;
}

export async function updateUser(uid: string, data: Partial<UserDoc>): Promise<void> {
  guardPreciseCoords(data);
  await updateDoc(doc(db, 'users', uid), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

// Walk session operations
export async function createWalkSession(
  uid: string,
  sessionData: Omit<WalkSessionDoc, 'ownerUid' | 'createdAt' | 'updatedAt' | 'status' | 'meetPointGeohash'>
): Promise<string> {
  guardPreciseCoords(sessionData);
  const sessionRef = doc(collection(db, 'walkSessions'));
  
  // Add geohash for efficient location queries
  const meetPointGeohash = encodeGeohash(sessionData.meetPoint.lat, sessionData.meetPoint.lng);
  
  await setDoc(sessionRef, {
    ownerUid: uid,
    ...sessionData,
    meetPointGeohash,
    status: 'open' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return sessionRef.id;
}

export async function updateWalkSession(
  sessionId: string,
  data: Partial<WalkSessionDoc>
): Promise<void> {
  guardPreciseCoords(data);
  await updateDoc(doc(db, 'walkSessions', sessionId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function getWalkSession(sessionId: string): Promise<WalkSessionDoc | null> {
  const docRef = doc(db, 'walkSessions', sessionId);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? (docSnap.data() as WalkSessionDoc) : null;
}

export async function queryOpenSessions(
  constraints: QueryConstraint[] = []
): Promise<(WalkSessionDoc & { id: string })[]> {
  const q = query(
    collection(db, 'walkSessions'),
    where('status', '==', 'open'),
    ...constraints
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as WalkSessionDoc & { id: string }));
}

// Match operations
export async function createMatch(
  aUid: string,
  bUid: string,
  sessionA: string,
  sessionB: string
): Promise<string> {
  const matchRef = doc(collection(db, 'matches'));
  await setDoc(matchRef, {
    aUid,
    bUid,
    sessionA,
    sessionB,
    status: 'active' as const,
    createdAt: serverTimestamp(),
  });
  return matchRef.id;
}

export async function getMatch(matchId: string): Promise<MatchDoc | null> {
  const docRef = doc(db, 'matches', matchId);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? (docSnap.data() as MatchDoc) : null;
}

export async function updateMatch(matchId: string, data: Partial<MatchDoc>): Promise<void> {
  await updateDoc(doc(db, 'matches', matchId), data);
}

// Rating operations
export async function createRating(
  matchId: string,
  raterUid: string,
  score: number,
  vouchText?: string
): Promise<string> {
  const ratingRef = doc(collection(db, 'ratings'));
  await setDoc(ratingRef, {
    matchId,
    raterUid,
    score,
    vouchText,
    createdAt: serverTimestamp(),
  });
  return ratingRef.id;
}

