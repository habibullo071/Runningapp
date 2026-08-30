import React from 'react';
import { ArrowLeft, Trash2, TrendingUp, Calendar, Award } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import './YourActivities.css';

export default function YourActivities({ activities = [], onBack, onDeleteActivity }) {
  const prepareChartData = () => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('uz-UZ', { weekday: 'short' });

      const dayTotalKm = activities
        .filter(act => act.date && act.date.startsWith(dateStr))
        .reduce((sum, act) => sum + (parseFloat(act.distance) || 0), 0);

      last7Days.push({
        day: dayName,
        km: Number(dayTotalKm.toFixed(1))
      });
    }
    return last7Days;
  };

  const chartData = prepareChartData();
  const totalKm = activities.reduce((sum, act) => sum + (parseFloat(act.distance) || 0), 0).toFixed(1);
  const totalWorkouts = activities.length;

  return (
    <div className="history-screen">
      <div className="history-header">
        <button className="back-btn" onClick={onBack}>
          <ArrowLeft size={20} color="#ffffff" />
        </button>
        <h2>Your Activities & Stats</h2>
        <div style={{ width: 40 }}></div>
      </div>

      <div className="history-content">
        <div className="stats-summary-grid">
          <div className="summary-card">
            <TrendingUp size={22} color="#3b82f6" />
            <div className="summary-info">
              <span className="summary-value">{totalKm} km</span>
              <span className="summary-label">Umumiy masofa</span>
            </div>
          </div>
          <div className="summary-card">
            <Award size={22} color="#10b981" />
            <div className="summary-info">
              <span className="summary-value">{totalWorkouts}</span>
              <span className="summary-label">Mashg'ulotlar</span>
            </div>
          </div>
        </div>

        <div className="chart-container-box">
          <div className="chart-header">
            <h3>Haftalik faollik (km)</h3>
          </div>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorKm" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px', borderColor: '#334155', color: '#fff' }}
                  itemStyle={{ color: '#3b82f6' }}
                />
                <Area type="monotone" dataKey="km" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorKm)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="history-list-title">
          <h3>Mashg'ulotlar tarixi</h3>
        </div>

        <div className="activities-list">
          {activities.length === 0 ? (
            <div className="empty-history">
              <Calendar size={48} color="#475569" />
              <p>Hozircha hech qanday mashg'ulot saqlanmagan</p>
            </div>
          ) : (
            activities.map((act) => (
              <div key={act.id} className="history-item-card">
                <div className="history-item-left">
                  <span className="history-act-icon">
                    {act.activity === 'Running' ? '🏃‍♂️' : act.activity === 'Cycling' ? '🚴‍♂️' : '🚶‍♂️'}
                  </span>
                  <div>
                    <h4>{act.activity || 'Walking'}</h4>
                    <p className="history-date">
                      {act.date ? new Date(act.date).toLocaleDateString('uz-UZ') : 'Bugun'}
                    </p>
                  </div>
                </div>

                <div className="history-item-right">
                  <div className="history-stats">
                    <span className="history-distance">{act.distance || '0.00'} km</span>
                    <span className="history-time">{act.duration || '00:00'}</span>
                  </div>
                  
                  {/* Har bir kartochkaning o'ng tomonidagi o'chirish tugmasi */}
                  <button 
                    className="delete-item-btn" 
                    onClick={() => onDeleteActivity(act.id)}
                    title="O'chirish"
                  >
                    <Trash2 size={16} color="#ef4444" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}