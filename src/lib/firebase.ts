import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

import { initializeFirestore } from 'firebase/firestore';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Enable experimental settings for better reliability in restricted environments (like iframes)
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
}, firebaseConfig.firestoreDatabaseId);

// Test connection
import { doc, getDocFromServer } from 'firebase/firestore';
const testConnection = async () => {
  try {
    // Attempt a direct server fetch to bypass cache and test connectivity
    await getDocFromServer(doc(db, '_health_', 'connectivity'));
    console.log('Firestore connectivity test initiated');
  } catch (error: any) {
    console.error('Firestore connectivity test failed:', error.message);
  }
};
testConnection();
