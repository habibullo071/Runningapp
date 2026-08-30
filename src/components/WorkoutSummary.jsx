import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import './WorkoutSummary.css';

export default function WorkoutSummary({ summaryData, pathCoordinates = [], onClose }) {
  const [activeTab, setActiveTab] = useState('overview');

  // Agar ma'lumot kelmagan bo'lsa
  if (!summaryData) {
    return (
      <div className="summary-overlay">
        <div className="summary-modal" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <h2>Ma'lumot topilmadi</h2>
          <button className="done-btn" style={{ marginTop: 20 }} onClick={onClose}>Bosh oynaga qaytish</button>
        </div>
      </div>
    );
  }

  const {
    distance = 0,
    seconds = 0,
    calories = 0,
    avgSpeed = 0,
    topSpeed = 0,
    steps = 0,
    isCycling = false,
    activityName = 'Workout'
  } = summaryData;

  const calcPace = () => {
    if (!distance || distance <= 0) return "--'--\"";
    const totalMinutes = seconds / 60;
    const paceDecimal = totalMinutes / distance;
    const paceMins = Math.floor(paceDecimal);
    const paceSecs = Math.round((paceDecimal - paceMins) * 60);
    return `${paceMins}'${paceSecs.toString().padStart(2, '0')}"`;
  };

  const formatDuration = (sec) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;
    return hrs > 0 ? `${hrs}h ${mins}m ${secs}s` : `${mins}m ${secs}s`;
  };

  const chartData = Array.from({ length: 8 }, (_, i) => {
    const factor = Math.sin(i) * 2;
    const speed = Math.max(2, parseFloat(avgSpeed) + factor);
    return {
      time: `${Math.round(((seconds / 8) * (i + 1)) / 60)} m`,
      speed: parseFloat(speed.toFixed(1))
    };
  });

  const totalKm = Math.max(1, Math.ceil(distance));
  const splits = Array.from({ length: totalKm }, (_, idx) => {
    const kmNumber = idx + 1;
    const isLast = kmNumber === totalKm && distance % 1 !== 0;
    const kmDist = isLast ? (distance % 1).toFixed(2) : '1.00';
    return { km: kmNumber, dist: kmDist, pace: calcPace() };
  });

  const exportGPX = () => {
    if (!pathCoordinates.length) {
      alert("Marshrut GPS ma'lumotlari topilmadi.");
      return;
    }
    let gpxContent = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Aura Fitness Track">
  <trk>
    <name>${activityName} - ${new Date().toLocaleDateString()}</name>
    <trkseg>
`;
    pathCoordinates.forEach(([lat, lon]) => {
      gpxContent += `      <trkpt lat="${lat}" lon="${lon}"></trkpt>\n`;
    });
    gpxContent += `    </trkseg>\n  </trk>\n</gpx>`;

    const blob = new Blob([gpxContent], { type: 'application/gpx+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workout_${Date.now()}.gpx`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="summary-overlay">
      <div className="summary-modal">
        <div className="summary-header">
          <div className="header-badge">
            <span className="badge-icon">{isCycling ? '🚴' : '🏃'}</span>
            <span>{activityName} Yakunlandi</span>
          </div>
          <button className="summary-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="summary-hero">
          <div className="hero-main-stat">
            <span className="hero-value">{Number(distance).toFixed(2)}</span>
            <span className="hero-unit">KILOMETR</span>
          </div>

          <div className="hero-secondary-row">
            <div className="sec-item">
              <span className="sec-label">Pace</span>
              <span className="sec-val">{calcPace()} <small>/km</small></span>
            </div>
            <div className="sec-divider"></div>
            <div className="sec-item">
              <span className="sec-label">Vaqt</span>
              <span className="sec-val">{formatDuration(seconds)}</span>
            </div>
            <div className="sec-divider"></div>
            <div className="sec-item">
              <span className="sec-label">Kaloriya</span>
              <span className="sec-val highlight-red">{calories} <small>kcal</small></span>
            </div>
          </div>
        </div>

        <div className="summary-tabs">
          <button className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
            Umumiy
          </button>
          <button className={`tab-btn ${activeTab === 'splits' ? 'active' : ''}`} onClick={() => setActiveTab('splits')}>
            Bo'limlar ({totalKm} km)
          </button>
        </div>

        <div className="summary-content">
          {activeTab === 'overview' ? (
            <>
              <div className="stats-grid">
                <div className="stat-card">
                  <span className="stat-icon">⚡</span>
                  <div>
                    <span className="stat-title">O'rtacha tezlik</span>
                    <span className="stat-number">{avgSpeed} <small>km/h</small></span>
                  </div>
                </div>

                <div className="stat-card">
                  <span className="stat-icon">🚀</span>
                  <div>
                    <span className="stat-title">Eng yuqori tezlik</span>
                    <span className="stat-number">{topSpeed} <small>km/h</small></span>
                  </div>
                </div>

                <div className="stat-card">
                  <span className="stat-icon">{isCycling ? '🚴' : '👟'}</span>
                  <div>
                    <span className="stat-title">{isCycling ? 'Turi' : 'Qadamlar'}</span>
                    <span className="stat-number">{isCycling ? 'Velosiped' : steps.toLocaleString()}</span>
                  </div>
                </div>

                <div className="stat-card">
                  <span className="stat-icon">🔥</span>
                  <div>
                    <span className="stat-title">Sarflash tezi</span>
                    <span className="stat-number">
                      {seconds > 0 ? Math.round((calories / (seconds / 60)) * 60) : 0} <small>kcal/h</small>
                    </span>
                  </div>
                </div>
              </div>

              <div className="chart-container">
                <span className="chart-title">Tezlik grafigi (km/h)</span>
                <div className="chart-wrapper">
                  <ResponsiveContainer width="100%" height={140}>
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="speedColor" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="time" stroke="#6b7280" fontSize={10} tickLine={false} />
                      <YAxis stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ background: '#18181b', borderRadius: '8px', border: '1px solid #3f3f46', color: '#fff' }} />
                      <Area type="monotone" dataKey="speed" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#speedColor)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          ) : (
            <div className="splits-list">
              {splits.map((s) => (
                <div key={s.km} className="split-row">
                  <div className="split-km-badge">KM {s.km}</div>
                  <div className="split-progress">
                    <div className="split-bar" style={{ width: `${Math.min(100, (parseFloat(s.dist) / 1) * 100)}%` }}></div>
                  </div>
                  <div className="split-pace">{s.pace}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="summary-footer">
          <button className="gpx-export-btn" onClick={exportGPX}>📥 GPX Yuklab olish</button>
          <button className="done-btn" onClick={onClose}>Tayyor</button>
        </div>
      </div>
    </div>
  );
}