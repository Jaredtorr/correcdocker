/*
=====================================================
VIEW: vw_categoria_desempeno
=====================================================
Qué devuelve:
Desempeño de ventas por categoría de producto.

Grain:
Una fila por categoría.

Métricas:
- ordenes_generadas
- ventas_totales
- ticket_medio
- participacion_ventas
- posicion (ranking por ventas)
- nivel_categoria

Por qué usa GROUP BY / HAVING:
Se agrupa por categoría para calcular métricas agregadas.
HAVING elimina categorías sin ventas reales.
*/
CREATE OR REPLACE VIEW vw_categoria_desempeno AS
SELECT
    c.id            AS id_categoria,
    c.nombre        AS nombre_categoria,
    COUNT(DISTINCT o.id) AS ordenes_generadas,
    SUM(od.subtotal)    AS ventas_totales,
    ROUND(SUM(od.subtotal) / NULLIF(COUNT(DISTINCT o.id), 0), 2) AS ticket_medio,
    DENSE_RANK() OVER (ORDER BY SUM(od.subtotal) DESC) AS posicion,
    ROUND(
        100 * SUM(od.subtotal)
        / NULLIF(SUM(SUM(od.subtotal)) OVER (), 0),
        2
    ) AS participacion_ventas,
    CASE
        WHEN SUM(od.subtotal) >= 1000 THEN 'ALTA'
        WHEN SUM(od.subtotal) >= 500 THEN 'MEDIA'
        ELSE 'BAJA'
    END AS nivel_categoria
FROM categorias c
JOIN productos p        ON p.categoria_id = c.id
JOIN orden_detalles od  ON od.producto_id = p.id
JOIN ordenes o          ON o.id = od.orden_id
WHERE o.status <> 'cancelado'
GROUP BY c.id, c.nombre
HAVING SUM(od.subtotal) > 0;

-- VERIFY
SELECT nombre_categoria, ventas_totales
FROM vw_categoria_desempeno
ORDER BY ventas_totales DESC
LIMIT 5;

SELECT ROUND(SUM(participacion_ventas), 2) AS total_participacion
FROM vw_categoria_desempeno;



/*
=====================================================
VIEW: vw_clientes_valor
=====================================================
Qué devuelve:
Valor comercial de cada cliente según su historial de compras.

Grain:
Una fila por cliente activo.

Métricas:
- total_compras
- gasto_acumulado
- gasto_promedio
- ranking_cliente
- tipo_cliente

Por qué usa GROUP BY:
Se agrupa por cliente para calcular métricas agregadas.
Usa CTE para filtrar compras válidas.
*/
CREATE OR REPLACE VIEW vw_clientes_valor AS
WITH compras_validas AS (
    SELECT usuario_id, total
    FROM ordenes
    WHERE status IN ('pagado', 'enviado', 'entregado')
)
SELECT
    u.id        AS cliente_id,
    u.nombre,
    u.email,
    COUNT(cv.usuario_id) AS total_compras,
    COALESCE(SUM(cv.total), 0) AS gasto_acumulado,
    ROUND(COALESCE(AVG(cv.total), 0), 2) AS gasto_promedio,
    RANK() OVER (ORDER BY COALESCE(SUM(cv.total), 0) DESC) AS ranking_cliente,
    CASE
        WHEN COALESCE(SUM(cv.total), 0) >= 1000 THEN 'VIP'
        WHEN COUNT(cv.usuario_id) >= 2 THEN 'FRECUENTE'
        ELSE 'OCASIONAL'
    END AS tipo_cliente
FROM usuarios u
LEFT JOIN compras_validas cv ON cv.usuario_id = u.id
WHERE u.activo IS TRUE
GROUP BY u.id, u.nombre, u.email;

-- VERIFY
SELECT cliente_id, gasto_acumulado
FROM vw_clientes_valor
ORDER BY gasto_acumulado DESC
LIMIT 5;



/*
=====================================================
VIEW: vw_productos_desempeno
=====================================================
Qué devuelve:
Desempeño de ventas y estado de inventario por producto.

Grain:
Una fila por producto.

Métricas:
- total_unidades
- ingresos_producto
- ranking_producto
- estado_stock

Por qué usa GROUP BY / HAVING:
Se agregan métricas por producto.
HAVING evita productos sin ventas.
*/
CREATE OR REPLACE VIEW vw_productos_desempeno AS
SELECT
    p.id        AS producto_id,
    p.codigo,
    p.nombre    AS producto,
    c.nombre    AS categoria,
    p.precio,
    p.stock,
    SUM(od.cantidad) AS total_unidades,
    SUM(od.subtotal) AS ingresos_producto,
    DENSE_RANK() OVER (ORDER BY SUM(od.cantidad) DESC) AS ranking_producto,
    CASE
        WHEN p.stock = 0 THEN 'AGOTADO'
        WHEN p.stock <= SUM(od.cantidad) * 0.5 THEN 'CRITICO'
        WHEN p.stock < SUM(od.cantidad) THEN 'BAJO'
        ELSE 'OK'
    END AS estado_stock
FROM productos p
JOIN categorias c        ON c.id = p.categoria_id
JOIN orden_detalles od   ON od.producto_id = p.id
JOIN ordenes o           ON o.id = od.orden_id
WHERE p.activo IS TRUE
  AND o.status <> 'cancelado'
GROUP BY p.id, p.codigo, p.nombre, p.precio, p.stock, c.nombre
HAVING SUM(od.cantidad) > 0;

-- VERIFY
SELECT producto, total_unidades
FROM vw_productos_desempeno
ORDER BY total_unidades DESC
LIMIT 5;



/*
=====================================================
VIEW: vw_resumen_ordenes_estado
=====================================================
Qué devuelve:
Resumen de órdenes por estado.

Grain:
Una fila por estado de orden.

Métricas:
- cantidad_ordenes
- monto_total
- monto_promedio
- porcentaje_estado
- nivel_prioridad

Por qué usa GROUP BY / HAVING:
Agrupa por estado y elimina estados sin impacto económico.
*/
CREATE OR REPLACE VIEW vw_resumen_ordenes_estado AS
SELECT
    status,
    COUNT(*) AS cantidad_ordenes,
    SUM(total) AS monto_total,
    ROUND(AVG(total), 2) AS monto_promedio,
    ROUND(
        100.0 * COUNT(*)
        / NULLIF(SUM(COUNT(*)) OVER (), 0),
        2
    ) AS porcentaje_estado,
    CASE
        WHEN status = 'pendiente' THEN 'URGENTE'
        WHEN status = 'pagado' THEN 'NORMAL'
        ELSE 'BAJA'
    END AS nivel_prioridad
FROM ordenes
GROUP BY status
HAVING SUM(total) > 0;

-- VERIFY
SELECT status, porcentaje_estado
FROM vw_resumen_ordenes_estado;



/*
=====================================================
VIEW: vw_dashboard_ejecutivo
=====================================================
Qué devuelve:
KPIs globales del negocio para dashboard ejecutivo.

Grain:
Una sola fila global.

Métricas:
- clientes_activos / totales
- productos_totales
- inventario_total
- ingresos
- tasa_exito
- estado_negocio

Por qué usa CTE:
Separa cálculos por dominio (clientes, productos, ventas)
para claridad y mantenibilidad.

Notas:
- No requiere HAVING ni GROUP BY porque la vista devuelve 1 fila global.
- Se podrían usar Window Functions si se agregaran rankings por KPI globales.
*/
CREATE OR REPLACE VIEW vw_dashboard_ejecutivo AS
WITH clientes AS (
    SELECT
        COUNT(*) FILTER (WHERE activo IS TRUE) AS activos,
        COUNT(*) AS total
    FROM usuarios
),
productos AS (
    SELECT
        COUNT(*) AS catalogo,
        SUM(stock) AS inventario_total,
        ROUND(AVG(precio), 2) AS precio_medio
    FROM productos
),
ventas AS (
    SELECT
        COUNT(*) AS ordenes_totales,
        COUNT(*) FILTER (
            WHERE status IN ('pagado', 'enviado', 'entregado')
        ) AS ordenes_exitosas,
        SUM(total) AS facturacion
    FROM ordenes
)
SELECT
    c.activos            AS clientes_activos,
    c.total              AS clientes_totales,
    p.catalogo           AS productos_totales,
    p.inventario_total,
    p.precio_medio,
    v.ordenes_totales,
    v.ordenes_exitosas,
    ROUND(v.facturacion, 2) AS ingresos,
    ROUND(
        100.0 * v.ordenes_exitosas / NULLIF(v.ordenes_totales, 0),
        2
    ) AS tasa_exito,
    CASE
        WHEN v.ordenes_exitosas::float / NULLIF(v.ordenes_totales, 0) >= 0.8 THEN 'SALUDABLE'
        WHEN v.ordenes_exitosas::float / NULLIF(v.ordenes_totales, 0) >= 0.6 THEN 'ESTABLE'
        ELSE 'RIESGO'
    END AS estado_negocio
FROM clientes c
CROSS JOIN productos p
CROSS JOIN ventas v;

-- VERIFY
SELECT * FROM vw_dashboard_ejecutivo;
