import postgres from 'postgres';
import dotenv from 'dotenv';

dotenv.config();

const connectionString =
  process.env.DATABASE_URL ??
  `postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`;

const client = postgres(connectionString, {
  max: 10,
  idle_timeout: 20,
});

async function fetchCount(query) {
  const [{ total }] = await query;
  return Number(total ?? 0);
}

export const db = {
  async getVentasPorCategoria() {
    return client`
      SELECT
        nombre_categoria AS categoria,
        ventas_totales AS total_ventas,
        ordenes_generadas AS total_ordenes,
        participacion_ventas AS porcentaje_total_ventas,
        posicion AS ranking_ventas,
        nivel_categoria AS performance_categoria
      FROM vw_categoria_desempeno
      ORDER BY posicion
    `;
  },

  async getAnalisisClientes({ segmento = null, limit = 20, offset = 0 } = {}) {
    if (segmento) {
      return client`
        SELECT
          nombre,
          total_compras AS cantidad_ordenes,
          gasto_acumulado AS total_gastado,
          tipo_cliente AS segmento_cliente,
          CASE 
            WHEN gasto_promedio >= 100 THEN 'Alto Valor'
            WHEN gasto_promedio >= 50 THEN 'Medio Valor'
            ELSE 'Bajo Valor'
          END AS orden_valor
        FROM vw_clientes_valor
        WHERE tipo_cliente = ${segmento}
        ORDER BY gasto_acumulado DESC
        LIMIT ${limit} OFFSET ${offset}
      `;
    }

    return client`
      SELECT
        nombre,
        total_compras AS cantidad_ordenes,
        gasto_acumulado AS total_gastado,
        tipo_cliente AS segmento_cliente,
        CASE 
          WHEN gasto_promedio >= 100 THEN 'Alto Valor'
          WHEN gasto_promedio >= 50 THEN 'Medio Valor'
          ELSE 'Bajo Valor'
        END AS orden_valor
      FROM vw_clientes_valor
      ORDER BY gasto_acumulado DESC
      LIMIT ${limit} OFFSET ${offset}
    `;
  },

  async countClientes(segmento = null) {
    if (segmento) {
      return fetchCount(client`
        SELECT COUNT(*) AS total
        FROM vw_clientes_valor
        WHERE tipo_cliente = ${segmento}
      `);
    }

    return fetchCount(client`
      SELECT COUNT(*) AS total
      FROM vw_clientes_valor
    `);
  },

  async getProductosTop({ limit = 10, offset = 0 } = {}) {
    return client`
      SELECT
        producto,
        categoria,
        total_unidades AS unidades_vendidas,
        ingresos_producto AS ingresos_totales,
        stock AS stock_actual,
        ranking_producto AS ranking_ventas,
        estado_stock AS alerta_inventario
      FROM vw_productos_desempeno
      ORDER BY ranking_producto
      LIMIT ${limit} OFFSET ${offset}
    `;
  },

  async countProductos() {
    return fetchCount(client`
      SELECT COUNT(*) AS total
      FROM vw_productos_desempeno
    `);
  },

  async getEstadoOrdenes() {
    return client`
      SELECT
        status,
        cantidad_ordenes AS total_ordenes,
        monto_total AS valor_total,
        monto_promedio AS valor_promedio,
        porcentaje_estado AS porcentaje_ordenes,
        nivel_prioridad AS prioridad_atencion
      FROM vw_resumen_ordenes_estado
      ORDER BY cantidad_ordenes DESC
    `;
  },

  async getReporteEjecutivo() {
    return client`
      SELECT
        clientes_activos AS total_clientes,
        clientes_activos,
        productos_totales AS total_productos,
        inventario_total AS unidades_inventario,
        precio_medio AS precio_promedio,
        ordenes_totales AS total_ordenes,
        ordenes_exitosas,
        ingresos AS ingresos_totales,
        ROUND(ingresos / NULLIF(ordenes_totales, 0), 2) AS ticket_promedio,
        tasa_exito AS tasa_exito_ordenes,
        estado_negocio AS health_score_negocio
      FROM vw_dashboard_ejecutivo
    `;
  },
};

export default client;
