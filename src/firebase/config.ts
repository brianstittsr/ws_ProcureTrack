import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getAnalytics } from 'firebase/analytics';

// Check if Firebase environment variables are configured
const isFirebaseConfigured = () => {
  return !!(
    process.env.REACT_APP_FIREBASE_API_KEY &&
    process.env.REACT_APP_FIREBASE_AUTH_DOMAIN &&
    process.env.REACT_APP_FIREBASE_PROJECT_ID &&
    process.env.REACT_APP_FIREBASE_STORAGE_BUCKET &&
    process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID &&
    process.env.REACT_APP_FIREBASE_APP_ID
  );
};

// Default demo configuration for development
const defaultConfig = {
  apiKey: "demo-api-key",
  authDomain: "demo-project.firebaseapp.com",
  projectId: "demo-project",
  storageBucket: "demo-project.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:demo123456789",
  measurementId: "G-DEMO123456"
};

const firebaseConfig = isFirebaseConfigured() ? {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID
} : defaultConfig;

// Initialize Firebase
let app: any;
let db: any;
let auth: any;
let analytics: any;

try {
  app = initializeApp(firebaseConfig);
  
  if (isFirebaseConfigured()) {
    // Initialize Firebase services only if properly configured
    db = getFirestore(app);
    auth = getAuth(app);
    analytics = getAnalytics(app);
  } else {
    // Mock services for demo mode
    console.warn('Firebase not configured. Running in demo mode. Please set up your Firebase environment variables.');
    db = null;
    auth = null;
    analytics = null;
  }
} catch (error) {
  console.error('Firebase initialization error:', error);
  // Fallback to null services
  db = null;
  auth = null;
  analytics = null;
}

export { db, auth, analytics };

export default app;
