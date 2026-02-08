import { db } from '@/lib/db';
import ReportCard from './components/ReportCard';
import KPICard from './components/KPICard';

export default async function HomePage() {
  const [ejecutivo] = await db.getReporteEjecutivo();

  const reportes = [
    {
      id: 1,
      titulo: 'Ventas por Categoría',
      descripcion: 'Comparativo de ingresos por tipo de producto',
      icono: '📈',
      color: '#3b82f6',
      gradiente: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
    },
    {
      id: 2,
      titulo: 'Análisis de Clientes',
      descripcion: 'Clasificación de clientes según comportamiento',
      icono: '🧑‍💼',
      color: '#8b5cf6',
      gradiente: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
    },
    {
      id: 3,
      titulo: 'Productos Top',
      descripcion: 'Productos con mayor rotación de ventas',
      icono: '🏷️',
      color: '#ec4899',
      gradiente: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
    },
    {
      id: 4,
      titulo: 'Estado de Órdenes',
      descripcion: 'Seguimiento del ciclo de vida de órdenes',
      icono: '🧾',
      color: '#f59e0b',
      gradiente: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    },
    {
      id: 5,
      titulo: 'Reporte Ejecutivo',
      descripcion: 'Indicadores clave del negocio',
      icono: '⭐',
      color: '#10b981',
      gradiente: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    },
  ];

  return (
    <section style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
      <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1 style={{ 
          fontSize: '2.5rem', 
          fontWeight: 'bold', 
          background: 'linear-gradient(135deg, #dc2626, #f97316)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '0.5rem'
        }}>
          🚀 Centro de Análisis Empresarial
        </h1>
        <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>
          Sistema Integral Reportes
        </p>
      </div>

      <div
        style={{
          background: 'linear-gradient(135deg, #7c2d12 0%, #9a3412 50%, #c2410c 100%)',
          color: '#ffffff',
          padding: '2.5rem',
          borderRadius: '20px',
          marginBottom: '3rem',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.1)',
        }}
      >
        <h2 style={{ marginTop: 0, fontSize: '1.8rem', marginBottom: '1.5rem' }}>
          💼 Indicadores Principales
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.5rem',
          }}
        >
          <KPICard 
            label="Clientes Activos" 
            value={ejecutivo.clientes_activos}
            icono="👥"
          />
          <KPICard 
            label="Productos Registrados" 
            value={ejecutivo.total_productos}
            icono="📦"
          />
          <KPICard 
            label="Órdenes Totales" 
            value={ejecutivo.total_ordenes}
            icono="🛒"
          />
          <KPICard 
            label="Salud del Negocio" 
            value={ejecutivo.health_score_negocio}
            icono="💚"
            especial={true}
          />
        </div>
      </div>

      <h3 style={{ 
        fontSize: '1.5rem', 
        marginBottom: '1.5rem',
        color: '#111827',
        fontWeight: '600'
      }}>
        📋 Módulos de Reportería
      </h3>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1.5rem',
        }}
      >
        {reportes.map((r) => (
          <ReportCard key={r.id} reporte={r} />
        ))}
      </div>
    </section>
  );
}