import React from 'react';
import './App.css';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import NearestParking from './components/forms/NearestParking';
import UserArea from './components/UserArea';

function AppContent() {
  const { currentUser, signOut } = useAuth();

  // If not logged in, show login screen
  if (!currentUser) {
    return <Login />;
  }

  // If logged in, show the main app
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
          <strong style={{ fontSize: '18px' }}>🅿️ מערכת חניה חכמה</strong>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>
            שלום, {currentUser.displayName || currentUser.email}!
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
          התנתק
        </button>
      </div>
      
      <UserArea />
      <NearestParking />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
