/*
=====================================================
Archivo: db/roles.sql
=====================================================
Propósito:
Crear rol de aplicación con principio de mínimo privilegio.
*/

DO
$$
BEGIN
  IF NOT EXISTS (
    SELECT FROM pg_roles WHERE rolname = 'reports_app_user'
  ) THEN
    EXECUTE format(
      'CREATE ROLE %I LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT',
      'reports_app_user',
      'ReportsAppPass123!'
    );
  END IF;
END
$$;

-- Permitir conexión a la base de datos
GRANT CONNECT ON DATABASE reports TO reports_app_user;

-- Permitir uso del schema
GRANT USAGE ON SCHEMA public TO reports_app_user;

-- Revocar todos los privilegios sobre tablas
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM reports_app_user;

-- Otorgar solo SELECT sobre VIEWS
GRANT SELECT ON vw_categoria_desempeno,
                 vw_clientes_valor,
                 vw_productos_desempeno,
                 vw_resumen_ordenes_estado,
                 vw_dashboard_ejecutivo
TO reports_app_user;

-- Evitar privilegios futuros
ALTER DEFAULT PRIVILEGES IN SCHEMA public
REVOKE ALL ON TABLES FROM reports_app_user;
