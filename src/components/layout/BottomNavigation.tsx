import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './BottomNavigation.css';

const BottomNavigation: React.FC = () => {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bottom-navigation">
      <Link 
        to="/navigate" 
        className={`nav-item ${isActive('/navigate') ? 'active' : ''}`}
      >
        <div className="nav-icon">🗺️</div>
        <span className="nav-label">ניווט לחניה</span>
      </Link>

      <Link 
        to="/profile" 
        className={`nav-item ${isActive('/profile') ? 'active' : ''}`}
      >
        <div className="nav-icon">👤</div>
        <span className="nav-label">אזור אישי</span>
      </Link>

      <Link 
        to="/history" 
        className={`nav-item ${isActive('/history') ? 'active' : ''}`}
      >
        <div className="nav-icon">📋</div>
        <span className="nav-label">היסטוריה</span>
      </Link>

      <Link 
        to="/payment" 
        className={`nav-item ${isActive('/payment') ? 'active' : ''}`}
      >
        <div className="nav-icon">💳</div>
        <span className="nav-label">תשלום</span>
      </Link>
    </nav>
  );
};

export default BottomNavigation;
