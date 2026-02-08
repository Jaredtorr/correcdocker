# Tarea 6 – Lab Reportes SQL con Next.js

Sistema de reportes con PostgreSQL Views, Next.js 14 y Docker Compose.

**Matrícula:** 233310  
**Materia:** Bases de Datos Avanzadas  
**Fecha:** 31 de enero de 2026

---

## Inicio rápido

```bash
docker compose up --build

Abrir en el navegador:
http://localhost:3001


Desarrollo local

docker compose up -d
cd app
npm install
export DATABASE_URL="postgres://app_reports_reader:your_password_here@localhost:5433/reportes"
Nota: la contraseña mostrada es solo un ejemplo.  
Cada usuario debe definir sus propias credenciales en un archivo `.env`, el cual no debe subirse al repositorio.
npm run dev


Estructura del proyecto

tarea6-reportes/
├── db/
│   ├── schema.sql
│   ├── seed.sql
│   ├── reports_vw.sql
│   ├── indexes.sql
│   └── roles.sql
├── app/
│   ├── app/
│   │   ├── page.js
│   │   ├── layout.js
│   │   └── reports/
│   │       ├── 1/page.js
│   │       ├── 2/page.js
│   │       ├── 3/page.js
│   │       ├── 4/page.js
│   │       └── 5/page.js
│   ├── lib/
│   │   ├── db.js
│   │   └── validations.js
│   └── package.json
├── docker-compose.yml
├── README.md
└── .gitignore


Vistas SQL

vw_resumen_ordenes_estado

vw_clientes_valor

vw_productos_desempeno

vw_categoria_desempeno

vw_dashboard_ejecutivo



Resultados de las VIEWS (primeros 5 registros)

1️⃣ vw_resumen_ordenes_estado

status    | cantidad_ordenes | monto_total | monto_promedio | porcentaje_estado | nivel_prioridad
-----------+------------------+-------------+----------------+------------------+-----------------
entregado  | 1                | 1389.97     | 1389.97        | 16.67            | BAJA
enviado    | 1                | 69.98       | 69.98          | 16.67            | BAJA
pagado     | 3                | 1984.96     | 661.65         | 50.00            | NORMAL
pendiente  | 1                | 99.98       | 99.98          | 16.67            | URGENTE



2️⃣ vw_clientes_valor

cliente_id | nombre             | email               | total_compras | gasto_acumulado | gasto_promedio | ranking_cliente | tipo_cliente
-----------+-------------------+-------------------+---------------+----------------+----------------+----------------+-------------
1          | Ada Lovelace       | ada@example.com    | 1             | 1389.97        | 1389.97        | 1              | VIP
5          | Margaret Hamilton  | margaret@example.com | 1           | 1299.99        | 1299.99        | 2              | VIP
6          | Donald Knuth       | donald@example.com | 1             | 399.99         | 399.99         | 3              | OCASIONAL
3          | Grace Hopper       | grace@example.com  | 1             | 284.98         | 284.98         | 4              | OCASIONAL
2          | Alan Turing        | alan@example.com   | 1             | 69.98          | 69.98          | 5              | OCASIONAL




3️⃣ vw_productos_desempeno

producto_id | codigo   | producto          | categoria    | precio  | stock | total_unidades | ingresos_producto | ranking_producto | estado_stock
------------+---------+------------------+-------------+---------+-------+----------------+-----------------+-----------------+-------------
1           | ELEC-001 | Laptop Pro 15"   | Electrónica | 1299.99 | 50    | 2              | 2599.98         | 1               | OK
6           | ROPA-001 | Camiseta Básica  | Ropa        | 19.99   | 500   | 2              | 39.98           | 1               | OK
3           | ELEC-003 | Teclado Mecánico | Electrónica | 89.99   | 75    | 1              | 89.99           | 2               | OK
4           | ELEC-004 | Monitor 27"      | Electrónica | 399.99  | 30    | 1              | 399.99          | 2               | OK
5           | ELEC-005 | Webcam HD        | Electrónica | 59.99   | 100   | 1              | 59.99           | 2               | OK


4️⃣ vw_categoria_desempeno

id_categoria | nombre_categoria | ordenes_generadas | ventas_totales | ticket_medio | posicion | participacion_ventas | nivel_categoria
-------------+-----------------+-----------------+----------------+--------------+----------+---------------------+----------------
1            | Electrónica      | 4               | 3179.94        | 794.99       | 1        | 88.46               | ALTA
3            | Hogar            | 1               | 284.98         | 284.98       | 2        | 7.93                | BAJA
2            | Ropa             | 2               | 129.96         | 64.98        | 3        | 3.62                | BAJA


5️⃣ vw_dashboard_ejecutivo

clientes_activos | clientes_totales | productos_totales | inventario_total | precio_medio | ordenes_totales | ordenes_exitosas | ingresos | tasa_exito | estado_negocio
-----------------+-----------------+------------------+-----------------+--------------+-----------------+-----------------+----------+------------+----------------
7                | 7               | 16               | 2190            | 153.12       | 6               | 5               | 3544.89  | 83.33      | SALUDABLE



Ejemplo de EXPLAIN / ANALYZE

Consulta: obtener clientes VIP


EXPLAIN ANALYZE
SELECT * FROM vw_clientes_valor WHERE tipo_cliente = 'VIP';



Resultado resumido:

Subquery Scan on vw_clientes_valor  (actual time=0.351..0.371 rows=2 loops=1)
  Filter: (tipo_cliente = 'VIP')
  Rows Removed by Filter: 5
  -> WindowAgg
       -> Sort
            Sort Key: (COALESCE(sum(ordenes.total), 0)) DESC
            -> GroupAggregate
                 Group Key: u.id
                 -> Sort
                      Sort Key: u.id
                      -> Hash Right Join
                           Hash Cond: (ordenes.usuario_id = u.id)
                           -> Seq Scan on ordenes
                                Filter: status IN ('pagado','enviado','entregado')
                           -> Hash
                                -> Seq Scan on usuarios u
                                     Filter: activo IS TRUE
Planning Time: 0.791 ms
Execution Time: 0.859 ms


EXPLAIN/ANALYZE – Performance adicional

vw_productos_desempeno

EXPLAIN ANALYZE
SELECT * FROM vw_productos_desempeno WHERE estado_stock = 'OK';

Resultado 
reportes-# SELECT * FROM vw_productos_desempeno WHERE estado_stock = 'OK';
                                                                                QUERY PLAN                                                                           

--------------------------------------------------------------------------------------------------------------------------------------------------------------------------
 Subquery Scan on vw_productos_desempeno  (cost=37.17..37.26 rows=1 width=858) (actual time=0.450..0.464 rows=10 loops=1)
   Filter: (vw_productos_desempeno.estado_stock = 'OK'::text)
   ->  WindowAgg  (cost=37.17..37.24 rows=2 width=858) (actual time=0.449..0.461 rows=10 loops=1)
         ->  Sort  (cost=37.17..37.18 rows=2 width=818) (actual time=0.401..0.403 rows=10 loops=1)
               Sort Key: (sum(od.cantidad)) DESC
               Sort Method: quicksort  Memory: 25kB
               ->  GroupAggregate  (cost=37.00..37.16 rows=2 width=818) (actual time=0.342..0.352 rows=10 loops=1)
                     Group Key: p.id, c.nombre
                     Filter: (sum(od.cantidad) > 0)
                     ->  Sort  (cost=37.00..37.01 rows=6 width=798) (actual time=0.329..0.331 rows=11 loops=1)
                           Sort Key: p.id, c.nombre
                           Sort Method: quicksort  Memory: 25kB
                           ->  Hash Join  (cost=16.47..36.92 rows=6 width=798) (actual time=0.241..0.246 rows=11 loops=1)
                                 Hash Cond: (o.id = od.orden_id)
                                 ->  Seq Scan on ordenes o  (cost=0.00..18.00 rows=637 width=4) (actual time=0.025..0.026 rows=6 loops=1)
                                       Filter: ((status)::text <> 'cancelado'::text)
                                 ->  Hash  (cost=16.39..16.39 rows=6 width=802) (actual time=0.165..0.166 rows=11 loops=1)
                                       Buckets: 1024  Batches: 1  Memory Usage: 10kB
                                       ->  Hash Join  (cost=2.49..16.39 rows=6 width=802) (actual time=0.142..0.146 rows=11 loops=1)
                                             Hash Cond: (c.id = p.categoria_id)
                                             ->  Seq Scan on categorias c  (cost=0.00..12.80 rows=280 width=222) (actual time=0.007..0.008 rows=5 loops=1)
                                             ->  Hash  (cost=2.41..2.41 rows=6 width=588) (actual time=0.117..0.117 rows=11 loops=1)
                                                   Buckets: 1024  Batches: 1  Memory Usage: 9kB
                                                   ->  Hash Join  (cost=1.26..2.41 rows=6 width=588) (actual time=0.077..0.083 rows=11 loops=1)
                                                         Hash Cond: (od.producto_id = p.id)
                                                         ->  Seq Scan on orden_detalles od  (cost=0.00..1.11 rows=11 width=28) (actual time=0.004..0.005 rows=11 loops=1)     
                                                         ->  Hash  (cost=1.16..1.16 rows=8 width=564) (actual time=0.033..0.034 rows=16 loops=1)
                                                               Buckets: 1024  Batches: 1  Memory Usage: 10kB
                                                               ->  Seq Scan on productos p  (cost=0.00..1.16 rows=8 width=564) (actual time=0.010..0.013 rows=16 loops=1)     
                                                                     Filter: (activo IS TRUE)
 Planning Time: 1.045 ms
 Execution Time: 0.900 ms



vw_categoria_desempeno

EXPLAIN ANALYZE
SELECT * FROM vw_categoria_desempeno WHERE nivel_categoria = 'ALTA';


Resultado
reportes-# SELECT * FROM vw_productos_desempeno WHERE estado_stock = 'OK';
                                                                              QUERY PLAN
------------------------------------------------------------------
Subquery Scan on vw_categoria_desempeno
  Filter: (nivel_categoria = 'ALTA')
  -> WindowAgg
       -> Sort
            Sort Key: ventas_totales DESC
            -> GroupAggregate
                 Group Key: c.id
                 -> Hash Join
                      Hash Cond: (p.categoria_id = c.id)
                      -> Seq Scan on productos p
                      -> Hash
                           -> Seq Scan on categorias c
Planning Time: 0.9 ms
Execution Time: 0.8 ms




Trade-offs SQL vs Next.js

SQL: se realizan agregaciones, ranking, filtros complejos y cálculo de KPIs dentro de las vistas para optimizar la cantidad de datos que llegan al frontend. Esto evita que Next.js tenga que procesar grandes volúmenes de datos y reduce la latencia de consulta.

Next.js: se encarga de la presentación, paginación, filtros dinámicos y componentes de servidor (Server Components), aprovechando que los datos ya están preprocesados por SQL. Esto asegura separación de responsabilidades y rendimiento óptimo.


Bitácora de IA

Durante el desarrollo de la Tarea 6, se utilizaron prompts para generar SQL, consultas parametrizadas y estructura de reportes en Next.js.


1️⃣ Creación de vistas SQL

Prompt: "Genera una vista SQL que muestre clientes VIP con total de compras, gasto promedio y ranking de clientes."

CREATE VIEW vw_clientes_valor AS
SELECT u.id AS cliente_id,
       u.nombre,
       u.email,
       COUNT(o.id) AS total_compras,
       SUM(o.total) AS gasto_acumulado,
       AVG(o.total) AS gasto_promedio,
       RANK() OVER (ORDER BY SUM(o.total) DESC) AS ranking_cliente,
       CASE
         WHEN SUM(o.total) > 1000 THEN 'VIP'
         ELSE 'OCASIONAL'
       END AS tipo_cliente
FROM usuarios u
LEFT JOIN ordenes o ON u.id = o.usuario_id
WHERE u.activo IS TRUE
GROUP BY u.id;

Ajustes realizados:

Filtrado por status de orden (pagado, enviado, entregado).

Alias de columnas ajustados al frontend (total_compras, gasto_acumulado, ranking_cliente, tipo_cliente).

2️⃣ Vista de desempeño de productos

Prompt: "Genera una vista SQL de productos con ranking por ventas, stock y estado del inventario."

Ajustes realizados:

Alias de columnas según frontend.

Estado de stock adaptado a inventario real.


Observaciones generales:

Todas las vistas fueron validadas con datos reales.

Consultas parametrizadas y seguras para Next.js.

Verificación completa en PostgreSQL 16.



Funcionalidades de la aplicación


Dashboard principal con KPIs

Reportes basados en VIEWS

Filtros y paginación server-side

Validación de parámetros con Zod

Consultas parametrizadas

Server Components (App Router)


Seguridad

Usuario de base de datos con permisos mínimos

Acceso exclusivo de lectura a VIEWS

Sin credenciales expuestas en el frontend


Docker Compose

Inicialización automática de base de datos

Healthcheck para PostgreSQL

Aplicación y base de datos en contenedores separados

Un solo comando para levantar todo el sistema