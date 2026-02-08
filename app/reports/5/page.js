// app/reports/5/page.js
import { db } from '@/lib/db';
import Link from 'next/link';

/**
 * Reporte 5 - Panel Ejecutivo
 *
 * VIEW usada: vw_panel_ejecutivo
 * Grain: una fila por negocio (resumen global)
 * Métricas:
 *   - health_score_negocio (CASE/COALESCE)
 *   - tasa_exito_ordenes (AVG/porcentaje)
 *   - total_clientes / clientes_activos
 *   - total_productos / unidades_inventario / precio_promedio
 *   - total_ordenes / ordenes_exitosas / ingresos_totales / ticket_promedio
 * SQL features: CTEs encadenados, COALESCE, agregaciones globales SUM/AVG, CASE
 * Verify:
 *   SELECT * FROM vw_panel_ejecutivo;
 *   SELECT COUNT(*) FROM vw_panel_ejecutivo;
 */

export default async function PanelEjecutivo() {
  const [resumen] = await db.getReporteEjecutivo();

  const estadoColor =
    resumen.health_score_negocio === 'SALUDABLE'
      ? '#16a34a'
      : resumen.health_score_negocio === 'ESTABLE'
      ? '#f59e0b'
      : '#dc2626';

  return (
    <section style={{ padding: '2rem' }}>

      <Link href="/" style={{ color: '#2563eb', textDecoration: 'none' }}>
        ⬅ Regresar
      </Link>

      <header style={{ marginTop: '1rem', marginBottom: '1.5rem' }}>
        <h1>📊 Panel Ejecutivo</h1>
        <p style={{ color: '#6b7280' }}>
          Indicadores clave consolidados para toma de decisiones
        </p>
      </header>

      {/* Estado general */}
      <div
        style={{
          background: estadoColor,
          color: 'white',
          padding: '2rem',
          borderRadius: '10px',
          textAlign: 'center',
          marginBottom: '2rem'
        }}
      >
        <h2 style={{ marginBottom: '0.5rem' }}>Estado General del Negocio</h2>
        <div style={{ fontSize: '2.8rem', fontWeight: 'bold' }}>
          {resumen.health_score_negocio}
        </div>
        <p style={{ opacity: 0.9 }}>
          Tasa de éxito: {resumen.tasa_exito_ordenes}%
        </p>
      </div>

      {/* Tarjetas KPI */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1rem'
        }}
      >
        <ResumenCard
          titulo="👥 Clientes"
          items={[
            { etiqueta: 'Totales', valor: resumen.total_clientes },
            { etiqueta: 'Activos', valor: resumen.clientes_activos, resaltar: true }
          ]}
        />

        <ResumenCard
          titulo="📦 Inventario"
          items={[
            { etiqueta: 'Productos', valor: resumen.total_productos },
            { etiqueta: 'Existencias', valor: resumen.unidades_inventario },
            { etiqueta: 'Precio medio', valor: `$${Number(resumen.precio_promedio).toFixed(2)}` }
          ]}
        />

        <ResumenCard
          titulo="💵 Ventas"
          items={[
            { etiqueta: 'Órdenes', valor: resumen.total_ordenes },
            { etiqueta: 'Exitosas', valor: resumen.ordenes_exitosas, resaltar: true },
            { etiqueta: 'Ingresos', valor: `$${Number(resumen.ingresos_totales).toLocaleString()}`, resaltar: true },
            { etiqueta: 'Ticket promedio', valor: `$${Number(resumen.ticket_promedio).toLocaleString()}` }
          ]}
        />
      </div>

      {/* Gráfico opcional */}
      {/* <div style={{ marginTop: '2rem' }}>
        <LineChart data={[...]} />
      </div> */}
    </section>
  );
}

function ResumenCard({ titulo, items }) {
  return (
    <div
      style={{
        background: 'white',
        borderRadius: '8px',
        padding: '1.5rem',
        border: '1px solid #e5e7eb'
      }}
    >
      <h3 style={{ marginBottom: '1rem' }}>{titulo}</h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {items.map((item, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>
              {item.etiqueta}
            </span>
            <span
              style={{
                fontWeight: item.resaltar ? 'bold' : 'normal',
                color: item.resaltar ? '#2563eb' : '#111827'
              }}
            >
              {item.valor}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
