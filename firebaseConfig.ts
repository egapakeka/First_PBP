// firebaseConfig.ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDjbsTobaBSKGAZTa2b710dA-2piiRMKq4",
  authDomain: "chatapp-af35d.firebaseapp.com",
  projectId: "chatapp-af35d",
  storageBucket: "chatapp-af35d.firebasestorage.app",
  messagingSenderId: "682929976108",
  appId: "1:682929976108:web:1ab46ce6957ea960a53289",
  measurementId: "G-NG5ND8EBT3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;