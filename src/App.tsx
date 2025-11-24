import { useEffect } from 'react';
import './i18n';
import { useTranslation } from 'react-i18next';
import { getAuth } from 'firebase/auth';
import React from 'react';
import './App.css';
import './modern-theme.css';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import NearestParking from './components/forms/NearestParking';
import UserArea from './components/UserArea';
import PersonalArea from './components/PersonalArea';

import { useState } from 'react';
function AppContent() {
  const { currentUser, signOut } = useAuth();
  const [page, setPage] = useState<'user' | 'personal'>('user');
  const { t, i18n } = useTranslation();

  if (!currentUser) {
    return <Login />;
  }

  return (
    <div className="App">
      <div style={{ 
        padding: '15px 20px', 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <strong style={{ fontSize: '18px' }}>🅿️ {t('appTitle')}</strong>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>
            {t('hello')}, {currentUser.displayName || currentUser.email}!
          </div>
        </div>
        <button 
          onClick={signOut}
          style={{
              padding: '8px 20px',
              background: 'white',
              color: '#667eea',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            {t('logout')}
          </button>
      </div>
      <nav style={{ display: 'flex', justifyContent: 'center', gap: 16, margin: 24 }}>
        <button onClick={() => setPage('user')} style={{ fontWeight: page==='user' ? 'bold' : undefined }}>{t('parkingManagement')}</button>
        <button onClick={() => setPage('personal')} style={{ fontWeight: page==='personal' ? 'bold' : undefined }}>{t('personalArea')}</button>
      </nav>
      {/* דוגמה לבחירת שפה */}
      <div style={{ textAlign: 'center', marginBottom: 16 }}>
        <select value={i18n.language} onChange={e => i18n.changeLanguage(e.target.value)}>
          <option value="en-US">English (US)</option>
          <option value="en-GB">English (UK)</option>
          <option value="es">Español</option>
          <option value="fr">Français</option>
          <option value="he">עברית</option>
          <option value="ru">Русский</option>
        </select>
      </div>
      {page === 'user' ? <UserArea /> : <PersonalArea />}
    </div>
  );
}

function App() {
  useEffect(() => {
    const auth = getAuth();
    if (auth.currentUser) {
      auth.currentUser.getIdToken(true).then((idToken) => {
        console.log('הטוקן שלך:', idToken);
      });
    } else {
      console.log('לא מחובר משתמש. התחבר כדי לקבל טוקן.');
    }
  }, []);
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
