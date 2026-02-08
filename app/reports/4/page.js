// app/reports/1/page.js
import { db } from '@/lib/db';
import Link from 'next/link';

/**
 * Reporte 1 - Resumen por Estado de Órdenes
 *
 * VIEW usada: vw_resumen_ordenes_estado
 * Grain: cada fila representa un estado de orden
 * Métricas:
 *   - total_ordenes (COUNT)
 *   - valor_total (SUM)
 *   - valor_promedio (AVG)
 *   - porcentaje_ordenes (calculado)
 * SQL features: SUM, COUNT, AVG, CASE, ROUND, GROUP BY, HAVING
 * Verify:
 *   SELECT * FROM vw_resumen_ordenes_estado LIMIT 5;
 *   SELECT COUNT(*) FROM vw_resumen_ordenes_estado;
 */

export default async function ResumenOrdenes() {
  const resumen = await db.getEstadoOrdenes();

  // KPI destacado
  const totalOrdenes = resumen.reduce((sum, r) => sum + r.total_ordenes, 0);
  const montoTotal = resumen.reduce((sum, r) => sum + r.valor_total, 0);

  return (
    <section style={{ padding: '2rem' }}>
      <Link href="/" style={{ color: '#2563eb', textDecoration: 'none' }}>
        ⬅ Volver al panel
      </Link>

      {/* Header */}
      <header style={{ marginTop: '1rem', marginBottom: '1.5rem' }}>
        <h1>📦 Resumen de Órdenes</h1>
        <p style={{ color: '#6b7280' }}>
          Análisis general del comportamiento de las órdenes por estado
        </p>
      </header>

      {/* KPI destacado */}
      <div style={{
        background: '#fef3c7',
        padding: '1rem 1.5rem',
        borderRadius: '8px',
        marginBottom: '1rem',
        fontWeight: 'bold'
      }}>
        Total Órdenes: {totalOrdenes} — Monto Total: ${montoTotal.toLocaleString()}
      </div>

      {/* SQL features */}
      <div style={{
        background: '#ecfeff',
        padding: '1rem',
        borderRadius: '6px',
        marginBottom: '1rem'
      }}>
        <strong>Consulta SQL aplicada:</strong> agregaciones SUM/COUNT/AVG, porcentajes, CASE, ROUND, GROUP BY, HAVING
      </div>

      {/* Tabla */}
      <div style={{ background: 'white', borderRadius: '8px', padding: '1.5rem', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f3f4f6' }}>
              <th style={thStyle}>Estado</th>
              <th style={{ ...thStyle, textAlign: 'right' }}>Órdenes</th>
              <th style={{ ...thStyle, textAlign: 'right' }}>Monto total</th>
              <th style={{ ...thStyle, textAlign: 'right' }}>Ticket promedio</th>
              <th style={{ ...thStyle, textAlign: 'right' }}>Participación</th>
              <th style={{ ...thStyle, textAlign: 'center' }}>Prioridad</th>
            </tr>
          </thead>
          <tbody>
            {resumen.map((item, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid #e5e7eb' }}>
                <td style={{ ...tdStyle, textTransform: 'capitalize', fontWeight: '500' }}>
                  {item.status}
                </td>
                <td style={{ ...tdStyle, textAlign: 'right' }}>{item.total_ordenes}</td>
                <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 'bold' }}>
                  ${Number(item.valor_total).toLocaleString()}
                </td>
                <td style={{ ...tdStyle, textAlign: 'right' }}>
                  ${Number(item.valor_promedio).toLocaleString()}
                </td>
                <td style={{ ...tdStyle, textAlign: 'right' }}>{item.porcentaje_ordenes}%</td>
                <td style={{ ...tdStyle, textAlign: 'center' }}>
                  <NivelUrgencia nivel={item.prioridad_atencion} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Gráfico opcional */}
      {/* <div style={{ marginTop: '2rem' }}>
        <PieChart data={resumen.map(r => ({ name: r.status, value: r.total_ordenes }))} />
      </div> */}
    </section>
  );
}

/* Componentes pequeños */
function NivelUrgencia({ nivel }) {
  const mapaColores = {
    'URGENTE': '#dc2626',
    'NORMAL': '#2563eb',
    'BAJA': '#16a34a'
  };

  return (
    <span
      style={{
        background: mapaColores[nivel] || '#6b7280',
        color: 'white',
        padding: '0.3rem 0.8rem',
        borderRadius: '14px',
        fontSize: '0.8rem',
        fontWeight: '500'
      }}
    >
      {nivel}
    </span>
  );
}

const thStyle = { padding: '0.75rem', textAlign: 'left' };
const tdStyle = { padding: '0.75rem' };
