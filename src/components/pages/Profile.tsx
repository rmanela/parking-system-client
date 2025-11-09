import React, { useState, useEffect } from 'react';
import './Profile.css';

interface UserProfile {
  name: string;
  email: string;
  phone?: string;
  carNumber?: string;
}

const Profile: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    email: '',
    phone: '',
    carNumber: ''
  });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    // טעינת פרטי המשתמש מ-localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      const user = JSON.parse(userData);
      setProfile({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        carNumber: user.carNumber || ''
      });
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = () => {
    // שמירת השינויים
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    const updatedUser = { ...currentUser, ...profile };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setIsEditing(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="profile-avatar">
          {profile.name.charAt(0).toUpperCase() || '👤'}
        </div>
        <h1>האזור האישי שלי</h1>
      </div>

      <div className="profile-content">
        <div className="profile-section">
          <h2>פרטים אישיים</h2>
          
          <div className="profile-field">
            <label>שם מלא</label>
            {isEditing ? (
              <input
                type="text"
                name="name"
                value={profile.name}
                onChange={handleChange}
              />
            ) : (
              <p>{profile.name || 'לא הוזן'}</p>
            )}
          </div>

          <div className="profile-field">
            <label>דוא"ל</label>
            <p>{profile.email}</p>
          </div>

          <div className="profile-field">
            <label>טלפון</label>
            {isEditing ? (
              <input
                type="tel"
                name="phone"
                value={profile.phone}
                onChange={handleChange}
                placeholder="05X-XXXXXXX"
              />
            ) : (
              <p>{profile.phone || 'לא הוזן'}</p>
            )}
          </div>

          <div className="profile-field">
            <label>מספר רכב</label>
            {isEditing ? (
              <input
                type="text"
                name="carNumber"
                value={profile.carNumber}
                onChange={handleChange}
                placeholder="XX-XXX-XX"
              />
            ) : (
              <p>{profile.carNumber || 'לא הוזן'}</p>
            )}
          </div>

          <div className="profile-actions">
            {isEditing ? (
              <>
                <button onClick={handleSave} className="save-button">
                  שמור שינויים
                </button>
                <button 
                  onClick={() => setIsEditing(false)} 
                  className="cancel-button"
                >
                  ביטול
                </button>
              </>
            ) : (
              <button 
                onClick={() => setIsEditing(true)} 
                className="edit-button"
              >
                ערוך פרטים
              </button>
            )}
          </div>
        </div>

        <div className="profile-section">
          <h2>הגדרות</h2>
          <div className="settings-list">
            <div className="setting-item">
              <span>🔔 התראות</span>
              <label className="toggle">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-item">
              <span>📍 שיתוף מיקום</span>
              <label className="toggle">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>
          </div>
        </div>

        <button onClick={handleLogout} className="logout-button">
          יציאה מהמערכת
        </button>
      </div>
    </div>
  );
};

export default Profile;
