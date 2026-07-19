import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Landing() {
  const navigate = useNavigate();
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-primary)', color: 'white' }}>
      <h1 className="text-display gradient-text" style={{ fontSize: '4rem', marginBottom: '1rem' }}>PulseArena AI</h1>
      <p style={{ color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>Next-Generation Stadium Intelligence</p>
      <button onClick={() => navigate('/dashboard')} style={{ padding: '12px 24px', background: 'var(--color-accent-primary)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
        Enter Command Center
      </button>
    </div>
  );
}
