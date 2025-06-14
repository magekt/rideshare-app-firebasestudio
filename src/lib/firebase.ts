
// src/lib/firebase.ts
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

// Firebase configuration is loaded from environment variables
// (e.g., NEXT_PUBLIC_FIREBASE_API_KEY in .env.local).
// Ensure these are correctly set for the application to connect to Firebase.
const firebaseConfigValues = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID, // Optional
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let isFirebaseConfigured = false;

if (
  firebaseConfigValues.apiKey &&
  firebaseConfigValues.authDomain &&
  firebaseConfigValues.projectId
) {
  if (typeof window !== "undefined") { // Ensure Firebase is initialized only on the client-side
    try {
      app = !getApps().length ? initializeApp(firebaseConfigValues) : getApp();
      auth = getAuth(app);
      db = getFirestore(app);
      isFirebaseConfigured = true;
    } catch (error) {
      console.error("Firebase client-side initialization error:", error);
      // isFirebaseConfigured remains false
      // app, auth, db remain null
    }
  }
} else {
  if (typeof window !== "undefined") { // Only show this warning on the client-side
     console.warn(
      "Firebase configuration is missing or incomplete. Client-side Firebase features (like Auth and Firestore) require API Key, Auth Domain, and Project ID to be set in environment variables (e.g., .env.local or Studio project linking)."
    );
  }
}

export { app, auth, db, isFirebaseConfigured, firebaseConfigValues };

