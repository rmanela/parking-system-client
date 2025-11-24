import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();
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
        error: t('browserNoLocation')
      }));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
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
              error: t('locationNotFound')
            }));
          }
        } catch (error) {
          setState(prev => ({
            ...prev,
            isLoading: false,
            error: t('locationConvertError')
          }));
        }
      },
      (error) => {
        let errorMessage = t('locationDetectFailed');
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = t('locationPermissionDenied');
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = t('locationUnavailable');
            break;
          case error.TIMEOUT:
            errorMessage = t('locationTimeout');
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

  // פונקציה לעדכון הכתובת
  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setState(prev => ({ ...prev, address: e.target.value }));
  };

  // פונקציה לניקוי התוצאות
  const clearResults = () => {
    setState(prev => ({ ...prev, result: null, error: null, address: '' }));
  };

  // פונקציה לבדיקת חיבור לשרת
  const checkServerConnection = async () => {
    try {
      const connected = await testConnection();
      setState(prev => ({ ...prev, isServerConnected: connected }));
    } catch (error) {
      setState(prev => ({ ...prev, isServerConnected: false }));
    }
  };

  // פונקציה לחיפוש חניה קרובה
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.address.trim()) {
      setState(prev => ({ ...prev, error: t('enterAddress') }));
      return;
    }
    setState(prev => ({ ...prev, isLoading: true, error: null, result: null }));
    try {
      const result = await findNearestParking({ address: state.address });
      setState(prev => ({ ...prev, isLoading: false, result: result, error: null }));
      if (result && result.data && result.data.nearest && result.data.nearest.id && onParkingFound) {
        onParkingFound(result.data.nearest.id);
      }
    } catch (error: any) {
      setState(prev => ({ ...prev, isLoading: false, error: error.message || t('unexpectedError') }));
    }
  };

  // החזרת JSX תקין אחד בלבד בסוף הקומפוננטה
  return (
    <div className="nearest-parking-container">
      <div className="nearest-parking-card">
        <div className="header">
          <h1 className="title">🅿️ {t('nearestParkingTitle')}</h1>
          <p className="subtitle">{t('nearestParkingSubtitle')}</p>
        </div>
        <div className="connection-status">
          <button 
            onClick={checkServerConnection}
            className="connection-test-btn"
          >
            🔄 {t('checkServerConnection')}
          </button>
          {state.isServerConnected !== null && (
            <div className={`connection-indicator ${state.isServerConnected ? 'connected' : 'disconnected'}`}>
              {state.isServerConnected ? (
                <span>✅ {t('serverConnected')}</span>
              ) : (
                <span>❌ {t('serverDisconnected')}</span>
              )}
            </div>
          )}
        </div>
        <form onSubmit={handleSearch} className="search-form">
          <div className="input-group">
            <label htmlFor="address" className="input-label">
              📍 {t('addressLabel')}
            </label>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input
                id="address"
                onChange={handleAddressChange}
                placeholder={t('addressPlaceholder')}
                className="address-input"
                disabled={state.isLoading}
                style={{ flex: 1 }}
                value={state.address}
              />
              <button
                type="button"
                onClick={getCurrentLocation}
                disabled={state.isLoading}
                className="location-btn"
                title={t('findMyLocation')}
              >
                📍 {t('findMyLocation')}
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
                  {t('searching')}
                </>
              ) : (
                <>
                  🔍 {t('searchParking')}
                </>
              )}
            </button>
            {(state.result || state.error) && (
              <button 
                type="button"
                onClick={clearResults}
                className="clear-btn"
              >
                🗑️ {t('clear')}
              </button>
            )}
          </div>
        </form>
        {state.error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            <span>{state.error}</span>
          </div>
        )}
        {state.result && state.result.data && state.result.data.nearest ? (
          <div className="result-card">
            <h4 className="section-title">💳 {t('paymentDetails')}</h4>
            <div className="detail-grid">
              <div className="detail-item">
                <span className="detail-icon">💰</span>
                <span className="detail-label">{t('paymentType')}:</span>
                <span className="detail-value">{state.result.data.nearest['סוג תשלום'] || state.result.data.nearest.סוג_תשלום || state.result.data.nearest.אמצעי_תשלום || t('notSpecified')}</span>
              </div>
              <div className="detail-item">
                <span className="detail-icon">🏷️</span>
                <span className="detail-label">{t('pricePerHour')}:</span>
                <span className="detail-value price">₪{state.result.data.nearest.מחיר || state.result.data.nearest.עלות_לשעה || t('notSpecified')}</span>
              </div>
            </div>
          </div>
        ) : (
          state.result && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              <span>{t('noParkingData')}</span>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default NearestParking;
