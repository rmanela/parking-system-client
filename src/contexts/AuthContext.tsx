import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User,
  signInWithPopup, 
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase/config';

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  getToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // התחברות עם Google
  const signInWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      console.log('✅ התחברות הצליחה:', result.user.email);
    } catch (error: any) {
      console.error('❌ שגיאה בהתחברות:', error.message);
      throw error;
    }
  };

  // התנתקות
  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      console.log('👋 התנתקות הצליחה');
    } catch (error: any) {
      console.error('❌ שגיאה בהתנתקות:', error.message);
      throw error;
    }
  };

  // קבלת Token לשליחה לשרת
  const getToken = async (): Promise<string | null> => {
    if (!currentUser) return null;
    try {
      const token = await currentUser.getIdToken();
      return token;
    } catch (error) {
      console.error('❌ שגיאה בקבלת Token:', error);
      return null;
    }
  };

  // האזנה לשינויים במצב ההתחברות
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
      if (user) {
        console.log('👤 משתמש מחובר:', user.email);
      } else {
        console.log('👤 אין משתמש מחובר');
      }
    });

    return unsubscribe;
  }, []);

  const value: AuthContextType = {
    currentUser,
    loading,
    signInWithGoogle,
    signOut,
    getToken
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
