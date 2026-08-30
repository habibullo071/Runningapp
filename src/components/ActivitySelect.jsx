import React, { useState } from 'react';
import { Flame, Bike, Footprints, History } from 'lucide-react';
import './ActivitySelect.css';

const activities = [
  { id: 'running', name: 'Running', icon: Flame, colorClass: 'running' },
  { id: 'cycling', name: 'Cycling', icon: Bike, colorClass: 'cycling' },
  { id: 'walking', name: 'Walking', icon: Footprints, colorClass: 'walking' }
];

export default function ActivitySelect({ userData, onSelect, onLogout, onOpenHistory, activitiesCount = 0 }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="activity-screen">
      {/* Yuqori Header */}
      <div className="activity-header">
        <div className="welcome-badge">
          Xush kelibsiz!
        </div>

        <div className="dropdown-container">
          <button 
            className="menu-icon-btn" 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            ☰
          </button>

          {isMenuOpen && (
            <div className="activity-dropdown">
              <button className="dropdown-btn danger" onClick={onLogout}>
                Chiqish
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Markaziy Kontent */}
      <div className="activity-content">
        <h2 className="activity-title">Choose Activity</h2>

        <div className="activity-card-wrapper">
          {activities.map((act) => {
            const IconComponent = act.icon;
            return (
              <div 
                key={act.id} 
                className="activity-item" 
                onClick={() => onSelect(act.name)}
              >
                <div className={`activity-icon-box ${act.colorClass}`}>
                  <IconComponent size={28} strokeWidth={2} color="#ffffff" />
                </div>
                <span className="activity-item-label">{act.name}</span>
              </div>
            );
          })}
        </div>

        {/* Kartochka ostiga joylashgan tugma */}
        <button className="history-bottom-btn" onClick={onOpenHistory}>
          <History size={20} color="#3b82f6" />
          <span>Your Activities</span>
          {activitiesCount > 0 && (
            <span className="history-badge">{activitiesCount}</span>
          )}
        </button>
      </div>
    </div>
  );
}