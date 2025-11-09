import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Login from './components/pages/Login';
import NearestParking from './components/forms/NearestParking';
import Profile from './components/pages/Profile';
import History from './components/pages/History';
import Payment from './components/pages/Payment';
import BottomNavigation from './components/layout/BottomNavigation';

// רכיב עזר לבדיקת אימות
const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isAuthenticated = localStorage.getItem('user') !== null;
  return isAuthenticated ? <>{children}</> : <Navigate to="/" replace />;
};

// רכיב Layout שמציג את ה-BottomNavigation
const LayoutWithNav: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <>
      {children}
      <BottomNavigation />
    </>
  );
};

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* דף כניסה */}
          <Route path="/" element={<Login />} />
          
          {/* דפים מוגנים עם ניווט */}
          <Route
            path="/navigate"
            element={
              <PrivateRoute>
                <LayoutWithNav>
                  <NearestParking />
                </LayoutWithNav>
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <LayoutWithNav>
                  <Profile />
                </LayoutWithNav>
              </PrivateRoute>
            }
          />
          <Route
            path="/history"
            element={
              <PrivateRoute>
                <LayoutWithNav>
                  <History />
                </LayoutWithNav>
              </PrivateRoute>
            }
          />
          <Route
            path="/payment"
            element={
              <PrivateRoute>
                <LayoutWithNav>
                  <Payment />
                </LayoutWithNav>
              </PrivateRoute>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
