'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function ReportCard({ reporte }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Link
      href={`/reports/${reporte.id}`}
      style={{ textDecoration: 'none' }}
    >
      <article
        style={{
          backgroundColor: '#ffffff',
          padding: '1.5rem',
          borderRadius: '12px',
          border: isHovered ? '2px solid #3b82f6' : '1px solid #e5e7eb',
          transition: 'all 0.3s ease',
          transform: isHovered ? 'translateY(-5px)' : 'translateY(0)',
          boxShadow: isHovered 
            ? '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' 
            : '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
          cursor: 'pointer',
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div style={{ 
          fontSize: '2.5rem', 
          marginBottom: '0.75rem',
          transition: 'transform 0.3s ease',
          transform: isHovered ? 'scale(1.1)' : 'scale(1)',
        }}>
          {reporte.icono}
        </div>
        <h4 style={{ 
          margin: '0.5rem 0', 
          color: '#111827',
          fontSize: '1.1rem',
          fontWeight: '600'
        }}>
          {reporte.titulo}
        </h4>
        <p style={{ 
          margin: 0, 
          fontSize: '0.875rem', 
          color: '#6b7280',
          lineHeight: '1.5'
        }}>
          {reporte.descripcion}
        </p>
      </article>
    </Link>
  );
}