import { db } from '@/lib/db';
import { validateProductosFilter } from '@/lib/validations';
import Link from 'next/link';

export default async function Reporte3({ searchParams }) {
  const params = await searchParams;

  const { page, limit } = validateProductosFilter({
    page: params.page ?? '1',
    limit: params.limit ?? '10',
  });

  const offset = (page - 1) * limit;

  const productos = await db.getProductosTop({ limit, offset });
  const total = await db.countProductos();
  const pages = Math.ceil(total / limit);

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <Link href="/" style={{ color: '#2563eb', textDecoration: 'none' }}>
        ⬅ Regresar al panel
      </Link>

      <header style={{ background: '#0f172a', color: 'white', padding: '1.5rem', borderRadius: '10px' }}>
        <h2 style={{ margin: 0 }}>🏆 Ranking de Productos</h2>
        <p style={{ marginTop: '0.5rem', opacity: 0.8 }}>
          Productos ordenados por desempeño comercial y estado de inventario
        </p>
      </header>

      <div style={{ background: '#f1f5f9', padding: '1rem', borderRadius: '8px' }}>
        <strong>Validaciones activas:</strong> paginación segura con Zod
      </div>

      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {productos.map((p, index) => (
          <div
            key={index}
            style={{
              background: 'white',
              borderRadius: '10px',
              padding: '1rem 1.25rem',
              border: '1px solid #e5e7eb',
              display: 'grid',
              gridTemplateColumns: '40px 1fr auto',
              alignItems: 'center',
              gap: '1rem',
            }}
          >
            <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#7c3aed' }}>
              #{p.ranking_ventas}
            </div>

            <div>
              <div style={{ fontWeight: 600 }}>{p.producto}</div>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                {p.categoria} · {p.unidades_vendidas} vendidas
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 600 }}>
                ${Number(p.ingresos_totales).toLocaleString()}
              </div>
              <StockIndicator estado={p.alerta_inventario} stock={p.stock_actual} />
            </div>
          </div>
        ))}
      </div>

      {pages > 1 && (
        <footer style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
          {page > 1 && (
            <PagerLink href={`/reports/3?page=${page - 1}`} label="Anterior" />
          )}

          <span style={{ alignSelf: 'center' }}>
            Página {page} / {pages}
          </span>

          {page < pages && (
            <PagerLink href={`/reports/3?page=${page + 1}`} label="Siguiente" />
          )}
        </footer>
      )}
    </section>
  );
}

function StockIndicator({ estado, stock }) {
  const map = {
    'SIN STOCK': { color: '#dc2626', icon: '⛔' },
    'CRÍTICO': { color: '#ea580c', icon: '⚠️' },
    'BAJO': { color: '#ca8a04', icon: '📉' },
    'NORMAL': { color: '#16a34a', icon: '✅' },
  };

  const config = map[estado] ?? { color: '#475569', icon: '❔' };

  return (
    <div style={{ fontSize: '0.8rem', color: config.color }}>
      {config.icon} {estado} ({stock})
    </div>
  );
}

function PagerLink({ href, label }) {
  return (
    <Link
      href={href}
      style={{
        padding: '0.4rem 0.9rem',
        background: '#7c3aed',
        color: 'white',
        borderRadius: '6px',
        textDecoration: 'none',
        fontSize: '0.9rem',
      }}
    >
      {label}
    </Link>
  );
}
