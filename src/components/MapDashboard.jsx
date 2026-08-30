import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Polygon, useMap } from 'react-leaflet';
import L from 'leaflet';
import './MapDashboard.css';

const customLocationIcon = L.divIcon({
  className: 'custom-location-marker',
  html: `
    <div class="location-heading-beam"></div>
    <div class="location-dot-outer">
      <div class="location-dot-inner"></div>
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 20]
});

function RecenterMap({ position, triggerCenter }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.flyTo(position, 16, { animate: true, duration: 1.2 });
    }
  }, [position, triggerCenter, map]);
  return null;
}

function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function isIntersecting(p1, p2, p3, p4) {
  const ccw = (A, B, C) => (C[1] - A[1]) * (B[0] - A[0]) > (B[1] - A[1]) * (C[0] - A[0]);
  return ccw(p1, p3, p4) !== ccw(p2, p3, p4) && ccw(p1, p2, p3) !== ccw(p1, p2, p4);
}

export default function MapDashboard({ selectedActivity, onBack, onFinishWorkout }) {
  const [position, setPosition] = useState([41.2995, 69.2401]);
  const [status, setStatus] = useState('Stopped');
  const [seconds, setSeconds] = useState(0);
  const [distance, setDistance] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [topSpeed, setTopSpeed] = useState(0);
  const [steps, setSteps] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [triggerCenter, setTriggerCenter] = useState(0);

  const [pathCoordinates, setPathCoordinates] = useState([]);
  const [closedPolygons, setClosedPolygons] = useState([]);

  const watchIdRef = useRef(null);
  const lastAccelRef = useRef(0);
  const lastStepTimeRef = useRef(0);

  const isCycling = selectedActivity?.toLowerCase().includes('cycl') || selectedActivity?.toLowerCase().includes('velosiped');

  // Akselerometr orqali qadam sanash
  useEffect(() => {
    if (isCycling || status !== 'Active') return;

    const handleMotion = (event) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc || acc.x === null) return;

      const totalAccel = Math.sqrt(acc.x * acc.x + acc.y * acc.y + acc.z * acc.z);
      const delta = Math.abs(totalAccel - lastAccelRef.current);
      const now = Date.now();

      if (delta > 3.2 && now - lastStepTimeRef.current > 300) {
        setSteps((prev) => prev + 1);
        lastStepTimeRef.current = now;
      }
      lastAccelRef.current = totalAccel;
    };

    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      DeviceMotionEvent.requestPermission()
        .then((res) => { if (res === 'granted') window.addEventListener('devicemotion', handleMotion); })
        .catch(console.error);
    } else if (window.DeviceMotionEvent) {
      window.addEventListener('devicemotion', handleMotion);
    }

    return () => {
      if (window.DeviceMotionEvent) window.removeEventListener('devicemotion', handleMotion);
    };
  }, [status, isCycling]);

  // Yopiq polygonni aniqlash
  const checkAndAutoFillPolygon = (newPath) => {
    if (newPath.length < 4) return;
    const lastIdx = newPath.length - 1;
    const p3 = newPath[lastIdx - 1];
    const p4 = newPath[lastIdx];

    for (let i = 0; i < lastIdx - 2; i++) {
      const p1 = newPath[i];
      const p2 = newPath[i + 1];

      if (isIntersecting(p1, p2, p3, p4)) {
        const loopPolygon = newPath.slice(i, lastIdx + 1);
        setClosedPolygons((prev) => [...prev, loopPolygon]);
        break;
      }
    }
  };

  // Real GPS Kuzatish
  useEffect(() => {
    if (navigator.geolocation) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude, longitude, speed } = pos.coords;
          const newPos = [latitude, longitude];
          setPosition(newPos);

          if (status === 'Active') {
            if (speed !== null && speed > 0) {
              const kmh = speed * 3.6;
              setCurrentSpeed(kmh);
              setTopSpeed((prevTop) => (kmh > prevTop ? kmh : prevTop));
            } else {
              setCurrentSpeed(0);
            }

            setPathCoordinates((prevPath) => {
              if (prevPath.length > 0) {
                const lastPos = prevPath[prevPath.length - 1];
                const d = getDistanceFromLatLonInKm(lastPos[0], lastPos[1], latitude, longitude);
                if (d > 0.002) {
                  const updatedPath = [...prevPath, newPos];
                  setDistance((prevDist) => prevDist + d);
                  checkAndAutoFillPolygon(updatedPath);
                  return updatedPath;
                }
                return prevPath;
              }
              return [newPos];
            });
          } else {
            setCurrentSpeed(0);
          }
        },
        (err) => console.error('GPS Error:', err),
        { enableHighAccuracy: true, maximumAge: 0 }
      );
    }
    return () => {
      if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);
    };
  }, [status]);

  // Taymer
  useEffect(() => {
    let interval = null;
    if (status === 'Active') {
      interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [status]);

  const formatTime = (sec) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const calories = distance > 0 ? Math.round(distance * 65 + (seconds / 60) * 4) : 0;
  const avgSpeed = seconds > 0 ? (distance / (seconds / 3600)).toFixed(1) : '0.0';

  const handleFinish = () => {
    const summaryData = {
      distance: Number(distance) || 0,
      seconds,
      calories,
      avgSpeed,
      topSpeed: (Number(topSpeed) || 0).toFixed(1),
      steps: isCycling ? 0 : steps,
      isCycling,
      activityName: selectedActivity || 'Workout',
      pathCoordinates
    };
    if (onFinishWorkout) {
      onFinishWorkout(summaryData);
    }
  };

  return (
    <div className={`map-dashboard-container ${isExpanded ? 'fullscreen-mode' : ''}`}>
      <MapContainer center={position} zoom={16} zoomControl={false} className="leaflet-full-map">
        <RecenterMap position={position} triggerCenter={triggerCenter} />
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
          attribution='&copy; Esri'
        />

        {pathCoordinates.length > 1 && (
          <Polyline
            positions={pathCoordinates}
            pathOptions={{ color: '#3b82f6', weight: 6, opacity: 0.9, lineCap: 'round' }}
          />
        )}

        {closedPolygons.map((polyCoords, index) => (
          <Polygon
            key={index}
            positions={polyCoords}
            pathOptions={{
              color: '#22c55e',
              fillColor: '#22c55e',
              fillOpacity: 0.45,
              weight: 3,
              dashArray: '4, 4'
            }}
          />
        ))}

        <Marker position={position} icon={customLocationIcon} />
      </MapContainer>

      <button className="locate-me-circle-btn" onClick={() => setTriggerCenter((p) => p + 1)} title="Joylashuvim">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
        </svg>
      </button>

      {!isExpanded && (
        <button className="top-back-circle-btn" onClick={onBack}>
          ‹
        </button>
      )}

      <div className={`bottom-tracking-card ${isExpanded ? 'expanded-sheet' : ''}`}>
        <div className={`status-banner ${status.toLowerCase()}`}>
          <div className="status-title-wrap">
            <span className="live-dot"></span>
            <span>{status} • <strong>{selectedActivity || 'Workout'}</strong></span>
          </div>
          <button className="expand-icon-btn" onClick={() => setIsExpanded(!isExpanded)}>
            {isExpanded ? '✕' : '⤢'}
          </button>
        </div>

        {!isExpanded ? (
          <div className="metrics-row">
            <div className="metric-column">
              <span className="metric-val">{formatTime(seconds)}</span>
              <span className="metric-lbl">Time</span>
            </div>
            <div className="metric-column center-main">
              <span className="metric-val big">{(Number(distance) || 0).toFixed(2)}</span>
              <span className="metric-lbl">Distance (km)</span>
            </div>
            <div className="metric-column">
              <span className="metric-val">{(Number(currentSpeed) || 0).toFixed(1)}</span>
              <span className="metric-lbl">Speed (km/h)</span>
            </div>
            <div className="metric-column">
              <span className="metric-val calorie-val">{calories}</span>
              <span className="metric-lbl">Calories (kcal)</span>
            </div>
          </div>
        ) : (
          <div className="hud-dashboard-body">
            <div className={`hud-hero-ring ${status === 'Active' ? 'spinning' : ''}`}>
              <div className="ring-content">
                <span className="hud-big-num">{formatTime(seconds)}</span>
                <span className="hud-unit">TIME ELAPSED</span>
              </div>
            </div>

            <div className="hud-grid-metrics">
              <div className="hud-card">
                <span className="hud-card-lbl">DISTANCE</span>
                <span className="hud-card-val">{(Number(distance) || 0).toFixed(2)} <small>km</small></span>
              </div>
              <div className="hud-card">
                <span className="hud-card-lbl">CURRENT SPEED</span>
                <span className="hud-card-val">{(Number(currentSpeed) || 0).toFixed(1)} <small>km/h</small></span>
              </div>
              <div className="hud-card">
                <span className="hud-card-lbl">CALORIES</span>
                <span className="hud-card-val calorie-color">{calories} <small>kcal</small></span>
              </div>
              <div className="hud-card">
                <span className="hud-card-lbl">{isCycling ? 'ACTIVITY TYPE' : 'TOTAL STEPS'}</span>
                <span className="hud-card-val">
                  {isCycling ? `${selectedActivity || 'Cycling'} 🚴` : `${steps.toLocaleString()} steps`}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="controls-bottom-bar">
          <div className="drag-handle-line" onClick={() => setIsExpanded(!isExpanded)}></div>
          <div className="action-buttons-group">
            {status === 'Active' ? (
              <button className="btn-action pause-btn" onClick={() => setStatus('Paused')}>
                ❚❚ Pause
              </button>
            ) : (
              <button className="btn-action resume-btn" onClick={() => setStatus('Active')}>
                ▶ {status === 'Stopped' ? 'Start' : 'Resume'}
              </button>
            )}

            <button className="btn-action finish-btn" onClick={handleFinish}>
              ◼ Finish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}