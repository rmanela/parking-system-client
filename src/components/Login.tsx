import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import './Login.css';

export default function Login() {
  const { signInWithGoogle } = useAuth();

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('שגיאה בהתחברות:', error);
      alert('שגיאה בהתחברות. נסה שוב.');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>🅿️ מערכת חניה חכמה</h1>
        <p className="login-subtitle">התחבר כדי להמשיך</p>
        
        <button 
          className="google-signin-button"
          onClick={handleGoogleSignIn}
        >
          <img 
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" 
            alt="Google logo" 
          />
          <span>התחבר עם Google</span>
        </button>

        <p className="login-info">
          התחברות מאובטחת באמצעות Firebase Authentication
        </p>
      </div>
    </div>
  );
}
