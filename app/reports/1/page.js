// app/reports/1/page.js
import { db } from '@/lib/db';
import Link from 'next/link';

/**
 * Reporte 1 - Resumen por Estado de Órdenes
 *
 * VIEW usada: vw_resumen_ordenes_estado
 * Grain: Cada fila representa un estado de orden
 * Métricas:
 *   - total_ordenes (COUNT)
 *   - valor_total (SUM)
 *   - monto_promedio (AVG)
 *   - porcentaje_estado (ratio)
 * SQL features usados:
 *   SUM, COUNT, AVG, GROUP BY, HAVING, CASE, ROUND
 * Por qué: 
 *   GROUP BY para agrupar por estado
 *   HAVING para filtrar estados relevantes
 *   CASE para calcular prioridad según porcentaje
 * Verify queries:
 *   SELECT * FROM vw_resumen_ordenes_estado LIMIT 5;
 *   SELECT SUM(cantidad_ordenes) FROM vw_resumen_ordenes_estado;
 */

export default async function ReporteUno() {
  // Server-side fetching seguro
  const rows = await db.getEstadoOrdenes();

  // KPI destacado: total de órdenes
  const totalOrdenes = rows.reduce((sum, r) => sum + r.total_ordenes, 0);

  return (
    <div style={{ padding: '2rem' }}>
      {/* Link regresar */}
      <Link
        href="/"
        style={{
          color: '#2563eb',
          textDecoration: 'none',
          marginBottom: '1rem',
          display: 'inline-block'
        }}
      >
        ← Regresar a Reportes
      </Link>

      {/* Header del reporte */}
      <div style={{
        background: 'white',
        padding: '2rem',
        borderRadius: '8px',
        marginBottom: '1rem'
      }}>
        <h2 style={{ marginBottom: '0.5rem' }}>
          📈 Resumen por Estado de Órdenes
        </h2>

        <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
          Este reporte muestra el comportamiento agregado por estado de orden,
          permitiendo identificar cuáles concentran mayor impacto.
        </p>

        <code style={{
          background: '#f3f4f6',
          padding: '0.25rem 0.5rem',
          borderRadius: '4px',
          fontSize: '0.85rem'
        }}>
          vw_resumen_ordenes_estado
        </code>
      </div>

      {/* KPI destacado */}
      <div style={{
        background: '#e0f2fe',
        padding: '1rem 1.5rem',
        borderRadius: '8px',
        marginBottom: '1rem',
        fontSize: '1.1rem',
        fontWeight: 'bold'
      }}>
        Total de Órdenes: {totalOrdenes}
      </div>

      {/* SQL features */}
      <div style={{
        background: '#ecfeff',
        padding: '1rem',
        borderRadius: '8px',
        marginBottom: '1rem'
      }}>
        <strong>SQL utilizado:</strong> SUM, COUNT, AVG, GROUP BY, HAVING, CASE, ROUND
      </div>

      {/* Tabla */}
      <div style={{
        background: 'white',
        padding: '2rem',
        borderRadius: '8px',
        overflowX: 'auto'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
              <th style={th}>Posición</th>
              <th style={th}>Estado</th>
              <th style={{ ...th, textAlign: 'right' }}>Total Órdenes</th>
              <th style={{ ...th, textAlign: 'right' }}>Monto Total</th>
              <th style={{ ...th, textAlign: 'center' }}>Prioridad</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid #e5e7eb' }}>
                <td style={tdBold}>{idx + 1}</td>
                <td style={td}>{r.status}</td>
                <td style={{ ...td, textAlign: 'right' }}>{r.total_ordenes}</td>
                <td style={{ ...td, textAlign: 'right', fontWeight: 'bold' }}>
                  ${Number(r.valor_total).toLocaleString()}
                </td>
                <td style={{ ...td, textAlign: 'center' }}>
                  <StatusBadge value={r.prioridad_atencion} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Gráfico opcional */}
      {/* <div style={{ marginTop: '2rem' }}>
        <BarChart data={rows.map(r => ({ name: r.status, value: r.porcentaje_estado }))} />
      </div> */}
    </div>
  );
}

/* Componentes pequeños */

function StatusBadge({ value }) {
  const palette = {
    URGENTE: '#dc2626',
    NORMAL: '#2563eb',
    BAJA: '#16a34a'
  };

  return (
    <span style={{
      background: palette[value] || '#6b7280',
      color: 'white',
      padding: '0.25rem 0.75rem',
      borderRadius: '999px',
      fontSize: '0.8rem',
      fontWeight: 500
    }}>
      {value}
    </span>
  );
}

/* estilos reutilizables */
const th = {
  padding: '0.75rem',
  textAlign: 'left'
};

const td = {
  padding: '0.75rem'
};

const tdBold = {
  padding: '0.75rem',
  fontWeight: 'bold',
  color: '#2563eb'
};
