# DBMS Implementation Notes

## Normalization

- `suppliers`, `warehouses`, `products`, `customers`, `orders`, `shipments`, and `payments` store facts about one entity type each.
- `inventory` resolves the many-to-many relationship between products and warehouses.
- `order_items` resolves the multi-valued products in an order and avoids repeating groups in `orders`.
- `product_suppliers` resolves the many-to-many relationship between suppliers and products.
- Non-key attributes depend on the key, the whole key, and nothing but the key. Derived totals are calculated by SQL functions/views instead of stored redundantly.

## Transaction and Concurrency

`process_order` locks candidate inventory rows using `FOR UPDATE` before inserting order items. The stock deduction trigger runs inside the same transaction, so any failure rolls back the order, items, shipment, audit records, and inventory updates.

Application services explicitly open transactions:

```sql
BEGIN;
CALL process_order(...);
COMMIT;
```

On error:

```sql
ROLLBACK;
```

## PL/SQL Equivalents

PostgreSQL PL/pgSQL is used for the required procedures, functions, triggers, cursors, and exception handling.

