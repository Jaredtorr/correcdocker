// app/reports/3/page.js
import { db } from '@/lib/db';
import Link from 'next/link';
import { z } from 'zod';

/**
 * Reporte 3 - Ranking de Productos
 *
 * VIEW usada: vw_productos_top
 * Grain: Cada fila representa un producto
 * Métricas:
 *   - unidades_vendidas (SUM)
 *   - ingresos_totales (SUM)
 *   - stock_actual (CURRENT)
 * SQL features:
 *   - funciones de ranking (RANK() OVER)
 *   - CASE para alertas de inventario
 *   - agregaciones SUM
 * Verify:
 *   SELECT * FROM vw_productos_top LIMIT 5;
 *   SELECT SUM(unidades_vendidas) FROM vw_productos_top;
 */

export default async function ReporteProductos({ searchParams }) {
  const params = searchParams ?? {};

  // Validación de query params con Zod
  const querySchema = z.object({
    p: z.string().regex(/^\d+$/).optional()
  });

  const parsed = querySchema.safeParse(params);
  const currentPage = parsed.success ? Number(parsed.data.p ?? 1) : 1;

  const itemsPerPage = 8;
  const offset = (currentPage - 1) * itemsPerPage;

  // Server-side fetching seguro
  const productos = await db.getProductosTop({ limit: itemsPerPage, offset });
  const totalRegistros = await db.countProductos();
  const totalIngresos = productos.reduce((sum, p) => sum + p.ingresos_totales, 0);
  const totalUnidades = productos.reduce((sum, p) => sum + p.unidades_vendidas, 0);
  const totalPaginas = Math.ceil(totalRegistros / itemsPerPage);

  return (
    <section style={{ padding: '2rem' }}>
      <Link href="/" style={{ textDecoration: 'none', color: '#2563eb' }}>
        ⬅ Regresar al inicio
      </Link>

      {/* Header */}
      <header style={{ marginTop: '1rem', marginBottom: '1.5rem' }}>
        <h1>📊 Ranking de Productos</h1>
        <p style={{ color: '#6b7280' }}>
          Productos ordenados por ventas con control de inventario
        </p>
      </header>

      {/* KPI destacado */}
      <div style={{
        background: '#e0f2fe',
        padding: '1rem 1.5rem',
        borderRadius: '8px',
        marginBottom: '1rem',
        fontWeight: 'bold'
      }}>
        Total Unidades: {totalUnidades} — Ingresos Totales: ${totalIngresos.toLocaleString()}
      </div>

      {/* SQL features */}
      <div style={{ background: '#ecfeff', padding: '1rem', borderRadius: '6px', marginBottom: '1rem' }}>
        <strong>Consulta SQL:</strong> funciones de ranking, condiciones CASE y agregaciones SUM
      </div>

      {/* Tabla */}
      <div style={{ overflowX: 'auto', background: 'white', borderRadius: '8px', padding: '1.5rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f3f4f6' }}>
              <th style={thStyle}>#</th>
              <th style={thStyle}>Producto</th>
              <th style={thStyle}>Categoría</th>
              <th style={{ ...thStyle, textAlign: 'right' }}>Ventas</th>
              <th style={{ ...thStyle, textAlign: 'right' }}>Stock</th>
              <th style={{ ...thStyle, textAlign: 'right' }}>Total $</th>
              <th style={{ ...thStyle, textAlign: 'center' }}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((item, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid #e5e7eb' }}>
                <td style={tdStyle}>{item.ranking_ventas}</td>
                <td style={tdStyle}>{item.producto}</td>
                <td style={tdStyle}>{item.categoria}</td>
                <td style={{ ...tdStyle, textAlign: 'right' }}>{item.unidades_vendidas}</td>
                <td style={{ ...tdStyle, textAlign: 'right' }}>{item.stock_actual}</td>
                <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 'bold' }}>
                  ${Number(item.ingresos_totales).toLocaleString()}
                </td>
                <td style={{ ...tdStyle, textAlign: 'center' }}>
                  <EstadoInventario nivel={item.alerta_inventario} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      <footer style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
        {currentPage > 1 && (
          <Link href={`/reports/3?p=${currentPage - 1}`} style={linkStyle}>
            ⬅ Anterior
          </Link>
        )}
        <span style={{ padding: '0.5rem 1rem' }}>Página {currentPage} de {totalPaginas}</span>
        {currentPage < totalPaginas && (
          <Link href={`/reports/3?p=${currentPage + 1}`} style={linkStyle}>
            Siguiente ➡
          </Link>
        )}
      </footer>

      {/* Gráfico opcional */}
      {/* <div style={{ marginTop: '2rem' }}>
        <BarChart data={productos.map(p => ({ name: p.producto, value: p.ingresos_totales }))} />
      </div> */}
    </section>
  );
}

/* Componentes pequeños */
function EstadoInventario({ nivel }) {
  const estilos = {
    'Sin Stock': '#dc2626',
    'Stock Bajo': '#ea580c',
    'Stock Moderado': '#ca8a04',
    'Stock Suficiente': '#16a34a'
  };
  return (
    <span
      style={{
        background: estilos[nivel] || '#6b7280',
        color: 'white',
        padding: '0.3rem 0.8rem',
        borderRadius: '12px',
        fontSize: '0.8rem'
      }}
    >
      {nivel}
    </span>
  );
}

/* Estilos tabla y links */
const thStyle = { padding: '0.75rem', textAlign: 'left' };
const tdStyle = { padding: '0.75rem' };
const linkStyle = { padding: '0.5rem 1rem', background: '#2563eb', color: 'white', borderRadius: '6px', textDecoration: 'none' };
