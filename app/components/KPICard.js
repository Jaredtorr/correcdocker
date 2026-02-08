'use client';

import { useState } from 'react';

export default function KPICard({ label, value, icono, especial }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      style={{
        backgroundColor: isHovered ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.15)',
        backdropFilter: 'blur(10px)',
        padding: '1.5rem',
        borderRadius: '12px',
        border: '1px solid rgba(255,255,255,0.2)',
        transition: 'all 0.3s ease',
        transform: isHovered ? 'scale(1.05)' : 'scale(1)',
        cursor: 'pointer',
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{icono}</div>
      <div style={{ 
        fontSize: especial ? '1.5rem' : '2rem', 
        fontWeight: 'bold',
        marginBottom: '0.5rem'
      }}>
        {especial ? `${value}%` : value}
      </div>
      <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>
        {label}
      </div>
    </div>
  );
}