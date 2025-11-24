import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import './Login.css';

export default function Login() {
    const { t } = useTranslation();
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
        // הרשמה
        await signUpWithEmail(email, password, {
          displayName,
          phone,
          cardNumber,
          cardExpiry,
          cardCVV,
          cardHolderName
        });
      } else {
        // התחברות
        await signInWithEmail(email, password);
      }
    } catch (error: any) {
      setError(error.message || 'שגיאה בהתחברות/הרשמה');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="login-wrapper">
      <div className="login-container">
        <div className="login-card">
          <h1>🅿️ {t('systemTitle')}</h1>
          <p className="login-subtitle">{isSignUp ? t('registerTitle') : t('loginTitle')}</p>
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
              <React.Fragment>
                <div className="form-group">
                  <label>{t('fullName')}</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={t('enterFullName')}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>{t('mobilePhone')}</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder={t('mobilePlaceholder')}
                    required
                    maxLength={10}
                  />
                </div>
                <div className="form-section-title">{t('paymentDetails')}</div>
                <div className="form-group">
                  <label>{t('cardHolderName')}</label>
                  <input
                    type="text"
                    value={cardHolderName}
                    onChange={(e) => setCardHolderName(e.target.value)}
                    placeholder={t('cardHolderPlaceholder')}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>{t('cardNumber')}</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').slice(0, 16))}
                    placeholder={t('cardNumberPlaceholder')}
                    required
                    maxLength={16}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>{t('expiry')}</label>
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
                      placeholder={t('expiryPlaceholder')}
                      required
                      maxLength={5}
                    />
                  </div>
                  <div className="form-group">
                    <label>{t('cvv')}</label>
                    <input
                      type="text"
                      value={cardCVV}
                      onChange={(e) => setCardCVV(e.target.value.replace(/\D/g, '').slice(0, 3))}
                      placeholder={t('cvvPlaceholder')}
                      required
                      maxLength={3}
                    />
                  </div>
                </div>
              </React.Fragment>
            )}
            <div className="form-group">
              <label>{t('emailLabel')}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('emailPlaceholder')}
                required
              />
            </div>
            <div className="form-group">
              <label>{t('passwordLabel')}</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('passwordPlaceholder')}
                required
                minLength={6}
              />
            </div>
            <button 
              type="submit" 
              className="email-signin-button"
              disabled={loading}
            >
              {loading ? t('loading') : (isSignUp ? t('register') : t('signIn'))}
            </button>
          </form>
          <div className="divider">
            <span>{t('or')}</span>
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
            <span>{t('signInWithGoogle')}</span>
          </button>
          <p className="toggle-mode">
            {isSignUp ? t('alreadyRegistered') : t('notRegistered')}
            <button 
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
              }}
              className="toggle-button"
            >
              {isSignUp ? t('signInHere') : t('registerHere')}
            </button>
          </p>
          <p className="login-info">
            {t('secureLogin')}
          </p>
        </div>
      </div>
    </div>
    );
}
  ;