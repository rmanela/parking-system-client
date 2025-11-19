import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase/config';
import { userAPI } from '../services/api';

interface UserDetails {
  displayName: string;
  phone: string;
  cardNumber: string;
  cardExpiry: string;
  cardCVV: string;
  cardHolderName: string;
}

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, userDetails: UserDetails) => Promise<void>;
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
      
      // יצירת פרופיל בשרת אם זו התחברות ראשונה
      const token = await result.user.getIdToken();
      
      // בדיקה אם המשתמש כבר קיים, אם לא - יוצר פרופיל
      const checkResponse = await fetch('http://localhost:3000/api/users/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (checkResponse.status === 404) {
        // משתמש חדש - יצירת פרופיל
        await fetch('http://localhost:3000/api/users', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            name: result.user.displayName || 'משתמש',
            email: result.user.email || '',
            phone: '',
            paymentMethods: []
          })
        });
      }
      
      console.log('✅ התחברות הצליחה:', result.user.email);
    } catch (error: any) {
      console.error('❌ שגיאה בהתחברות:', error.message);
      throw error;
    }
  };

  // התחברות עם Email/Password
  const signInWithEmail = async (email: string, password: string) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      console.log('✅ התחברות הצליחה:', result.user.email);
    } catch (error: any) {
      console.error('❌ שגיאה בהתחברות:', error.message);
      throw error;
    }
  };

  // הרשמה עם Email/Password
  const signUpWithEmail = async (email: string, password: string, userDetails: UserDetails) => {
    try {
      // שלב 1: יצירת משתמש ב-Firebase Auth
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // שלב 2: עדכון שם המשתמש ב-Firebase Auth
      if (userDetails.displayName) {
        await updateProfile(result.user, { displayName: userDetails.displayName });
      }
      
      // שלב 3: קבלת Token
      const token = await result.user.getIdToken();
      
      // שלב 4: יצירת פרופיל משתמש בשרת (Firestore)
      const response = await fetch('http://localhost:3000/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: userDetails.displayName,
          email: email,
          phone: userDetails.phone,
          paymentMethods: [{
            type: 'credit_card',
            last4Digits: userDetails.cardNumber.slice(-4),
            cardHolderName: userDetails.cardHolderName,
            expiryDate: userDetails.cardExpiry,
            isDefault: true
          }]
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to create user profile');
      }
      
      console.log('✅ הרשמה הצליחה:', result.user.email);
    } catch (error: any) {
      console.error('❌ שגיאה בהרשמה:', error.message);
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
    signInWithEmail,
    signUpWithEmail,
    signOut,
    getToken
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
