import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import Constants from 'expo-constants';

// Debug: Log what we're getting from environment
if (__DEV__) {
  console.log('🔍 Firebase Config Debug:');
  console.log('  Constants.expoConfig?.extra:', JSON.stringify(Constants.expoConfig?.extra, null, 2));
  console.log('  process.env.EXPO_PUBLIC_FIREBASE_API_KEY:', process.env.EXPO_PUBLIC_FIREBASE_API_KEY ? 'Found' : 'Missing');
}

const firebaseConfig = {
  apiKey: Constants.expoConfig?.extra?.firebaseApiKey || process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: Constants.expoConfig?.extra?.firebaseAuthDomain || process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: Constants.expoConfig?.extra?.firebaseProjectId || process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: Constants.expoConfig?.extra?.firebaseStorageBucket || process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: Constants.expoConfig?.extra?.firebaseMessagingSenderId || process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: Constants.expoConfig?.extra?.firebaseAppId || process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Debug: Log the actual config being used
if (__DEV__) {
  console.log('🔍 Firebase Config Values:');
  console.log('  apiKey:', firebaseConfig.apiKey ? `${firebaseConfig.apiKey.substring(0, 20)}...` : 'MISSING');
  console.log('  authDomain:', firebaseConfig.authDomain || 'MISSING');
  console.log('  projectId:', firebaseConfig.projectId || 'MISSING');
  console.log('  appId:', firebaseConfig.appId || 'MISSING');
}

// Validate Firebase configuration
const isConfigValid = firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== 'your_api_key_here' &&
  firebaseConfig.projectId && 
  firebaseConfig.projectId !== 'your_project_id' &&
  firebaseConfig.authDomain &&
  firebaseConfig.appId;

if (!isConfigValid) {
  console.error('⚠️ Firebase configuration is missing or invalid!');
  console.error('Config:', JSON.stringify(firebaseConfig, null, 2));
  console.error('Please set up your Firebase credentials in app.json or .env file.');
  throw new Error(
    'Firebase configuration is missing. Please check app.json or .env file.\n' +
    'See README.md for setup instructions.'
  );
}

let app: FirebaseApp;
try {
  if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
    console.log('✅ Firebase app initialized successfully');
  } else {
    app = getApps()[0];
    console.log('✅ Using existing Firebase app');
  }
} catch (error) {
  console.error('❌ Firebase initialization error:', error);
  throw error;
}

// Initialize auth and db with error handling
export const auth = getAuth(app);
export const db = getFirestore(app);

if (__DEV__) {
  console.log('✅ Firebase Auth and Firestore initialized');
}

export default app;

