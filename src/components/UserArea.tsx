import React, { useState, useEffect } from 'react';
import { vehiclesAPI } from '../services/api';
import './UserArea.css';

export default function UserArea() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newVehicle, setNewVehicle] = useState({
    licensePlate: '',
    manufacturer: '',
    model: '',
    color: '',
  });

  // Load vehicles on mount
  useEffect(() => {
    loadVehicles();
  }, []);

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
      alert('נא למלא לפחות מספר רכב ודגם');
      return;
    }

    try {
      const response = await vehiclesAPI.addVehicle(newVehicle);
      if (response.success) {
        alert('הרכב נוסף בהצלחה! ✅');
        setNewVehicle({ licensePlate: '', manufacturer: '', model: '', color: '' });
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
      <h2>🚗 הרכבים שלי</h2>

      {/* Add Vehicle Form */}
      <form className="add-vehicle-form" onSubmit={handleAddVehicle}>
        <h3>הוסף רכב חדש</h3>
        <input
          type="text"
          placeholder="מספר רכב *"
          value={newVehicle.licensePlate}
          onChange={(e) => setNewVehicle({ ...newVehicle, licensePlate: e.target.value })}
        />
        <input
          type="text"
          placeholder="יצרן"
          value={newVehicle.manufacturer}
          onChange={(e) => setNewVehicle({ ...newVehicle, manufacturer: e.target.value })}
        />
        <input
          type="text"
          placeholder="דגם *"
          value={newVehicle.model}
          onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
        />
        <input
          type="text"
          placeholder="צבע"
          value={newVehicle.color}
          onChange={(e) => setNewVehicle({ ...newVehicle, color: e.target.value })}
        />
        <button type="submit">הוסף רכב</button>
      </form>

      {/* Vehicles List */}
      <div className="vehicles-list">
        <h3>הרכבים הרשומים ({vehicles.length})</h3>
        {vehicles.length === 0 ? (
          <p className="no-vehicles">עדיין לא הוספת רכבים</p>
        ) : (
          vehicles.map((vehicle) => (
            <div key={vehicle.id} className="vehicle-card">
              <div className="vehicle-info">
                <strong>{vehicle.licensePlate}</strong>
                <span>{vehicle.manufacturer} {vehicle.model}</span>
                {vehicle.color && <span>צבע: {vehicle.color}</span>}
                {vehicle.isDefault && <span className="default-badge">ברירת מחדל</span>}
              </div>
              <button 
                className="delete-btn"
                onClick={() => handleDeleteVehicle(vehicle.id)}
              >
                מחק
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
