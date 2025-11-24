import React, { useState, useEffect } from 'react';
import { vehiclesAPI, sessionsAPI } from '../services/api';
import './UserArea.css';
import NearestParking from './forms/NearestParking';

// פונקציה לחישוב משך החניה והעלות
function calculateSessionCost(startTime: any, endTime: any, pricePerHour: number) {
  let startDate: Date | null = null;
  let endDate: Date | null = null;
  if (startTime) {
    if (typeof startTime === 'object' && startTime._seconds) {
      startDate = new Date(startTime._seconds * 1000);
    } else if (typeof startTime === 'string') {
      startDate = new Date(startTime);
    }
  }
  if (endTime) {
    if (typeof endTime === 'object' && endTime._seconds) {
      endDate = new Date(endTime._seconds * 1000);
    } else if (typeof endTime === 'string') {
      endDate = new Date(endTime);
    }
  } else {
    endDate = new Date(); // אם אין זמן סיום, נחשב עד עכשיו
  }
  if (!startDate || !endDate || isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return { durationMinutes: 0, totalCost: 0 };
  const durationMs = endDate.getTime() - startDate.getTime();
  const durationMinutes = Math.max(0, Math.round(durationMs / 60000));
  const durationHours = durationMs / (1000 * 60 * 60);
  const totalCost = Math.ceil(durationHours * pricePerHour);
  return { durationMinutes, totalCost };
}

export default function UserArea() {
  // סטייטים
  const { t } = require('react-i18next').useTranslation();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    licensePlate: '',
    manufacturer: '',
    model: '',
    color: '',
  });
  const [activeSession, setActiveSession] = useState<any>(null);
  const [lastSession, setLastSession] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [parkingId, setParkingId] = useState('');
  // callback לקבלת מזהה חניה מ-NearestParking
  const handleParkingFound = (id: string) => {
    setParkingId(id);
  };
  const [sessionLoading, setSessionLoading] = useState(false);
  const [activeSessionTimer, setActiveSessionTimer] = useState<number>(0);

  // הדפסת userId לקונסול לצורך בדיקה
  useEffect(() => {
    import('../firebase/config').then(({ auth }) => {
      console.log('ה-UID שלך:', auth.currentUser?.uid);
    });
  }, []);

  // אפקט לעדכון משך החניה והעלות כל דקה
  useEffect(() => {
    if (!activeSession) return;
    const interval = setInterval(() => {
      setActiveSessionTimer((prev) => prev + 1);
    }, 60000); // כל דקה
    return () => clearInterval(interval);
  }, [activeSession]);

  // Load vehicles, active session, and history on mount
  useEffect(() => {
    loadVehicles();
    fetchActiveSession();
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await sessionsAPI.getHistory();
      if (response && response.data) {
        setHistory(response.data);
      } else {
        setHistory([]);
      }
    } catch (error) {
      setHistory([]);
    }
  };

  const fetchActiveSession = async () => {
    try {
      const response = await require('../services/api').sessionsAPI.getActiveSession();
      if (response && response.data) {
        setActiveSession(response.data);
      } else {
        setActiveSession(null);
      }
    } catch (error) {
      setActiveSession(null);
    }
  };

  const handleStartSession = async (vehicleId: string) => {
    if (!parkingId) {
      alert('נא להזין מזהה חניה');
      return;
    }
    setSessionLoading(true);
    try {
      const response = await require('../services/api').sessionsAPI.startSession(parkingId, vehicleId);
      if (response && response.data) {
        alert('החניה התחילה בהצלחה!');
        fetchActiveSession();
        fetchHistory();
      } else {
        alert('שגיאה בהתחלת חניה');
      }
    } catch (error: any) {
      alert('שגיאה: ' + (error.message || error));
    } finally {
      setSessionLoading(false);
    }
  };

  const handleEndSession = async () => {
    if (!activeSession || (!activeSession.sessionId && !activeSession.id)) {
      alert(t('noActiveParking'));
      return;
    }
    setSessionLoading(true);
    try {
      const sessionId = activeSession.sessionId || activeSession.id;
      const response = await require('../services/api').sessionsAPI.endSession(sessionId);
        if (response && response.data) {
          const cost = response.data.totalCost !== undefined ? response.data.totalCost : (response.data.data && response.data.data.totalCost);
          // ננסה להוציא את זמני ההתחלה והסיום
          let startTime = activeSession && activeSession.startTime;
          let endTime = response.data.endTime || (response.data.data && response.data.data.endTime);
          // המרה לפורמט קריא
          const formatTime = (t: any) => {
            if (!t) return 'לא ידוע';
            if (typeof t === 'object' && t._seconds) return new Date(t._seconds * 1000).toLocaleString();
            if (typeof t === 'string') return new Date(t).toLocaleString();
            return t;
          };
          alert(
            'החניה הסתיימה!\n' +
            'זמן התחלה: ' + formatTime(startTime) + '\n' +
            'זמן סיום: ' + formatTime(endTime) + '\n' +
            'עלות: ₪' + (cost !== undefined ? cost : 'לא ידוע')
          );
          setActiveSession(null);
          fetchHistory();
      } else {
        alert('שגיאה בסיום חניה');
      }
    } catch (error: any) {
      alert('שגיאה: ' + (error.message || error));
    } finally {
      setSessionLoading(false);
    }
  };

  const loadVehicles = async () => {
    try {
      setLoading(true);
      const response = await vehiclesAPI.getVehicles();
      if (response.success) {
        setVehicles(response.data || []);
      }
    } catch (error: any) {
      console.error('שגיאה בטעינת רכבים:', error);
      // אם המשתמש לא קיים במערכת, זה בסדר
      if (error.message.includes('not found')) {
        setVehicles([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newVehicle.licensePlate || !newVehicle.model) {
      alert(t('fillLicenseAndModel'));
      return;
    }

    try {
      const response = await vehiclesAPI.addVehicle(newVehicle);
      if (response.success) {
        alert('הרכב נוסף בהצלחה! ✅');
        setNewVehicle({ licensePlate: '', manufacturer: '', model: '', color: '' });
        setShowAddModal(false); 
        loadVehicles();
      }
    } catch (error: any) {
      console.error('שגיאה בהוספת רכב:', error);
      alert(`שגיאה: ${error.message}`);
    }
  };

  const handleDeleteVehicle = async (vehicleId: string) => {
    if (!window.confirm('בטוח שברצונך למחוק את הרכב?')) return;

    try {
      const response = await vehiclesAPI.deleteVehicle(vehicleId);
      if (response.success) {
        alert('הרכב נמחק בהצלחה');
        loadVehicles();
      }
    } catch (error: any) {
      alert(`שגיאה: ${error.message}`);
    }
  };

  if (loading) {
    return <div className="user-area">טוען...</div>;
  }

  return (
    <div className="user-area">
      <h2>ניהול חניה</h2>
      <p style={{ color: '#666', marginBottom: '24px' }}>בחר רכב, הזן מזהה חניה, והתחל/סיים חניה</p>


      {/* מציאת חניה קרובה */}
      <div style={{ marginBottom: '24px' }}>
        <NearestParking onParkingFound={handleParkingFound} />
        {parkingId && (
          <div style={{ marginTop: '8px', color: '#007bff', fontWeight: 'bold' }}>
            מזהה חניה שנבחר: {parkingId}
          </div>
        )}
      </div>

      {/* כפתור הוספת רכב */}
      <div style={{ marginBottom: '24px' }}>
        <button 
          className="add-vehicle-btn"
          onClick={() => setShowAddModal(true)}
        >
          {t('addNewCar')}
        </button>
      </div>

      {/* Modal להוספת רכב */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{t('newCarTitle')}</h3>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddVehicle}>
              <div className="form-group">
                <label>{t('carNumber')} *</label>
                <input
                  type="text"
                  placeholder={t('carNumberPlaceholder')}
                  value={newVehicle.licensePlate}
                  onChange={(e) => setNewVehicle({ ...newVehicle, licensePlate: e.target.value })}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>{t('manufacturer')}</label>
                  <input
                    type="text"
                    placeholder={t('manufacturer')}
                    value={newVehicle.manufacturer}
                    onChange={(e) => setNewVehicle({ ...newVehicle, manufacturer: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>{t('model')}</label>
                  <input
                    type="text"
                    placeholder={t('model')}
                    value={newVehicle.model}
                    onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>{t('color')}</label>
                <input
                  type="text"
                  placeholder={t('color')}
                  value={newVehicle.color}
                  onChange={(e) => setNewVehicle({ ...newVehicle, color: e.target.value })}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowAddModal(false)}>
                  {t('cancel')}
                </button>
                <button type="submit" className="submit-btn">
                  {t('registerCar')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vehicles List */}
      <div className="vehicles-list">
        <h3>{t('chooseCar')}</h3>
        {vehicles.length === 0 ? (
          <p className="no-vehicles">{t('noCarsAdded')}</p>
        ) : (
          vehicles.map((vehicle) => (
            <div key={vehicle.id} className="vehicle-card">
              <div className="vehicle-info">
                <span className="vehicle-icon">🚗</span>
                <div className="vehicle-details">
                  <span className="vehicle-number">{vehicle.licensePlate}</span>
                  {(vehicle.manufacturer || vehicle.model) && (
                    <span>{vehicle.manufacturer} {vehicle.model}</span>
                  )}
                  {vehicle.color && <span>{t('color')}: {vehicle.color}</span>}
                  {vehicle.isDefault && <span className="default-badge">{t('default')}</span>}
                </div>
              </div>
              <button className="expand-btn">▼</button>
              {/* כפתור התחלת חניה */}
              <button className="start-session-btn" disabled={sessionLoading || !!activeSession} onClick={() => handleStartSession(vehicle.id)}>
                {t('startParking')}
              </button>
            </div>
          ))
        )}
      </div>

      {/* הצגת חניה פעילה וסיום */}
      {activeSession && (
        <div className="active-session">
          <h3>{t('activeParking')}</h3>
          <div>{t('sessionId')}: {activeSession.sessionId || activeSession.id}</div>
          <div>{t('startTime')}: {
            typeof activeSession.startTime === 'object' && activeSession.startTime._seconds
              ? new Date(activeSession.startTime._seconds * 1000).toLocaleString()
              : (typeof activeSession.startTime === 'string' ? new Date(activeSession.startTime).toLocaleString() : activeSession.startTime)
          }</div>
          <div>{t('pricePerHour')}: ₪{activeSession.pricePerHour}</div>
          {(() => {
            const { durationMinutes, totalCost } = calculateSessionCost(activeSession.startTime, null, activeSession.pricePerHour);
            return <>
              <div>{t('parkingDuration')}: {durationMinutes} {t('minutes')}</div>
              <div>{t('totalToPay')}: ₪{totalCost}</div>
            </>;
          })()}
          <button className="end-session-btn" disabled={sessionLoading} onClick={handleEndSession}>
            {t('endParking')}
          </button>
        </div>
      )}


    </div>
  );
}