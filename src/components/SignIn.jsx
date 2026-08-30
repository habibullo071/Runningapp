import React from 'react';

export default function SignIn({ onLogin }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin();
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      backgroundColor: '#0b0e14',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#fff'
    }}>
      <div style={{ width: '100%', maxWidth: '320px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '600', marginBottom: '6px' }}>Sign In</h2>
        <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '24px' }}>Welcome back to Run Club</p>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input 
            type="email" 
            placeholder="Email address" 
            defaultValue="xabibullo@gmail.com"
            required
            style={{
              width: '100%',
              padding: '12px 14px',
              backgroundColor: '#161e2e',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              color: '#fff',
              fontSize: '13px',
              outline: 'none'
            }}
          />
          <input 
            type="password" 
            placeholder="Password" 
            defaultValue="••••••••"
            required
            style={{
              width: '100%',
              padding: '12px 14px',
              backgroundColor: '#161e2e',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              color: '#fff',
              fontSize: '13px',
              outline: 'none'
            }}
          />
          <button 
            type="submit" 
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#38bdf8',
              border: 'none',
              borderRadius: '8px',
              color: '#0f172a',
              fontWeight: '700',
              fontSize: '14px',
              cursor: 'pointer',
              marginTop: '6px'
            }}
          >
            Sign In
          </button>
        </form>

        <p style={{ fontSize: '12px', color: '#38bdf8', marginTop: '16px', cursor: 'pointer' }}>
          Don't have an account? <span style={{ textDecoration: 'underline' }}>Sign Up</span>
        </p>
      </div>
    </div>
  );
}