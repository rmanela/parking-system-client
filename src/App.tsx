
import React, { useState, useEffect } from 'react';
import './App.css';

const API_BASE = 'http://localhost:3000';

function App() {
  // הדפסת מידע התחלתי
  useEffect(() => {
    console.log('🎯 אפליקציית ניהול חניות נטענת...');
    console.log('🌐 כתובת שרת:', API_BASE);
    console.log('📅 זמן טעינה:', new Date().toLocaleString('he-IL'));
  }, []);

  // פונקציה להוספת לוג לממשק
  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString('he-IL');
    setDebugLogs(prev => [...prev, `[${timestamp}] ${message}`]);
    console.log(message);
  };
  // מציאת חניה קרובה
  const [address, setAddress] = useState('');
  const [nearestResult, setNearestResult] = useState<any>(null);
  const [nearestError, setNearestError] = useState('');
  const [debugLogs, setDebugLogs] = useState<string[]>([]);

  // הוספת חניה
  const [parkingData, setParkingData] = useState({ lat: '', lng: '' });
  const [addResult, setAddResult] = useState('');
  const [addError, setAddError] = useState('');

  // תשלום עבור חניה
  const [payment, setPayment] = useState({ parkingId: '', cardNumber: '', cardExp: '', cardCvv: '', amount: '' });
  const [payResult, setPayResult] = useState('');
  const [payError, setPayError] = useState('');

  // מציאת חניה קרובה
  const handleNearestParking = async (e: React.FormEvent) => {
    e.preventDefault();
    addLog('🚀 התחלת חיפוש חניה...');
    addLog(`📍 כתובת: ${address}`);
    addLog(`🌐 URL: ${API_BASE}/nearest-parking`);
    
    setNearestError('');
    setNearestResult(null);
    
    try {
      addLog('📤 שולח בקשה לשרת...');
      const res = await fetch(`${API_BASE}/nearest-parking`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address })
      });
      
      addLog('📬 התקבלה תשובה מהשרת');
      addLog(`📊 סטטוס קוד: ${res.status}`);
      addLog(`📊 סטטוס טקסט: ${res.statusText}`);
      console.log('📊 Headers:', Object.fromEntries(res.headers.entries()));
      
      // בדיקה אם התשובה היא JSON
      const contentType = res.headers.get('content-type');
      addLog(`📋 Content-Type: ${contentType}`);
      
      if (!contentType || !contentType.includes('application/json')) {
        const textResponse = await res.text();
        addLog(`❌ התשובה אינה JSON: ${textResponse}`);
        throw new Error('השרת החזיר תשובה שאינה JSON: ' + textResponse);
      }
      
      const data = await res.json();
      addLog(`📋 תוכן התשובה: ${JSON.stringify(data, null, 2)}`);
      console.log('📋 תוכן התשובה (Object):', data);
      
      if (!res.ok) {
        addLog(`❌ שגיאה מהשרת: ${data.error || 'שגיאה'}`);
        throw new Error(data.error || 'שגיאה');
      }
      
      addLog(`✅ הצלחה! נמצאה חניה: ${JSON.stringify(data.nearest)}`);
      setNearestResult(data.nearest);
    } catch (err: any) {
      addLog(`💥 שגיאה בחיפוש חניה: ${err.message}`);
      console.error('💥 שגיאה בחיפוש חניה:', err);
      console.error('📝 סוג השגיאה:', err.name);
      console.error('📝 הודעת שגיאה:', err.message);
      setNearestError(err.message);
    }
  };

  // הוספת חניה
  const handleAddParking = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('🏗️ התחלת הוספת חניה...');
    console.log('📍 קואורדינטות:', parkingData);
    
    setAddError('');
    setAddResult('');
    try {
      console.log('📤 שולח בקשה להוספת חניה...');
      const res = await fetch(`${API_BASE}/add-parking`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat: Number(parkingData.lat), lng: Number(parkingData.lng) })
      });
      
      console.log('📬 התקבלה תשובה להוספת חניה');
      console.log('📊 סטטוס:', res.status);
      
      const data = await res.json();
      console.log('📋 תוכן התשובה:', data);
      
      if (!res.ok) {
        console.error('❌ שגיאה בהוספת חניה:', data.error);
        throw new Error(data.error || 'שגיאה');
      }
      
      console.log('✅ חניה נוספה בהצלחה!', data);
      setAddResult(`חניה נוספה! מזהה: ${data.id}`);
    } catch (err: any) {
      console.error('💥 שגיאה בהוספת חניה:', err);
      setAddError(err.message);
    }
  };

  // תשלום עבור חניה
  const handlePayParking = async (e: React.FormEvent) => {
    e.preventDefault();
    setPayError('');
    setPayResult('');
    try {
      const res = await fetch(`${API_BASE}/pay-parking`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payment)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'שגיאה');
      setPayResult(`התשלום עבר בהצלחה! מזהה חניה: ${data.parkingId}`);
    } catch (err: any) {
      setPayError(err.message);
    }
  };

  return (
    <div className="App" style={{ maxWidth: 600, margin: 'auto', padding: 20 }}>
      <h1>ניהול חניות</h1>

      <section style={{ marginBottom: 32 }}>
        <h2>מציאת חניה קרובה</h2>
        <form onSubmit={handleNearestParking}>
          <input
            type="text"
            placeholder="הכנס כתובת..."
            value={address}
            onChange={e => setAddress(e.target.value)}
            style={{ width: '70%' }}
          />
          <button type="submit">מצא חניה</button>
        </form>
        {nearestError && <div style={{ color: 'red' }}>❌ שגיאה: {nearestError}</div>}
        {nearestResult && (
          <div style={{ marginTop: 10, background: '#e8f5e8', padding: 15, border: '1px solid #4CAF50', borderRadius: 5 }}>
            <h3 style={{ color: '#2E7D32', margin: '0 0 10px 0' }}>✅ נמצאה חניה!</h3>
            <div><strong>מזהה:</strong> {nearestResult.id || 'לא צוין'}</div>
            <div><strong>קואורדינטות:</strong> lat: {nearestResult.lat || 'לא צוין'}, lng: {nearestResult.lng || 'לא צוין'}</div>
            <div><strong>מרחק נסיעה:</strong> {nearestResult.מרחק_נסיעה_במטרים || 'לא צוין'} מטר</div>
            <div><strong>זמן נסיעה:</strong> {nearestResult.זמן_נסיעה_בדקות || 'לא צוין'} דקות</div>
            
            <details style={{ marginTop: 10 }}>
              <summary style={{ cursor: 'pointer', color: '#666' }}>🔍 פרטים מלאים (Debug)</summary>
              <pre style={{ background: '#f5f5f5', padding: 10, fontSize: 12, overflow: 'auto' }}>
                {JSON.stringify(nearestResult, null, 2)}
              </pre>
            </details>
          </div>
        )}
      </section>

      <section style={{ marginBottom: 32 }}>
        <h2>הוספת חניה חדשה</h2>
        <form onSubmit={handleAddParking}>
          <input
            type="number"
            placeholder="Latitude"
            value={parkingData.lat}
            onChange={e => setParkingData({ ...parkingData, lat: e.target.value })}
            style={{ width: '40%' }}
          />
          <input
            type="number"
            placeholder="Longitude"
            value={parkingData.lng}
            onChange={e => setParkingData({ ...parkingData, lng: e.target.value })}
            style={{ width: '40%' }}
          />
          <button type="submit">הוסף חניה</button>
        </form>
        {addError && <div style={{ color: 'red' }}>{addError}</div>}
        {addResult && <div style={{ color: 'green' }}>{addResult}</div>}
      </section>

      <section>
        <h2>תשלום עבור חניה</h2>
        <form onSubmit={handlePayParking}>
          <input
            type="text"
            placeholder="מזהה חניה"
            value={payment.parkingId}
            onChange={e => setPayment({ ...payment, parkingId: e.target.value })}
            style={{ width: '30%' }}
          />
          <input
            type="text"
            placeholder="מספר כרטיס"
            value={payment.cardNumber}
            onChange={e => setPayment({ ...payment, cardNumber: e.target.value })}
            style={{ width: '30%' }}
          />
          <input
            type="text"
            placeholder="תוקף כרטיס"
            value={payment.cardExp}
            onChange={e => setPayment({ ...payment, cardExp: e.target.value })}
            style={{ width: '20%' }}
          />
          <input
            type="text"
            placeholder="CVV"
            value={payment.cardCvv}
            onChange={e => setPayment({ ...payment, cardCvv: e.target.value })}
            style={{ width: '10%' }}
          />
          <input
            type="number"
            placeholder="סכום לתשלום"
            value={payment.amount}
            onChange={e => setPayment({ ...payment, amount: e.target.value })}
            style={{ width: '20%' }}
          />
          <button type="submit">שלם</button>
        </form>
        {payError && <div style={{ color: 'red' }}>{payError}</div>}
        {payResult && <div style={{ color: 'green' }}>{payResult}</div>}
      </section>

      {/* Debug Section */}
      <section style={{ marginTop: 40, borderTop: '2px solid #ddd', paddingTop: 20 }}>
        <h2>🔍 Debug Logs</h2>
        <button 
          onClick={() => setDebugLogs([])} 
          style={{ marginBottom: 10, padding: '5px 10px', backgroundColor: '#f44336', color: 'white', border: 'none', borderRadius: 3 }}
        >
          נקה לוגים
        </button>
        <div style={{ 
          height: '200px', 
          border: '1px solid #ccc', 
          padding: 10, 
          overflow: 'auto', 
          backgroundColor: '#f9f9f9',
          fontFamily: 'monospace',
          fontSize: 12,
          whiteSpace: 'pre-wrap'
        }}>
          {debugLogs.length === 0 ? (
            <div style={{ color: '#666', fontStyle: 'italic' }}>אין לוגים עדיין...</div>
          ) : (
            debugLogs.map((log, index) => (
              <div key={index} style={{ marginBottom: 2 }}>
                {log}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default App;
