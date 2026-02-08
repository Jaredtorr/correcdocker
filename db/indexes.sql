/*
=====================================================
Archivo: db/indexes.sql
=====================================================
Propósito:
Optimizar rendimiento de las VIEWS de reportes
sobre joins, filtros y agregaciones.

Notas:
- Validar con EXPLAIN (ANALYZE) para mostrar performance.
- Explicar en README por qué cada índice ayuda.
*/

-- 1️⃣ Índice sobre ordenes.status
-- Ayuda a filtrar órdenes canceladas / exitosas en vw_categoria_desempeno y vw_productos_desempeno
CREATE INDEX IF NOT EXISTS idx_ordenes_status
ON ordenes (status);

-- 2️⃣ Índice sobre orden_detalles.producto_id
-- Optimiza JOIN orden_detalles ↔ productos en vw_categoria_desempeno y vw_productos_desempeno
CREATE INDEX IF NOT EXISTS idx_orden_detalles_producto
ON orden_detalles (producto_id);

-- 3️⃣ Índice sobre productos.categoria_id
-- Optimiza JOIN productos ↔ categorias en vw_categoria_desempeno
CREATE INDEX IF NOT EXISTS idx_productos_categoria
ON productos (categoria_id);

-- 4️⃣ Índice sobre usuarios.activo
-- Optimiza filtro de clientes activos en vw_clientes_valor
CREATE INDEX IF NOT EXISTS idx_usuarios_activo
ON usuarios (activo);

-- Sugerencia para defensa:
-- EXPLAIN (ANALYZE) SELECT * FROM vw_categoria_desempeno;
-- EXPLAIN (ANALYZE) SELECT * FROM vw_clientes_valor;
