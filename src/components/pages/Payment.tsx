import React, { useState } from 'react';
import './Payment.css';

interface PaymentMethod {
  id: string;
  type: 'credit' | 'paypal' | 'apple';
  last4?: string;
  isDefault: boolean;
}

const Payment: React.FC = () => {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    {
      id: '1',
      type: 'credit',
      last4: '4532',
      isDefault: true
    }
  ]);

  const [showAddCard, setShowAddCard] = useState(false);
  const [newCard, setNewCard] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    let formattedValue = value;
    
    // עיצוב אוטומטי למספר כרטיס
    if (name === 'number') {
      formattedValue = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
      if (formattedValue.length > 19) return;
    }
    
    // עיצוב אוטומטי לתוקף
    if (name === 'expiry') {
      formattedValue = value.replace(/\D/g, '');
      if (formattedValue.length >= 2) {
        formattedValue = formattedValue.slice(0, 2) + '/' + formattedValue.slice(2, 4);
      }
      if (formattedValue.length > 5) return;
    }
    
    // הגבלת CVV ל-3 ספרות
    if (name === 'cvv') {
      formattedValue = value.replace(/\D/g, '').slice(0, 3);
    }
    
    setNewCard(prev => ({
      ...prev,
      [name]: formattedValue
    }));
  };

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    
    // בדיקת תקינות
    if (!newCard.number || !newCard.name || !newCard.expiry || !newCard.cvv) {
      alert('נא למלא את כל השדות');
      return;
    }
    
    const last4 = newCard.number.replace(/\s/g, '').slice(-4);
    const newMethod: PaymentMethod = {
      id: Date.now().toString(),
      type: 'credit',
      last4,
      isDefault: paymentMethods.length === 0
    };
    
    setPaymentMethods([...paymentMethods, newMethod]);
    setNewCard({ number: '', name: '', expiry: '', cvv: '' });
    setShowAddCard(false);
  };

  const setDefaultMethod = (id: string) => {
    setPaymentMethods(methods =>
      methods.map(method => ({
        ...method,
        isDefault: method.id === id
      }))
    );
  };

  const removeMethod = (id: string) => {
    setPaymentMethods(methods => methods.filter(m => m.id !== id));
  };

  return (
    <div className="payment-container">
      <div className="payment-header">
        <h1>ניהול תשלומים</h1>
        <p>נהל את אמצעי התשלום שלך</p>
      </div>

      <div className="payment-methods-list">
        <h2>אמצעי תשלום שמורים</h2>
        
        {paymentMethods.length === 0 ? (
          <div className="empty-payment">
            <div className="empty-icon">💳</div>
            <p>עדיין לא הוספת אמצעי תשלום</p>
          </div>
        ) : (
          paymentMethods.map(method => (
            <div key={method.id} className="payment-method-card">
              <div className="card-icon">💳</div>
              <div className="card-info">
                <h3>כרטיס אשראי</h3>
                <p>•••• •••• •••• {method.last4}</p>
              </div>
              {method.isDefault && (
                <span className="default-badge">ברירת מחדל</span>
              )}
              <div className="card-actions">
                {!method.isDefault && (
                  <button
                    onClick={() => setDefaultMethod(method.id)}
                    className="set-default-btn"
                  >
                    הגדר כברירת מחדל
                  </button>
                )}
                <button
                  onClick={() => removeMethod(method.id)}
                  className="remove-btn"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}

        {!showAddCard ? (
          <button
            onClick={() => setShowAddCard(true)}
            className="add-payment-btn"
          >
            + הוסף אמצעי תשלום
          </button>
        ) : (
          <div className="add-card-form">
            <h3>הוסף כרטיס אשראי</h3>
            <form onSubmit={handleAddCard}>
              <div className="form-group">
                <label>מספר כרטיס</label>
                <input
                  type="text"
                  name="number"
                  value={newCard.number}
                  onChange={handleInputChange}
                  placeholder="1234 5678 9012 3456"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>שם בעל הכרטיס</label>
                <input
                  type="text"
                  name="name"
                  value={newCard.name}
                  onChange={handleInputChange}
                  placeholder="שם מלא כפי שמופיע על הכרטיס"
                  required
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>תוקף</label>
                  <input
                    type="text"
                    name="expiry"
                    value={newCard.expiry}
                    onChange={handleInputChange}
                    placeholder="MM/YY"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>CVV</label>
                  <input
                    type="text"
                    name="cvv"
                    value={newCard.cvv}
                    onChange={handleInputChange}
                    placeholder="123"
                    required
                  />
                </div>
              </div>
              
              <div className="form-actions">
                <button type="submit" className="submit-btn">
                  הוסף כרטיס
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddCard(false)}
                  className="cancel-btn"
                >
                  ביטול
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      <div className="payment-info">
        <h2>מידע על תשלומים</h2>
        <div className="info-card">
          <p>🔒 כל הפרטים מוצפנים ומאובטחים</p>
          <p>💰 החיוב מתבצע רק בסיום החניה</p>
          <p>📧 תקבל אישור בדוא"ל לכל תשלום</p>
        </div>
      </div>
    </div>
  );
};

export default Payment;
