import Link from 'next/link';
import { db } from '@/lib/db';
import { validateClientesFilter } from '@/lib/validations';

export default async function Reporte2({ searchParams }) {
  const query = await searchParams;

  const filters = validateClientesFilter({
    segmento: query.segmento,
    page: query.page ?? '1',
    limit: query.limit ?? '20'
  });

  const start = (filters.page - 1) * filters.limit;

  const clientes = await db.getAnalisisClientes({
    segmento: filters.segmento,
    limit: filters.limit,
    offset: start
  });

  const totalRegistros = await db.countClientes(filters.segmento);
  const paginas = Math.ceil(totalRegistros / filters.limit);

  return (
    <section>
      <Link href="/" style={{ display: 'inline-block', marginBottom: '1rem', color: '#2563eb' }}>
        ⬅ Inicio
      </Link>

      <header style={{ background: '#ffffff', padding: '1.75rem', borderRadius: '10px', marginBottom: '1rem' }}>
        <h2 style={{ marginBottom: '0.25rem' }}>Segmentación de Clientes</h2>
        <small style={{ color: '#6b7280' }}>
          Ranking dinámico con filtros y paginación validada
        </small>
      </header>

      <aside style={{ background: '#eef2ff', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
        <strong>Filtros disponibles</strong>
        <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <SegmentLink active={!filters.segmento} href="/reports/2">Todos</SegmentLink>
          {['VIP', 'Regular', 'Activo', 'Nuevo'].map(seg => (
            <SegmentLink
              key={seg}
              active={filters.segmento === seg}
              href={`/reports/2?segmento=${seg}`}
            >
              {seg}
            </SegmentLink>
          ))}
        </div>
      </aside>

      <div style={{ background: '#ffffff', borderRadius: '10px', padding: '1.5rem', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderSpacing: 0 }}>
          <thead>
            <tr style={{ background: '#f3f4f6' }}>
              <Th>#</Th>
              <Th>Cliente</Th>
              <Th align="right">Órdenes</Th>
              <Th align="right">Gasto</Th>
              <Th align="center">Grupo</Th>
            </tr>
          </thead>
          <tbody>
            {clientes.map((c) => (
              <tr key={c.orden_valor} style={{ borderBottom: '1px solid #e5e7eb' }}>
                <Td bold>{c.orden_valor}</Td>
                <Td>{c.nombre}</Td>
                <Td align="right">{c.cantidad_ordenes}</Td>
                <Td align="right" color="#047857">
                  ${Number(c.total_gastado).toLocaleString()}
                </Td>
                <Td align="center">
                  <span style={{
                    padding: '0.25rem 0.6rem',
                    borderRadius: '999px',
                    fontSize: '0.75rem',
                    background: '#111827',
                    color: 'white'
                  }}>
                    {c.segmento_cliente}
                  </span>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {paginas > 1 && (
        <footer style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
          {filters.page > 1 && (
            <PagerLink
              page={filters.page - 1}
              segmento={filters.segmento}
              label="Anterior"
            />
          )}

          <span style={{ padding: '0.5rem 1rem', background: '#fff', borderRadius: '6px' }}>
            {filters.page} / {paginas}
          </span>

          {filters.page < paginas && (
            <PagerLink
              page={filters.page + 1}
              segmento={filters.segmento}
              label="Siguiente"
            />
          )}
        </footer>
      )}
    </section>
  );
}


function SegmentLink({ href, active, children }) {
  return (
    <Link href={href} style={{
      padding: '0.4rem 0.9rem',
      borderRadius: '999px',
      textDecoration: 'none',
      background: active ? '#4f46e5' : '#e5e7eb',
      color: active ? 'white' : '#1f2937',
      fontSize: '0.85rem'
    }}>
      {children}
    </Link>
  );
}

function PagerLink({ page, segmento, label }) {
  const url = `/reports/2?page=${page}${segmento ? `&segmento=${segmento}` : ''}`;
  return (
    <Link href={url} style={{
      padding: '0.5rem 1.25rem',
      background: '#2563eb',
      color: 'white',
      borderRadius: '6px',
      textDecoration: 'none'
    }}>
      {label}
    </Link>
  );
}

function Th({ children, align }) {
  return (
    <th style={{ padding: '0.75rem', textAlign: align ?? 'left', fontSize: '0.85rem' }}>
      {children}
    </th>
  );
}

function Td({ children, align, bold, color }) {
  return (
    <td style={{
      padding: '0.75rem',
      textAlign: align ?? 'left',
      fontWeight: bold ? 600 : 400,
      color: color ?? '#111827'
    }}>
      {children}
    </td>
  );
}
