import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './Login.css';

export default function Login() {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  
  // פרטים נוספים להרשמה
  const [phone, setPhone] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [cardHolderName, setCardHolderName] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      setError('');
      setLoading(true);
      await signInWithGoogle();
    } catch (error: any) {
      console.error('שגיאה בהתחברות:', error);
      setError('שגיאה בהתחברות עם Google. נסה שוב.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        // בדיקת תקינות כרטיס אשראי
        if (cardNumber.length !== 16) {
          setError('מספר כרטיס אשראי חייב להכיל 16 ספרות');
          setLoading(false);
          return;
        }
        if (cardCVV.length !== 3) {
          setError('CVV חייב להכיל 3 ספרות');
          setLoading(false);
          return;
        }
        
        await signUpWithEmail(email, password, {
          displayName,
          phone,
          cardNumber,
          cardExpiry,
          cardCVV,
          cardHolderName
        });
      } else {
        await signInWithEmail(email, password);
      }
    } catch (error: any) {
      console.error('שגיאה:', error);
      
      // תרגום שגיאות Firebase לעברית
      const errorMessages: { [key: string]: string } = {
        'auth/email-already-in-use': 'האימייל כבר רשום במערכת',
        'auth/invalid-email': 'כתובת אימייל לא תקינה',
        'auth/weak-password': 'הסיסמה חלשה מדי (לפחות 6 תווים)',
        'auth/user-not-found': 'משתמש לא קיים במערכת',
        'auth/wrong-password': 'סיסמה שגויה',
        'auth/too-many-requests': 'יותר מדי ניסיונות. נסה שוב מאוחר יותר',
        'auth/invalid-credential': 'פרטי התחברות שגויים'
      };
      
      setError(errorMessages[error.code] || error.message || 'שגיאה בהתחברות');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>🅿️ מערכת חניה חכמה</h1>
        <p className="login-subtitle">
          {isSignUp ? 'הרשמה למערכת' : 'התחבר כדי להמשיך'}
        </p>
        
        {error && (
          <div className="error-message" style={{
            background: '#fee',
            color: '#c33',
            padding: '10px',
            borderRadius: '6px',
            marginBottom: '15px',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        {/* Email/Password Form */}
        <form onSubmit={handleEmailSubmit} className="email-form">
          {isSignUp && (
            <>
              <div className="form-group">
                <label>שם מלא</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="הזן שם מלא"
                  required
                />
              </div>

              <div className="form-group">
                <label>טלפון נייד</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="05X-XXXXXXX"
                  required
                  maxLength={10}
                />
              </div>

              <div className="form-section-title">פרטי תשלום</div>

              <div className="form-group">
                <label>שם בעל הכרטיס</label>
                <input
                  type="text"
                  value={cardHolderName}
                  onChange={(e) => setCardHolderName(e.target.value)}
                  placeholder="שם כפי שמופיע בכרטיס"
                  required
                />
              </div>

              <div className="form-group">
                <label>מספר כרטיס אשראי</label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                  placeholder="0000 0000 0000 0000"
                  required
                  maxLength={16}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>תוקף</label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => {
                      let value = e.target.value.replace(/\D/g, '');
                      if (value.length >= 2) {
                        value = value.slice(0, 2) + '/' + value.slice(2, 4);
                      }
                      setCardExpiry(value);
                    }}
                    placeholder="MM/YY"
                    required
                    maxLength={5}
                  />
                </div>

                <div className="form-group">
                  <label>CVV</label>
                  <input
                    type="text"
                    value={cardCVV}
                    onChange={(e) => setCardCVV(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    placeholder="123"
                    required
                    maxLength={3}
                  />
                </div>
              </div>
            </>
          )}
          
          <div className="form-group">
            <label>אימייל</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label>סיסמה</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="לפחות 6 תווים"
              required
              minLength={6}
            />
          </div>כאן

          <button 
            type="submit" 
            className="email-signin-button"
            disabled={loading}
          >
            {loading ? 'מתחבר...' : (isSignUp ? 'הרשם' : 'התחבר')}
          </button>
        </form>

        <div className="divider">
          <span>או</span>
        </div>
        
        <button 
          className="google-signin-button"
          onClick={handleGoogleSignIn}
          disabled={loading}
        >
          <img 
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" 
            alt="Google logo" 
          />
          <span>התחבר עם Google</span>
        </button>

        <p className="toggle-mode">
          {isSignUp ? 'כבר רשום? ' : 'עדיין לא רשום? '}
          <button 
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            className="toggle-button"
          >
            {isSignUp ? 'התחבר כאן' : 'הרשם כאן'}
          </button>
        </p>

        <p className="login-info">
          התחברות מאובטחת באמצעות Firebase Authentication
        </p>
      </div>
    </div>
  );
}
