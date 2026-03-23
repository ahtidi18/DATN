import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// In AI Studio, firebase-applet-config.json is automatically generated after set_up_firebase
// We'll try to import it, but provide a fallback for initial development if needed.
// Note: The actual provisioning might still be in progress.
let firebaseConfig = {};
try {
  // @ts-ignore
  import config from '../firebase-applet-config.json';
  firebaseConfig = config;
} catch (e) {
  console.warn("Firebase config not found. Please ensure set_up_firebase was successful.");
}

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
// @ts-ignore
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

export default app;
