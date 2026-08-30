import React from 'react';
import { calculateDailyCalories } from '../utils/calorie';
import './ProfileSetup.css';

export default function ProfileSetup({ userData, setUserData, onSave, onLogout, loading }) {
  const handleChange = (field, value) => {
    setUserData((prev) => ({ ...prev, [field]: value }));
  };

  const calories = calculateDailyCalories(userData);

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    backgroundColor: '#0f172a',
    border: '1px solid #334155',
    borderRadius: '8px',
    color: '#f8fafc',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    textAlign: 'left',
  };

  return (
    <div style={{ backgroundColor: '#0b0f19', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="profile-card" style={{ width: '100%', maxWidth: '440px', padding: '28px', borderRadius: '16px', boxSizing: 'border-box' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: '700', color: '#f8fafc', margin: 0 }}>
            Edit Profile
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '4px' }}>
            Shaxsiy va jismoniy ko'rsatkichlaringizni yangilang
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', textAlign: 'left' }}>
          <div>
            <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Name</label>
            <input
              type="text"
              className="custom-input"
              style={inputStyle}
              placeholder="Ismingizni kiriting"
              value={userData.name || ''}
              onChange={(e) => handleChange('name', e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Gender</label>
              <select
                className="custom-input"
                style={{ ...inputStyle, cursor: 'pointer' }}
                value={userData.gender || 'male'}
                onChange={(e) => handleChange('gender', e.target.value)}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Age</label>
              <input
                type="number"
                className="custom-input"
                style={inputStyle}
                placeholder="20"
                value={userData.age || ''}
                onChange={(e) => handleChange('age', e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Height (cm)</label>
              <input
                type="number"
                className="custom-input"
                style={inputStyle}
                placeholder="175"
                value={userData.height || ''}
                onChange={(e) => handleChange('height', e.target.value)}
              />
            </div>

            <div>
              <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                className="custom-input"
                style={inputStyle}
                placeholder="70"
                value={userData.weight || ''}
                onChange={(e) => handleChange('weight', e.target.value)}
              />
            </div>
          </div>

          {/* DYNAMIC CALORIE CARD */}
          {calories && (
            <div className="calorie-card" style={{ marginTop: '6px', padding: '14px', backgroundColor: '#0f172a', borderRadius: '10px', border: '1px solid #334155' }}>
              <p style={{ color: '#38bdf8', fontSize: '13px', fontWeight: 'bold', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                ⚡ Kunlik Kaloriya Normasi
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#cbd5e1', marginBottom: '6px' }}>
                <span>Bozaviy modda almashinuvi (BMR):</span>
                <strong style={{ color: '#38bdf8' }}>{calories.bmr} kcal</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#cbd5e1', marginBottom: '6px' }}>
                <span>Vaznni ushlab turish:</span>
                <strong style={{ color: '#4ade80' }}>{calories.maintenance} kcal</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#cbd5e1' }}>
                <span>Ozish uchun (-500 kcal):</span>
                <strong style={{ color: '#f87171' }}>{calories.weightLoss} kcal</strong>
              </div>
            </div>
          )}

          <button
            className="btn-primary"
            style={{ width: '100%', padding: '12px', border: 'none', borderRadius: '8px', color: '#ffffff', fontSize: '15px', fontWeight: '600', cursor: 'pointer', marginTop: '10px' }}
            onClick={onSave}
            disabled={loading}
          >
            {loading ? 'Saqlanmoqda...' : 'Save Changes'}
          </button>

          <button
            onClick={onLogout}
            style={{ width: '100%', padding: '10px', backgroundColor: 'transparent', border: '1px solid #ef4444', borderRadius: '8px', color: '#ef4444', fontSize: '14px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s' }}
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}