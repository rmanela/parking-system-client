import React, { useState, useEffect } from 'react';
import './History.css';

interface ParkingSession {
  id: string;
  address: string;
  date: string;
  duration: string;
  cost: number;
  status: 'completed' | 'active';
}

const History: React.FC = () => {
  const [sessions, setSessions] = useState<ParkingSession[]>([]);
  const [filter, setFilter] = useState<'all' | 'completed' | 'active'>('all');

  useEffect(() => {
    // טעינת היסטוריה מהשרת או מ-localStorage
    // לבינתיים - נתונים לדוגמה
    const mockData: ParkingSession[] = [
      {
        id: '1',
        address: 'רחוב הרצל 45, תל אביב',
        date: '2025-11-08 14:30',
        duration: '2 שעות',
        cost: 20,
        status: 'completed'
      },
      {
        id: '2',
        address: 'דיזנגוף 123, תל אביב',
        date: '2025-11-07 10:15',
        duration: '3 שעות',
        cost: 30,
        status: 'completed'
      },
      {
        id: '3',
        address: 'רוטשילד 50, תל אביב',
        date: '2025-11-06 16:00',
        duration: '1 שעה',
        cost: 10,
        status: 'completed'
      }
    ];
    setSessions(mockData);
  }, []);

  const filteredSessions = sessions.filter(session => {
    if (filter === 'all') return true;
    return session.status === filter;
  });

  const totalSpent = sessions
    .filter(s => s.status === 'completed')
    .reduce((sum, s) => sum + s.cost, 0);

  return (
    <div className="history-container">
      <div className="history-header">
        <h1>היסטוריית חניות</h1>
        <div className="stats-card">
          <div className="stat">
            <span className="stat-label">סה"כ חניות</span>
            <span className="stat-value">{sessions.length}</span>
          </div>
          <div className="stat">
            <span className="stat-label">סה"כ הוצאות</span>
            <span className="stat-value">₪{totalSpent}</span>
          </div>
        </div>
      </div>

      <div className="filter-buttons">
        <button
          className={filter === 'all' ? 'active' : ''}
          onClick={() => setFilter('all')}
        >
          הכל
        </button>
        <button
          className={filter === 'completed' ? 'active' : ''}
          onClick={() => setFilter('completed')}
        >
          הושלמו
        </button>
        <button
          className={filter === 'active' ? 'active' : ''}
          onClick={() => setFilter('active')}
        >
          פעילות
        </button>
      </div>

      <div className="sessions-list">
        {filteredSessions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <p>אין היסטוריית חניות עדיין</p>
          </div>
        ) : (
          filteredSessions.map(session => (
            <div key={session.id} className="session-card">
              <div className="session-header">
                <div className="session-icon">
                  {session.status === 'active' ? '🟢' : '📍'}
                </div>
                <div className="session-info">
                  <h3>{session.address}</h3>
                  <p className="session-date">{session.date}</p>
                </div>
                <div className={`session-status ${session.status}`}>
                  {session.status === 'active' ? 'פעיל' : 'הושלם'}
                </div>
              </div>
              <div className="session-details">
                <div className="detail">
                  <span className="detail-icon">⏱️</span>
                  <span>{session.duration}</span>
                </div>
                <div className="detail">
                  <span className="detail-icon">💰</span>
                  <span>₪{session.cost}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default History;
