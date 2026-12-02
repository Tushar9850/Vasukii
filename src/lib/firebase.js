// Firebase is only loaded when configured (VITE_FIREBASE_* env vars) and only via dynamic import,
// so the storefront bundle stays small and the site keeps working from the bundled catalogue without it.
import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const env = import.meta.env;
export const firebaseConfigured = Boolean(env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID && env.VITE_FIREBASE_APP_ID);
export const ADMIN_EMAIL = (env.VITE_ADMIN_EMAIL || "").toLowerCase();

const app = firebaseConfigured
  ? getApps()[0] ||
    initializeApp({
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
      appId: env.VITE_FIREBASE_APP_ID,
    })
  : null;

export const db = app ? getFirestore(app) : null;
export const auth = app ? getAuth(app) : null;
export const storage = app && env.VITE_FIREBASE_STORAGE_BUCKET ? getStorage(app) : null;
