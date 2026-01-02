
import { initializeApp, getApp, getApps } from 'firebase/app';
import { 
  getFirestore, 
  initializeFirestore, 
  persistentLocalCache,
  Firestore
} from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import {
  initializeAuth,
  getReactNativePersistence,
  getAuth,
  Auth,
} from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const firebaseConfig = {
    apiKey: "AIzaSyCnTNuErEVQNChb25rtY7BzlLzdB0XkSqU",
    authDomain: "notesapp-e6cc7.firebaseapp.com",
    projectId: "notesapp-e6cc7",
    storageBucket: "notesapp-e6cc7.appspot.com",
    messagingSenderId: "726031950086",
    appId: "1:726031950086:web:e099e30eec474396407e87"
};

// --- ROBUST SINGLETON INITIALIZATION ---

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

let auth: Auth;
let db: Firestore;
const storage: FirebaseStorage = getStorage(app);

// Platform-specific initialization
if (Platform.OS === 'web') {
  // Web Environment
  auth = getAuth(app);
  db = initializeFirestore(app, {
    localCache: persistentLocalCache(),
  });
} else {
  // React Native Environment
  try {
    // This will be called only once.
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(ReactNativeAsyncStorage),
    });
  } catch (error: any) {
    // In a hot-reload scenario, initializeAuth might be called again.
    // If so, we get the existing instance instead.
    if (error.code === 'auth/already-initialized') {
      auth = getAuth(app);
    } else {
      throw error;
    }
  }
  // On native, getFirestore enables persistence by default.
  db = getFirestore(app);
}

export { auth, db, storage };
