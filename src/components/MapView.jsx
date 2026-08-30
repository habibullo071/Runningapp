import React, { useState } from 'react';
import './MapView.css';

const activities = [
  { id: 'running', name: 'Running', icon: '🔥' },
  { id: 'cycling', name: 'Cycling', icon: '🚴' },
  { id: 'walking', name: 'Walking', icon: '👣' }
];

export default function MapView({ userData, onBack, onLogout }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="activity-wrapper">
      <div className="activity-page">
        {/* Yuqori navbar */}
        <div className="top-navbar">
          <div className="welcome-badge">
            Xush kelibsiz!
          </div>
          
          <div className="menu-container">
            <button 
              className="menu-btn" 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              ☰
            </button>

            {isMenuOpen && (
              <div className="dropdown-menu">
                <button 
                  className="dropdown-item" 
                  onClick={() => { setIsMenuOpen(false); onBack(); }}
                >
                  👤 Profil
                </button>
                <button 
                  className="dropdown-item danger" 
                  onClick={() => { setIsMenuOpen(false); onLogout(); }}
                >
                  🚪 Chiqish
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Markaziy qism va tugmalar */}
        <div>
          <h1 className="center-title">Choose Activity</h1>
          
          <div className="bottom-panel">
            <div className="activities-grid">
              {activities.map((act) => (
                <button 
                  key={act.id} 
                  className="activity-btn"
                  onClick={() => alert(`${act.name} tanlandi!`)}
                >
                  <div className="icon-circle">
                    {act.icon}
                  </div>
                  <span className="activity-label">{act.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}