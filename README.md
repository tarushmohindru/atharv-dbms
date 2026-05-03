# Supply Chain & Smart Inventory Management

Production-oriented DBMS course project for a centralized supply chain and smart inventory management platform.

## Assumptions

- PostgreSQL is used instead of Oracle/MySQL because the project requires PL/SQL-equivalent stored procedures, triggers, cursors, transaction control, and row-level locking.
- The synopsis core tables are preserved as normalized PostgreSQL tables using lowercase identifiers: `suppliers`, `warehouses`, `products`, `inventory`, `customers`, `orders`, `shipments`, and `payments`.
- `order_items` is added because a real order can contain multiple products and warehouses; keeping product/quantity directly in `orders` would violate normalization.
- `users`, `product_suppliers`, `inventory_movements`, `supplier_deliveries`, and `audit_log` are added to support RBAC, supplier ratings, inventory history, and audit trails without denormalizing the core entities.
- `process_order` approves valid orders immediately after inventory and credit validation. Stock deduction is performed atomically by an `order_items` trigger inside the same transaction.
- JWT login is demo-friendly: seeded users use predictable credentials for DBMS demonstration, but the backend is structured for real password hashing and role checks.

## Stack

- Database: PostgreSQL with PL/pgSQL
- Backend: Node.js, Express, TypeScript, raw `pg`, Zod validation
- Frontend: React, Vite, TypeScript, Tailwind CSS, REST API client

## Quick Start

```bash
docker compose up -d db
cd backend
npm install
npm run migrate
npm run seed
npm run dev
```

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Default URLs:

- API: `http://localhost:4000`
- Frontend: `http://localhost:5173`
- PostgreSQL: `localhost:5432`

## Demo Users

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@scm.local` | `password123` |
| Manager | `manager@scm.local` | `password123` |
| Supplier | `supplier@scm.local` | `password123` |

## DBMS Features Covered

- 3NF/BCNF-oriented schema with primary keys, foreign keys, unique constraints, checks, indexes, and views.
- PL/pgSQL procedure `process_order` with inventory validation, customer credit validation, row-level locks, order creation, and exception handling.
- PL/pgSQL procedure `update_shipment_status` that updates shipments and orders together.
- Functions `calculate_total_cost`, `calculate_supplier_rating`, and `generate_warehouse_inventory_report`.
- Triggers for negative stock prevention, stock deduction, shipment generation, audit logging, and inventory movement logging.
- Native SQL reports using `JOIN`, `GROUP BY`, `HAVING`, subqueries, and views.
- Backend transaction blocks using `BEGIN`, `COMMIT`, and `ROLLBACK`.

