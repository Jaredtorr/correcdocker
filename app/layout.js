export const metadata = {
  title: 'Sistema de Análisis Empresarial',
  description: 'Sistema de reportes con PostgreSQL Views',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body
        style={{
          margin: 0,
          fontFamily: 'system-ui, sans-serif',
          backgroundColor: '#f5f5f5',
        }}
      >
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          
          <header
            style={{
              background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
              color: '#ffffff',
              padding: '1.5rem 2rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            }}
          >
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
              <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: '700' }}>
                🚀 Sistema de Análisis Empresarial
              </h1>
              <span style={{ fontSize: '0.9rem', opacity: 0.95 }}>
                Plataforma de Reportes 
              </span>
            </div>
          </header>

          <main
            style={{
              flex: 1,
              padding: '2rem',
              maxWidth: '1200px',
              margin: '0 auto',
              width: '100%',
            }}
          >
            {children}
          </main>

        </div>
      </body>
    </html>
  );
}