// app/reports/2/page.js
import { db } from '@/lib/db';
import Link from 'next/link';
import { z } from 'zod';

/**
 * Reporte 2 - Análisis de Clientes
 *
 * VIEW usada: vw_analisis_clientes
 * Grain: Cada fila representa un cliente
 * Métricas:
 *   - cantidad_ordenes (COUNT)
 *   - total_gastado (SUM)
 *   - ranking por actividad (RANK)
 * SQL features:
 *   - CTE (WITH) para cálculos intermedios
 *   - RANK() OVER(...) para ranking
 *   - CASE / COALESCE para segmentación y manejo de nulls
 * Verify:
 *   SELECT * FROM vw_analisis_clientes LIMIT 5;
 *   SELECT COUNT(*) FROM vw_analisis_clientes;
 */

export default async function ReporteDos({ searchParams }) {
  const params = searchParams ?? {};

  // Validación de parámetros con Zod
  const querySchema = z.object({
    segmento: z.enum(['VIP', 'FRECUENTE', 'OCASIONAL']).nullable().optional(),
    page: z.string().regex(/^\d+$/).optional()
  });

  const parsed = querySchema.safeParse(params);

  const segmento = parsed.success ? parsed.data.segmento ?? null : null;
  const paginaActual = parsed.success ? Number(parsed.data.page ?? 1) : 1;

  const limite = 15;
  const offset = (paginaActual - 1) * limite;

  // Llamadas server-side seguras
  const filas = await db.getAnalisisClientes({
    segmento,
    limit: limite,
    offset
  });

  const totalRegistros = await db.countClientes(segmento);
  const totalPaginas = Math.ceil(totalRegistros / limite);

  // KPI destacado
  const gastoTotalPagina = filas.reduce((sum, f) => sum + f.total_gastado, 0);

  return (
    <div style={{ padding: '2rem' }}>
      {/* Link volver */}
      <Link
        href="/"
        style={{
          color: '#2563eb',
          textDecoration: 'none',
          marginBottom: '1rem',
          display: 'inline-block'
        }}
      >
        ← Volver a reportes
      </Link>

      {/* Header */}
      <div style={{
        background: 'white',
        padding: '2rem',
        borderRadius: '8px',
        marginBottom: '1rem'
      }}>
        <h2 style={{ marginBottom: '0.5rem' }}>
          👤 Análisis de Clientes
        </h2>
        <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
          Clasificación de clientes basada en actividad acumulada,
          con segmentación y paginación server-side.
        </p>
        <code style={{
          background: '#f3f4f6',
          padding: '0.25rem 0.5rem',
          borderRadius: '4px',
          fontSize: '0.85rem'
        }}>
          vw_analisis_clientes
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
        Total de clientes en esta página: {filas.length} — Gasto total: ${gastoTotalPagina.toLocaleString()}
      </div>

      {/* SQL features */}
      <div style={{
        background: '#eef2ff',
        padding: '1rem',
        borderRadius: '8px',
        marginBottom: '1rem'
      }}>
        <strong>SQL aplicado:</strong> CTE (WITH), RANK(), CASE, COALESCE
      </div>

      {/* Filtros */}
      <div style={{
        background: 'white',
        padding: '1rem',
        borderRadius: '8px',
        marginBottom: '1rem'
      }}>
        <strong>Filtrar por segmento:</strong>
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
          <Filtro href="/reports/2" activo={!segmento}>Todos</Filtro>
          <Filtro href="/reports/2?segmento=VIP" activo={segmento === 'VIP'}>VIP</Filtro>
          <Filtro href="/reports/2?segmento=FRECUENTE" activo={segmento === 'FRECUENTE'}>Frecuente</Filtro>
          <Filtro href="/reports/2?segmento=OCASIONAL" activo={segmento === 'OCASIONAL'}>Ocasional</Filtro>
        </div>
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
            <tr style={{ background: '#f9fafb' }}>
              <th style={th}>Posición</th>
              <th style={th}>Cliente</th>
              <th style={{ ...th, textAlign: 'right' }}>Compras</th>
              <th style={{ ...th, textAlign: 'right' }}>Gasto Total</th>
              <th style={{ ...th, textAlign: 'center' }}>Segmento</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((f, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid #e5e7eb' }}>
                <td style={tdStrong}>{offset + idx + 1}</td>
                <td style={td}>{f.nombre}</td>
                <td style={{ ...td, textAlign: 'right' }}>{f.cantidad_ordenes}</td>
                <td style={{ ...td, textAlign: 'right', fontWeight: 'bold' }}>
                  ${Number(f.total_gastado).toLocaleString()}
                </td>
                <td style={{ ...td, textAlign: 'center' }}>
                  <span style={{
                    background: '#4f46e5',
                    color: 'white',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '999px',
                    fontSize: '0.8rem'
                  }}>
                    {f.segmento_cliente}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      {totalPaginas > 1 && (
        <div style={{
          display: 'flex',
          gap: '0.75rem',
          justifyContent: 'center',
          marginTop: '1rem'
        }}>
          {paginaActual > 1 && (
            <Pagina
              href={`/reports/2?page=${paginaActual - 1}${segmento ? `&segmento=${segmento}` : ''}`}
            >
              Anterior
            </Pagina>
          )}
          <span style={{ padding: '0.5rem 1rem' }}>
            Página {paginaActual} de {totalPaginas}
          </span>
          {paginaActual < totalPaginas && (
            <Pagina
              href={`/reports/2?page=${paginaActual + 1}${segmento ? `&segmento=${segmento}` : ''}`}
            >
              Siguiente
            </Pagina>
          )}
        </div>
      )}

      {/* Gráfico opcional */}
      {/* <div style={{ marginTop: '2rem' }}>
        <BarChart data={filas.map(f => ({ name: f.nombre, value: f.total_gastado }))} />
      </div> */}
    </div>
  );
}

/* Componentes reutilizables */
function Filtro({ href, activo, children }) {
  return (
    <Link
      href={href}
      style={{
        padding: '0.5rem 1rem',
        background: activo ? '#2563eb' : '#f3f4f6',
        color: activo ? 'white' : '#374151',
        borderRadius: '4px',
        textDecoration: 'none',
        fontSize: '0.9rem'
      }}
    >
      {children}
    </Link>
  );
}

function Pagina({ href, children }) {
  return (
    <Link
      href={href}
      style={{
        padding: '0.5rem 1rem',
        background: '#2563eb',
        color: 'white',
        borderRadius: '4px',
        textDecoration: 'none'
      }}
    >
      {children}
    </Link>
  );
}

/* Estilos de tabla */
const th = { padding: '0.75rem', textAlign: 'left' };
const td = { padding: '0.75rem' };
const tdStrong = { padding: '0.75rem', fontWeight: 'bold', color: '#1d4ed8' };
