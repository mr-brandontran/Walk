import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  User,
  sendEmailVerification
} from 'firebase/auth';
import { auth } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

const UCLA_EMAIL_REGEX = /^[^\s@]+@ucla\.edu$/i;

export function isValidUCLAEmail(email: string): boolean {
  return UCLA_EMAIL_REGEX.test(email);
}

async function createOrUpdateUserDoc(user: User, email: string): Promise<void> {
  const userDocRef = doc(db, 'users', user.uid);
  const userDoc = await getDoc(userDocRef);
  
  if (!userDoc.exists()) {
    // Create new user document
    await setDoc(userDocRef, {
      email: email,
      domain: 'ucla.edu',
      emailVerifiedAt: user.emailVerified ? serverTimestamp() : null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      stats: {
        requests90d: 0,
        completed90d: 0,
      },
      popScore: 40, // Default to C band (40-59)
      popBand: 'C',
    });
  } else {
    // Update emailVerifiedAt if verified
    if (user.emailVerified && !userDoc.data()?.emailVerifiedAt) {
      await setDoc(userDocRef, {
        emailVerifiedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }, { merge: true });
    }
  }
}

export async function signUp(email: string, password: string): Promise<User> {
  if (!isValidUCLAEmail(email)) {
    throw new Error('Only @ucla.edu email addresses are allowed');
  }

  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters');
  }

  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    
    // Send email verification
    if (result.user && !result.user.emailVerified) {
      await sendEmailVerification(result.user);
    }
    
    // Create user document in Firestore
    await createOrUpdateUserDoc(result.user, email);
    
    return result.user;
  } catch (error: any) {
    if (error.code === 'auth/email-already-in-use') {
      throw new Error('This email is already registered. Please sign in instead.');
    }
    throw error;
  }
}

export async function signIn(email: string, password: string): Promise<User> {
  if (!isValidUCLAEmail(email)) {
    throw new Error('Only @ucla.edu email addresses are allowed');
  }

  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    
    // Update user document if needed
    await createOrUpdateUserDoc(result.user, email);
    
    return result.user;
  } catch (error: any) {
    if (error.code === 'auth/user-not-found') {
      throw new Error('No account found with this email. Please sign up first.');
    }
    if (error.code === 'auth/wrong-password') {
      throw new Error('Incorrect password. Please try again.');
    }
    if (error.code === 'auth/invalid-email') {
      throw new Error('Invalid email address.');
    }
    throw error;
  }
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

export { auth };

