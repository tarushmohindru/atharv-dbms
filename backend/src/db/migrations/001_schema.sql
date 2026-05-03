DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;

CREATE TYPE user_role AS ENUM ('ADMIN', 'MANAGER', 'SUPPLIER');
CREATE TYPE order_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'ALLOCATED', 'DISPATCHED', 'DELIVERED', 'CANCELLED');
CREATE TYPE shipment_status AS ENUM ('CREATED', 'IN_TRANSIT', 'DELIVERED', 'EXCEPTION', 'RETURNED');
CREATE TYPE payment_method AS ENUM ('CARD', 'BANK_TRANSFER', 'UPI', 'CASH', 'CREDIT');
CREATE TYPE inventory_movement_type AS ENUM ('RECEIPT', 'SALE', 'ADJUSTMENT', 'TRANSFER', 'RETURN');

CREATE TABLE suppliers (
  supplier_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  contact VARCHAR(120) NOT NULL,
  address TEXT NOT NULL,
  rating NUMERIC(3,2) NOT NULL DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE warehouses (
  warehouse_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  location VARCHAR(160) NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  manager VARCHAR(120) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE products (
  product_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(140) NOT NULL,
  category VARCHAR(80) NOT NULL,
  price NUMERIC(12,2) NOT NULL CHECK (price >= 0),
  weight NUMERIC(10,3) NOT NULL CHECK (weight > 0),
  reorder_point INTEGER NOT NULL DEFAULT 25 CHECK (reorder_point >= 0),
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE product_suppliers (
  product_id BIGINT NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
  supplier_id BIGINT NOT NULL REFERENCES suppliers(supplier_id) ON DELETE CASCADE,
  lead_time_days INTEGER NOT NULL DEFAULT 7 CHECK (lead_time_days > 0),
  supplier_sku VARCHAR(80),
  available_quantity INTEGER NOT NULL DEFAULT 0 CHECK (available_quantity >= 0),
  PRIMARY KEY (product_id, supplier_id)
);

CREATE TABLE inventory (
  inventory_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES products(product_id) ON DELETE RESTRICT,
  warehouse_id BIGINT NOT NULL REFERENCES warehouses(warehouse_id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  last_updated TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (product_id, warehouse_id)
);

CREATE TABLE customers (
  customer_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  address TEXT NOT NULL,
  credit_limit NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (credit_limit >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE orders (
  order_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id BIGINT NOT NULL REFERENCES customers(customer_id) ON DELETE RESTRICT,
  order_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  status order_status NOT NULL DEFAULT 'PENDING',
  approved_by BIGINT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE order_items (
  order_item_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
  product_id BIGINT NOT NULL REFERENCES products(product_id) ON DELETE RESTRICT,
  warehouse_id BIGINT NOT NULL REFERENCES warehouses(warehouse_id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0),
  line_total NUMERIC(12,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  UNIQUE (order_id, product_id, warehouse_id)
);

CREATE TABLE shipments (
  shipment_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id BIGINT NOT NULL UNIQUE REFERENCES orders(order_id) ON DELETE CASCADE,
  ship_date TIMESTAMPTZ,
  carrier VARCHAR(100) NOT NULL DEFAULT 'Pending Carrier',
  tracking VARCHAR(120) NOT NULL UNIQUE,
  status shipment_status NOT NULL DEFAULT 'CREATED',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE payments (
  payment_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  payment_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  method payment_method NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE users (
  user_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role user_role NOT NULL,
  supplier_id BIGINT REFERENCES suppliers(supplier_id) ON DELETE SET NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK ((role = 'SUPPLIER' AND supplier_id IS NOT NULL) OR (role <> 'SUPPLIER'))
);

ALTER TABLE orders
  ADD CONSTRAINT orders_approved_by_fk
  FOREIGN KEY (approved_by) REFERENCES users(user_id) ON DELETE SET NULL;

CREATE TABLE inventory_movements (
  movement_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  inventory_id BIGINT NOT NULL REFERENCES inventory(inventory_id) ON DELETE CASCADE,
  product_id BIGINT NOT NULL REFERENCES products(product_id) ON DELETE RESTRICT,
  warehouse_id BIGINT NOT NULL REFERENCES warehouses(warehouse_id) ON DELETE RESTRICT,
  movement_type inventory_movement_type NOT NULL,
  quantity_delta INTEGER NOT NULL,
  reference_table VARCHAR(80),
  reference_id BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE supplier_deliveries (
  delivery_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  supplier_id BIGINT NOT NULL REFERENCES suppliers(supplier_id) ON DELETE CASCADE,
  product_id BIGINT NOT NULL REFERENCES products(product_id) ON DELETE RESTRICT,
  ordered_quantity INTEGER NOT NULL CHECK (ordered_quantity > 0),
  delivered_quantity INTEGER NOT NULL CHECK (delivered_quantity >= 0),
  expected_date DATE NOT NULL,
  delivered_date DATE,
  quality_score NUMERIC(3,2) NOT NULL DEFAULT 5 CHECK (quality_score >= 0 AND quality_score <= 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_log (
  audit_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  table_name VARCHAR(80) NOT NULL,
  action VARCHAR(12) NOT NULL,
  record_id BIGINT,
  old_data JSONB,
  new_data JSONB,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_inventory_product ON inventory(product_id);
CREATE INDEX idx_inventory_warehouse ON inventory(warehouse_id);
CREATE INDEX idx_orders_customer_status ON orders(customer_id, status);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_payments_order ON payments(order_id);
CREATE INDEX idx_shipments_status ON shipments(status);
CREATE INDEX idx_supplier_deliveries_supplier ON supplier_deliveries(supplier_id);

CREATE VIEW inventory_summary AS
SELECT
  i.inventory_id,
  p.product_id,
  p.name AS product_name,
  p.category,
  w.warehouse_id,
  w.location AS warehouse_location,
  i.quantity,
  p.reorder_point,
  CASE WHEN i.quantity <= p.reorder_point THEN true ELSE false END AS low_stock,
  i.last_updated
FROM inventory i
JOIN products p ON p.product_id = i.product_id
JOIN warehouses w ON w.warehouse_id = i.warehouse_id;

CREATE VIEW order_totals AS
SELECT
  o.order_id,
  o.customer_id,
  o.status,
  o.order_date,
  COALESCE(SUM(oi.line_total), 0)::NUMERIC(12,2) AS merchandise_total,
  COALESCE(SUM(oi.quantity * p.weight), 0)::NUMERIC(12,3) AS total_weight
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.order_id
LEFT JOIN products p ON p.product_id = oi.product_id
GROUP BY o.order_id;

