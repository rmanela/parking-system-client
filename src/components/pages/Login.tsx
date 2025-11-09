import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

interface LoginFormData {
  email: string;
  password: string;
}

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // ווידוא שדות
    if (!formData.email || !formData.password) {
      setError('נא למלא את כל השדות');
      return;
    }

    setIsLoading(true);

    try {
      // כאן תוסיפי את הקריאה לשרת לאימות
      // לבינתיים - סימולציה
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // שמירת פרטי משתמש ב-localStorage (לבינתיים)
      localStorage.setItem('user', JSON.stringify({ 
        email: formData.email,
        name: formData.email.split('@')[0]
      }));
      
      // מעבר לדף הראשי
      navigate('/navigate');
    } catch (err) {
      setError('שגיאה בהתחברות. אנא נסה שנית.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo">🅿️</div>
          <h1>מערכת ניהול חניות</h1>
          <p>ברוכים הבאים</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">דוא"ל</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="example@email.com"
              disabled={isLoading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">סיסמה</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="הזן סיסמה"
              disabled={isLoading}
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button 
            type="submit" 
            className="login-button"
            disabled={isLoading}
          >
            {isLoading ? 'מתחבר...' : 'התחבר'}
          </button>
        </form>

        <div className="login-footer">
          <a href="#" className="forgot-password">שכחת סיסמה?</a>
          <div className="signup-link">
            אין לך חשבון? <a href="#">הירשם כעת</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
