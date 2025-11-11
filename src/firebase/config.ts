import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDuYP7Sppfx_D7FKgJuecN6AsraT-IW6aU",
  authDomain: "easypark-76405.firebaseapp.com",
  projectId: "easypark-76405",
  storageBucket: "easypark-76405.firebasestorage.app",
  messagingSenderId: "974354022621",
  appId: "1:974354022621:web:bea285e3bd96c77bcf1b34",
  measurementId: "G-JGV6SBKGFV"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account' // תמיד יבקש לבחור חשבון
});
