import React, { useEffect, useState } from 'react';
import { getAuth } from 'firebase/auth';
import './PersonalArea.css';

import { validateCreditCard } from '../utils/validateCreditCard';
import { userAPI, sessionsAPI } from '../services/api';

export default function PersonalArea() {
    const { t } = require('react-i18next').useTranslation();
  // סטייטים לכל אזור
  const [user, setUser] = useState<any>(null);
  const [creditCard, setCreditCard] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [tab, setTab] = useState<'profile' | 'credit' | 'history'>('profile');
  const [editMode, setEditMode] = useState(false);
  const [editUser, setEditUser] = useState<any>({});
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showCreditModal, setShowCreditModal] = useState(false);
  const [creditForm, setCreditForm] = useState({
    cardNumber: '',
    expMonth: '',
    expYear: '',
    cvc: '',
    holderName: ''
  });

  const [creditLoading, setCreditLoading] = useState(false);
  const [creditErrors, setCreditErrors] = useState<any>({});

  useEffect(() => {
    userAPI.getProfile().then(res => {
      if (res && res.data) {
        setUser(res.data);
        setEditUser(res.data);
      }
    }).catch(() => {});
    sessionsAPI.getHistory().then(res => {
      console.log('DEBUG: history response', res);
      if (res && res.data) setHistory(res.data);
    }).catch((err) => { console.error('DEBUG: history error', err); });
    setCreditCard({ last4: '1234' });
  }, []);

  const printToken = () => {
    const user = getAuth().currentUser;
    if (user) {
      user.getIdToken().then(token => {
        console.log('USER TOKEN:', token);
        alert('הטוקן הודפס ב-console');
      });
    } else {
      alert('לא מחובר משתמש');
    }
  };

  return (
    <div className="personal-area">
      <button onClick={printToken} style={{marginBottom: 10}}>{t('printToken')}</button>
      <h2>{t('personalAreaTitle')}</h2>
      <div className="tabs">
        <button onClick={() => setTab('profile')} className={tab==='profile' ? 'active' : ''}>{t('personalDetails')}</button>
        <button onClick={() => setTab('credit')} className={tab==='credit' ? 'active' : ''}>{t('creditDetails')}</button>
        <button onClick={() => setTab('history')} className={tab==='history' ? 'active' : ''}>{t('parkingHistory')}</button>
      </div>
      <div className="tab-content">
        {tab === 'profile' && (
          <div>
            <h3>{t('personalDetails')}</h3>
            {editMode ? (
              <form onSubmit={async (e) => {
                e.preventDefault();
                setSaveLoading(true);
                setSaveError(null);
                try {
                  await userAPI.updateProfile(editUser);
                  setUser(editUser);
                  setEditMode(false);
                } catch (err: any) {
                  setSaveError(err.message || 'שגיאה בשמירה');
                } finally {
                  setSaveLoading(false);
                }
              }}>
                <div className="form-group">
                  <label>{t('fullName')}</label>
                  <input type="text" value={editUser.name || ''} onChange={e => setEditUser({ ...editUser, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>{t('emailLabel')}</label>
                  <input type="email" value={editUser.email || ''} onChange={e => setEditUser({ ...editUser, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>{t('mobilePhone')}</label>
                  <input type="text" value={editUser.phone || ''} onChange={e => setEditUser({ ...editUser, phone: e.target.value })} />
                </div>
                {saveError && <div style={{ color: 'red', margin: '8px 0' }}>{saveError}</div>}
                <button type="submit" disabled={saveLoading}>{saveLoading ? t('loading') : t('save')}</button>
                <button type="button" onClick={() => { setEditMode(false); setEditUser(user); }} style={{ marginRight: 8 }}>{t('cancel')}</button>
              </form>
            ) : (
              <>
                <p>{t('fullName')}: {user?.name || user?.displayName || '—'}</p>
                <p>{t('emailLabel')}: {user?.email || '—'}</p>
                <p>{t('mobilePhone')}: {user?.phone || '—'}</p>
                <button onClick={() => setEditMode(true)}>{t('editDetails')}</button>
              </>
            )}
          </div>
        )}
        {tab === 'credit' && (
          <div>
            <h3>{t('creditDetails')}</h3>
            <p>{t('cardNumber')}: {creditCard?.last4 ? '**** **** **** ' + creditCard.last4 : t('notAvailable')}</p>
            <button onClick={() => setShowCreditModal(true)}>{t('addOrEditCard')}</button>
            {showCreditModal && (
              <div className="modal-overlay" onClick={() => setShowCreditModal(false)}>
                <div className="modal-content" onClick={e => e.stopPropagation()}>
                  <h4>{t('updateCard')}</h4>
                  {/* ולידציה לשדות כרטיס אשראי */}
                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    const errors = validateCreditCard(creditForm);
                    setCreditErrors(errors);
                    if (Object.keys(errors).length > 0) return;
                    setCreditLoading(true);
                    try {
                      await userAPI.updateCreditCard(creditForm);
                      alert('הכרטיס עודכן בהצלחה!');
                      setShowCreditModal(false);
                      setCreditCard({ last4: creditForm.cardNumber.slice(-4) });
                    } catch (err: any) {
                      alert(err.message || 'שגיאה בעדכון כרטיס');
                    } finally {
                      setCreditLoading(false);
                    }
                  }}>
                    <input type="text" placeholder={t('cardNumber')} value={creditForm.cardNumber} onChange={e => setCreditForm(f => ({ ...f, cardNumber: e.target.value }))} maxLength={16} required />
                    {creditErrors.cardNumber && <div style={{color:'red'}}>{creditErrors.cardNumber}</div>}
                    <input type="text" placeholder={t('month')} value={creditForm.expMonth} onChange={e => setCreditForm(f => ({ ...f, expMonth: e.target.value }))} maxLength={2} required />
                    {creditErrors.expMonth && <div style={{color:'red'}}>{creditErrors.expMonth}</div>}
                    <input type="text" placeholder={t('year')} value={creditForm.expYear} onChange={e => setCreditForm(f => ({ ...f, expYear: e.target.value }))} maxLength={2} required />
                    {creditErrors.expYear && <div style={{color:'red'}}>{creditErrors.expYear}</div>}
                    <input type="text" placeholder="CVC" value={creditForm.cvc} onChange={e => setCreditForm(f => ({ ...f, cvc: e.target.value }))} maxLength={4} required />
                    {creditErrors.cvc && <div style={{color:'red'}}>{creditErrors.cvc}</div>}
                    <input type="text" placeholder={t('holderName')} value={creditForm.holderName} onChange={e => setCreditForm(f => ({ ...f, holderName: e.target.value }))} required />
                    {creditErrors.holderName && <div style={{color:'red'}}>{creditErrors.holderName}</div>}
                    <div style={{ marginTop: 12 }}>
                      <button type="button" onClick={() => setShowCreditModal(false)} disabled={creditLoading}>{t('cancel')}</button>
                      <button type="submit" disabled={creditLoading} style={{ marginRight: 8 }}>{t('save')}</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
        {tab === 'history' && (
          <div>
            <h3>{t('parkingHistory')}</h3>
            {history.length === 0 ? <p>{t('noParkingsFound')}</p> : (
              <table>
                <thead>
                  <tr>
                    <th>{t('startDate')}</th>
                    <th>{t('endDate')}</th>
                    <th>{t('location')}</th>
                    <th>{t('car')}</th>
                    <th>{t('price')}</th>
                    <th>{t('actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h, i) => (
                    <tr key={i} className={h.status === 'active' ? 'active-row' : ''}>
                      <td>
                        {h.startTime ? (typeof h.startTime === 'object' && h.startTime._seconds ? new Date(h.startTime._seconds * 1000).toLocaleString() : new Date(h.startTime).toLocaleString()) : '—'}
                        {h.status === 'active' && <span style={{color: 'green', fontWeight: 'bold', marginRight: 8}}> (פעילה) </span>}
                      </td>
                      <td>{h.endTime ? (typeof h.endTime === 'object' && h.endTime._seconds ? new Date(h.endTime._seconds * 1000).toLocaleString() : new Date(h.endTime).toLocaleString()) : (h.status === 'active' ? '—' : '—')}</td>
                      <td>{h.parkingAddress || '—'}</td>
                      <td>{h.licensePlate || '—'}</td>
                      <td>{h.totalCost !== undefined ? `₪${h.totalCost}` : (h.status === 'active' ? '—' : '—')}</td>
                      {/* כפתור מחיקה הוסר לפי בקשת המשתמש */}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
