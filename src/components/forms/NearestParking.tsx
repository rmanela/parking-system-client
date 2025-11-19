import React, { useState } from 'react';
import { findNearestParking, testConnection, NearestParkingResult } from '../../services/connectToServer';
import './NearestParking.css';

// ממשק למצב הקומפוננטה
interface NearestParkingState {
  address: string;
  isLoading: boolean;
  error: string | null;
  result: NearestParkingResult | null;
  isServerConnected: boolean | null;
}

interface NearestParkingProps {
  onParkingFound?: (id: string) => void;
}

const NearestParking: React.FC<NearestParkingProps> = ({ onParkingFound }) => {
  const [state, setState] = useState<NearestParkingState>({
    address: '',
    isLoading: false,
    error: null,
    result: null,
    isServerConnected: null
  });

  // פונקציה לקבלת מיקום נוכחי מה-GPS
  const getCurrentLocation = () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    if (!navigator.geolocation) {
      setState(prev => ({ 
        ...prev, 
        isLoading: false,
        error: 'הדפדפן שלך לא תומך בזיהוי מיקום' 
      }));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // המרת קואורדינטות לכתובת באמצעות OpenStreetMap Nominatim
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&accept-language=he`
          );
          const data = await response.json();
          if (data && data.display_name) {
            const address = data.display_name;
            setState(prev => ({ 
              ...prev, 
              address: address,
              isLoading: false 
            }));
            // חיפוש אוטומטי של חניה
            const result = await findNearestParking({ address });
            setState(prev => ({ 
              ...prev, 
              result: result,
              error: null 
            }));
          } else {
            setState(prev => ({ 
              ...prev, 
              isLoading: false,
              error: 'לא הצלחנו לזהות את הכתובת שלך' 
            }));
          }
        } catch (error) {
          console.error('שגיאה בהמרת מיקום:', error);
          setState(prev => ({ 
            ...prev, 
            isLoading: false,
            error: 'שגיאה בהמרת המיקום לכתובת' 
          }));
        }
      },
      (error) => {
        let errorMessage = 'לא הצלחנו לזהות את המיקום שלך';
        
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'עליך לאפשר גישה למיקום בהגדרות הדפדפן';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'המיקום לא זמין כרגע';
            break;
          case error.TIMEOUT:
            errorMessage = 'זיהוי המיקום לקח יותר מדי זמן';
            break;
        }
        
        setState(prev => ({ 
          ...prev, 
          isLoading: false,
          error: errorMessage 
        }));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  // פונקציה לבדיקת זמינות חניה - פשוט true/false
  const getParkingAvailability = (parkingData: any): boolean => {
    // נחפש את השדה הנכון שמגיע מהשרת - יכול להיות עם רווח או עם קו תחתון
    const availabilityFields = [
      parkingData?.['מקומות פנויים'],  // עם רווח - כמו שהשרת מחזיר
      parkingData?.מקומות_פנויים,      // עם קו תחתון
      parkingData?.available,
      parkingData?.זמינות_עכשיו
    ];
    
    console.log('🔍 דיבוג זמינות מפורט:', {
      parkingData,
      'מקומות פנויים (רווח)': parkingData?.['מקומות פנויים'],
      'מקומות_פנויים (קו_תחתון)': parkingData?.מקומות_פנויים,
      'available': parkingData?.available,
      'זמינות_עכשיו': parkingData?.זמינות_עכשיו,
      'כל השדות': Object.keys(parkingData || {}),
      availabilityFields
    });
    
    // נחפש את הערך הראשון שקיים ותקין
    for (const value of availabilityFields) {
      if (value !== undefined && value !== null) {
        console.log(`✅ נמצא ערך זמינות: ${value} (סוג: ${typeof value})`);
        
        // אם זה boolean - נחזיר אותו כמו שהוא  
        if (typeof value === 'boolean') {
          return value;
        }
        
        // אם זה מספר - נבדוק אם יש יותר מ-0 מקומות
        if (typeof value === 'number') {
          return value > 0;
        }
        
        // אם זה string - נבדוק אם זה "true"
        if (typeof value === 'string') {
          return value.toLowerCase() === 'true';
        }
      }
    }
    
    console.log('❌ לא נמצא ערך זמינות תקין - מחזיר false');
    // ברירת מחדל - false
    return false;
  };

  // פונקציה לבדיקת חיבור לשרת
  const checkServerConnection = async () => {
    try {
      const connected = await testConnection();
      setState(prev => ({ ...prev, isServerConnected: connected }));
      
      if (connected) {
        console.log('✅ חיבור לשרת הצליח');
      } else {
        console.log('❌ חיבור לשרת נכשל');
      }
    } catch (error) {
      setState(prev => ({ ...prev, isServerConnected: false }));
      console.error('שגיאה בבדיקת חיבור:', error);
    }
  };

  // פונקציה לחיפוש חניה קרובה
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!state.address.trim()) {
      setState(prev => ({ ...prev, error: 'אנא הזן כתובת' }));
      return;
    }

    setState(prev => ({ 
      ...prev, 
      isLoading: true, 
      error: null, 
      result: null 
    }));

    try {
      const result = await findNearestParking({ address: state.address });
      
      // דיבוג מפורט של מה שחוזר מהשרת
      console.log('================== דיבוג תשובה מהשרת ==================');
      console.log('1. התשובה המלאה:', result);
      console.log('2. סוג התשובה:', typeof result);
      console.log('3. האם result קיים:', !!result);
      console.log('4. result.success:', result?.success);
      console.log('5. result.message:', result?.message);
      
      if (result) {
        console.log('6. מפתחות ברמה הראשונה:', Object.keys(result));
        console.log('7. result.data קיים:', !!result.data);
        
        if (result.data) {
          console.log('8. מפתחות ב-result.data:', Object.keys(result.data));
          console.log('9. result.data.nearest קיים:', !!result.data.nearest);
          
          if (result.data.nearest) {
            console.log('10. מפתחות ב-result.data.nearest:', Object.keys(result.data.nearest));
            console.log('11. נתוני החניה המלאים:', JSON.stringify(result.data.nearest, null, 2));
            
            // בדיקת שדות ספציפיים
            const parkingData = result.data.nearest;
            
            console.log('12. בדיקת שדות זמינות:');
            console.log('   - מקומות_פנויים:', parkingData['מקומות פנויים']);
            console.log('   - available:', parkingData.available);
            console.log('   - זמינות_עכשיו:', parkingData.זמינות_עכשיו);
            
            console.log('13. בדיקת שדות תשלום:');
            console.log('   - מחיר:', parkingData.מחיר);
            console.log('   - עלות_לשעה:', parkingData.עלות_לשעה);
            console.log('   - סוג_תשלום:', parkingData['סוג_תשלום']);
            
            console.log('14. בדיקת שדות מיקום:');
            console.log('   - כתובת:', parkingData.כתובת);
            console.log('   - lat:', parkingData.lat);
            console.log('   - lng:', parkingData.lng);
          } else {
            console.log('❌ result.data.nearest לא קיים או ריק');
          }
        } else {
          console.log('❌ result.data לא קיים');
        }
      } else {
        console.log('❌ result לא קיים בכלל');
      }
      console.log('=======================================================');
      
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        result: result,
        error: null 
      }));
      // אם נמצא id של חניה קרובה, נעדכן את ההורה
      if (result && result.data && result.data.nearest && result.data.nearest.id && onParkingFound) {
        onParkingFound(result.data.nearest.id);
      }
    } catch (error: any) {
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: error.message || 'שגיאה לא צפויה' 
      }));
    }
  };

  // פונקציה לעדכון הכתובת
  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setState(prev => ({ ...prev, address: e.target.value }));
  };

  // פונקציה לניקוי התוצאות
  const clearResults = () => {
    setState(prev => ({ 
      ...prev, 
      result: null, 
      error: null, 
      address: '' 
    }));
  };

  return (
    <div className="nearest-parking-container">
      <div className="nearest-parking-card">
        <div className="header">
          <h1 className="title">🅿️ מציאת חניה קרובה</h1>
          <p className="subtitle">הזן את הכתובת שלך ונמצא לך את החניה הקרובה ביותר</p>
        </div>

        {/* בדיקת חיבור לשרת */}
        <div className="connection-status">
          <button 
            onClick={checkServerConnection}
            className="connection-test-btn"
          >
            🔄 בדוק חיבור לשרת
          </button>
          
          {state.isServerConnected !== null && (
            <div className={`connection-indicator ${state.isServerConnected ? 'connected' : 'disconnected'}`}>
              {state.isServerConnected ? (
                <span>✅ מחובר לשרת</span>
              ) : (
                <span>❌ אין חיבור לשרת</span>
              )}
            </div>
          )}
        </div>

        {/* טופס חיפוש */}
        <form onSubmit={handleSearch} className="search-form">
          <div className="input-group">
            <label htmlFor="address" className="input-label">
              📍 כתובת
            </label>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input
                id="address"
                onChange={handleAddressChange}
                placeholder="לדוגמה: דיזנגוף 1, תל אביב"
                className="address-input"
                disabled={state.isLoading}
                style={{ flex: 1 }}
              />
              <button
                type="button"
                onClick={getCurrentLocation}
                disabled={state.isLoading}
                className="location-btn"
                title="מצא את המיקום שלי"
              >
                📍 המיקום שלי
              </button>
            </div>
          </div>

          <div className="button-group">
            <button 
              type="submit" 
              disabled={state.isLoading || !state.address.trim()}
              className="search-btn"
            >
              {state.isLoading ? (
                <>
                  <span className="spinner"></span>
                  מחפש...
                </>
              ) : (
                <>
                  🔍 חפש חניה
                </>
              )}
            </button>

            {(state.result || state.error) && (
              <button 
                type="button"
                onClick={clearResults}
                className="clear-btn"
              >
                🗑️ נקה
              </button>
            )}
          </div>
        </form>

        {/* הצגת שגיאות */}
        {state.error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            <span>{state.error}</span>
          </div>
        )}

        {/* הצגת תוצאות */}
        {state.result && (
          <div className="result-card">
            <div className="result-header">
              <h3>🎯 מצאנו חניה מושלמת בשבילך!</h3>
              <p className="result-subtitle">הנה כל הפרטים שתצטרכי</p>
            </div>
            
            {state.result.data?.nearest ? (
              <div className="parking-details">
                


                {/* מידע בסיסי */}
                <div className="section basic-info">
                  <h4 className="section-title">📍 מידע בסיסי</h4>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <span className="detail-icon">🆔</span>
                      <span className="detail-label">מזהה חניה:</span>
                      <span className="detail-value">{state.result.data.nearest.id}</span>
                    </div>
                    
                    <div className="detail-item">
                      <span className="detail-icon">🏠</span>
                      <span className="detail-label">כתובת:</span>
                      <span className="detail-value">{state.result.data.nearest.כתובת || 'לא זמין'}</span>
                    </div>
                    
                    <div className="detail-item">
                      <span className="detail-icon">📍</span>
                      <span className="detail-label">קואורדינטות:</span>
                      <span className="detail-value coordinate">
                        {state.result.data.nearest.lat.toFixed(6)}, {state.result.data.nearest.lng.toFixed(6)}
                      </span>
                    </div>
                  </div>
                </div>



                {/* מרחק וזמן */}
                <div className="section distance-time">
                  <h4 className="section-title">🚗 מרחק וזמן נסיעה</h4>
                  <div className="detail-grid">
                    <div className="detail-item highlight">
                      <span className="detail-icon">📏</span>
                      <span className="detail-label">מרחק נסיעה:</span>
                      <span className="detail-value distance">{state.result.data.nearest.מרחק_נסיעה_במטרים || state.result.data.nearest['מרחק נסיעה'] || 'לא זמין'} מטרים</span>
                    </div>
                    
                    <div className="detail-item highlight">
                      <span className="detail-icon">⏱️</span>
                      <span className="detail-label">זמן נסיעה:</span>
                      <span className="detail-value time">{state.result.data.nearest.זמן_נסיעה_בדקות || state.result.data.nearest['זמן נסיעה'] || 'לא זמין'} דקות</span>
                    </div>
                  </div>
                </div>

                {/* תשלום */}
                <div className="section payment">
                  <h4 className="section-title">💳 פרטי תשלום</h4>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <span className="detail-icon">💰</span>
                      <span className="detail-label">סוג תשלום:</span>
                      <span className="detail-value">{state.result.data.nearest['סוג תשלום'] || state.result.data.nearest.סוג_תשלום || state.result.data.nearest.אמצעי_תשלום || 'לא צוין'}</span>
                    </div>
                    
                    <div className="detail-item">
                      <span className="detail-icon">🏷️</span>
                      <span className="detail-label">מחיר לשעה:</span>
                      <span className="detail-value price">₪{state.result.data.nearest.מחיר || state.result.data.nearest.עלות_לשעה || 'לא צוין'}</span>
                    </div>
                  </div>
                </div>


              </div>
            ) : (
              <div className="error-message">
                <span className="error-icon">⚠️</span>
                <span>לא נמצאו נתוני חניה בתשובה מהשרת</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default NearestParking;