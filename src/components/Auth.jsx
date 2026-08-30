import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from 'firebase/auth';
import { auth } from '../firebase';

export default function Auth({ onLoginSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      if (onLoginSuccess) onLoginSuccess();
    } catch (err) {
      if (err.code === 'auth/api-key-not-valid') {
        setError("Firebase API kaliti xato! Iltimos, firebase.js faylini tekshiring.");
      } else {
        setError(err.message.replace('Firebase: ', ''));
      }
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 12px',
    backgroundColor: '#0f172a',
    border: '1px solid #334155',
    borderRadius: '6px',
    color: '#f8fafc',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    marginBottom: '16px',
    textAlign: 'left'
  };

  const buttonStyle = {
    width: '100%',
    padding: '11px',
    backgroundColor: '#3b82f6',
    border: 'none',
    borderRadius: '6px',
    color: '#ffffff',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '8px'
  };

  return (
    <div style={{ backgroundColor: '#0f172a', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '380px', backgroundColor: '#1e293b', padding: '28px', borderRadius: '12px', border: '1px solid #334155', boxSizing: 'border-box' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 'bold', color: '#f8fafc', marginBottom: '20px', textAlign: 'center' }}>
          {isSignUp ? 'Ro‘yxatdan o‘tish' : 'Tizimga kirish'}
        </h2>

        {error && (
          <div style={{ padding: '10px 12px', backgroundColor: '#ef444422', border: '1px solid #ef4444', borderRadius: '6px', color: '#ef4444', fontSize: '13px', marginBottom: '16px', textAlign: 'center' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
          <div style={{ textAlign: 'left' }}>
            <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px', textAlign: 'left' }}>Email</label>
            <input
              type="email"
              required
              style={inputStyle}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div style={{ textAlign: 'left' }}>
            <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px', textAlign: 'left' }}>Parol</label>
            <input
              type="password"
              required
              style={inputStyle}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" style={buttonStyle} disabled={loading}>
            {loading ? 'Kutilmoqda...' : isSignUp ? 'Ro‘yxatdan o‘tish' : 'Kirish'}
          </button>
        </form>

        <p style={{ fontSize: '13px', color: '#94a3b8', textAlign: 'center', marginTop: '16px' }}>
          {isSignUp ? "Hisobingiz bormi?" : "Hisobingiz yo'qmi?"}{' '}
          <span 
            onClick={() => setIsSignUp(!isSignUp)} 
            style={{ color: '#38bdf8', cursor: 'pointer', fontWeight: 'bold' }}
          >
            {isSignUp ? 'Kirish' : 'Ro‘yxatdan o‘tish'}
          </span>
        </p>
      </div>
    </div>
  );
}