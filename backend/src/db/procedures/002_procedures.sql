CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER suppliers_set_updated_at BEFORE UPDATE ON suppliers
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER warehouses_set_updated_at BEFORE UPDATE ON warehouses
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER products_set_updated_at BEFORE UPDATE ON products
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER customers_set_updated_at BEFORE UPDATE ON customers
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER orders_set_updated_at BEFORE UPDATE ON orders
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER shipments_set_updated_at BEFORE UPDATE ON shipments
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER users_set_updated_at BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE FUNCTION audit_row_change()
RETURNS TRIGGER AS $$
DECLARE
  v_record_id BIGINT;
BEGIN
  v_record_id := COALESCE(
    (to_jsonb(NEW)->>'order_id')::BIGINT,
    (to_jsonb(OLD)->>'order_id')::BIGINT,
    (to_jsonb(NEW)->>'inventory_id')::BIGINT,
    (to_jsonb(OLD)->>'inventory_id')::BIGINT,
    (to_jsonb(NEW)->>'shipment_id')::BIGINT,
    (to_jsonb(OLD)->>'shipment_id')::BIGINT
  );

  INSERT INTO audit_log(table_name, action, record_id, old_data, new_data)
  VALUES (TG_TABLE_NAME, TG_OP, v_record_id, to_jsonb(OLD), to_jsonb(NEW));

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER audit_orders AFTER INSERT OR UPDATE OR DELETE ON orders
FOR EACH ROW EXECUTE FUNCTION audit_row_change();

CREATE TRIGGER audit_inventory AFTER INSERT OR UPDATE OR DELETE ON inventory
FOR EACH ROW EXECUTE FUNCTION audit_row_change();

CREATE TRIGGER audit_shipments AFTER INSERT OR UPDATE OR DELETE ON shipments
FOR EACH ROW EXECUTE FUNCTION audit_row_change();

CREATE OR REPLACE FUNCTION prevent_negative_inventory()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.quantity < 0 THEN
    RAISE EXCEPTION 'INSUFFICIENT_STOCK: inventory % cannot become negative', NEW.inventory_id
      USING ERRCODE = 'P0001';
  END IF;
  NEW.last_updated = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER inventory_prevent_negative
BEFORE INSERT OR UPDATE ON inventory
FOR EACH ROW EXECUTE FUNCTION prevent_negative_inventory();

CREATE OR REPLACE FUNCTION log_inventory_update()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.quantity <> OLD.quantity THEN
    INSERT INTO inventory_movements (
      inventory_id,
      product_id,
      warehouse_id,
      movement_type,
      quantity_delta,
      reference_table,
      reference_id
    )
    VALUES (
      NEW.inventory_id,
      NEW.product_id,
      NEW.warehouse_id,
      CASE
        WHEN NEW.quantity > OLD.quantity THEN 'RECEIPT'::inventory_movement_type
        ELSE 'ADJUSTMENT'::inventory_movement_type
      END,
      NEW.quantity - OLD.quantity,
      'inventory',
      NEW.inventory_id
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER inventory_log_update
AFTER UPDATE ON inventory
FOR EACH ROW EXECUTE FUNCTION log_inventory_update();

CREATE OR REPLACE FUNCTION calculate_total_cost(p_order_id BIGINT)
RETURNS NUMERIC(12,2) AS $$
DECLARE
  v_merchandise NUMERIC(12,2);
  v_weight NUMERIC(12,3);
  v_shipping NUMERIC(12,2);
BEGIN
  SELECT merchandise_total, total_weight
  INTO v_merchandise, v_weight
  FROM order_totals
  WHERE order_id = p_order_id;

  IF v_merchandise IS NULL THEN
    RAISE EXCEPTION 'ORDER_NOT_FOUND: order % does not exist', p_order_id
      USING ERRCODE = 'P0001';
  END IF;

  v_shipping := 35 + (v_weight * 12.5);
  RETURN ROUND(v_merchandise + v_shipping, 2);
END;
$$ LANGUAGE plpgsql STABLE;

CREATE OR REPLACE FUNCTION calculate_supplier_rating(p_supplier_id BIGINT)
RETURNS NUMERIC(3,2) AS $$
DECLARE
  v_rating NUMERIC(3,2);
BEGIN
  SELECT ROUND(AVG(
    LEAST(5, GREATEST(0,
      quality_score
      + CASE
          WHEN delivered_date IS NULL THEN -1
          WHEN delivered_date <= expected_date THEN 0.5
          ELSE -0.75
        END
      + CASE
          WHEN delivered_quantity >= ordered_quantity THEN 0.25
          ELSE -0.75
        END
    ))
  )::NUMERIC, 2)
  INTO v_rating
  FROM supplier_deliveries
  WHERE supplier_id = p_supplier_id;

  RETURN COALESCE(v_rating, 0);
END;
$$ LANGUAGE plpgsql STABLE;

CREATE OR REPLACE FUNCTION refresh_supplier_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE suppliers
  SET rating = calculate_supplier_rating(NEW.supplier_id)
  WHERE supplier_id = NEW.supplier_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER supplier_delivery_refresh_rating
AFTER INSERT OR UPDATE ON supplier_deliveries
FOR EACH ROW EXECUTE FUNCTION refresh_supplier_rating();

CREATE OR REPLACE FUNCTION deduct_inventory_for_order_item()
RETURNS TRIGGER AS $$
DECLARE
  v_inventory_id BIGINT;
  v_available INTEGER;
BEGIN
  SELECT inventory_id, quantity
  INTO v_inventory_id, v_available
  FROM inventory
  WHERE product_id = NEW.product_id
    AND warehouse_id = NEW.warehouse_id
  FOR UPDATE;

  IF v_inventory_id IS NULL THEN
    RAISE EXCEPTION 'INVENTORY_NOT_FOUND: product % warehouse %', NEW.product_id, NEW.warehouse_id
      USING ERRCODE = 'P0001';
  END IF;

  IF v_available < NEW.quantity THEN
    RAISE EXCEPTION 'INSUFFICIENT_STOCK: product % warehouse % requested %, available %',
      NEW.product_id, NEW.warehouse_id, NEW.quantity, v_available
      USING ERRCODE = 'P0001';
  END IF;

  UPDATE inventory
  SET quantity = quantity - NEW.quantity
  WHERE inventory_id = v_inventory_id;

  INSERT INTO inventory_movements (
    inventory_id,
    product_id,
    warehouse_id,
    movement_type,
    quantity_delta,
    reference_table,
    reference_id
  )
  VALUES (
    v_inventory_id,
    NEW.product_id,
    NEW.warehouse_id,
    'SALE'::inventory_movement_type,
    -NEW.quantity,
    'order_items',
    NEW.order_item_id
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER order_items_deduct_inventory
AFTER INSERT ON order_items
FOR EACH ROW EXECUTE FUNCTION deduct_inventory_for_order_item();

CREATE OR REPLACE FUNCTION auto_create_shipment_on_approval()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status IN ('APPROVED', 'ALLOCATED')
     AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM NEW.status)
     AND NOT EXISTS (SELECT 1 FROM shipments WHERE order_id = NEW.order_id) THEN
    INSERT INTO shipments(order_id, ship_date, carrier, tracking, status)
    VALUES (
      NEW.order_id,
      NULL,
      'Pending Carrier',
      'TRK-' || NEW.order_id || '-' || to_char(clock_timestamp(), 'YYYYMMDDHH24MISSMS'),
      'CREATED'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER orders_auto_create_shipment
AFTER INSERT OR UPDATE OF status ON orders
FOR EACH ROW EXECUTE FUNCTION auto_create_shipment_on_approval();

CREATE OR REPLACE PROCEDURE process_order(
  IN p_customer_id BIGINT,
  IN p_items JSONB,
  IN p_approved_by BIGINT,
  INOUT p_order_id BIGINT DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
DECLARE
  v_item JSONB;
  v_inventory_id BIGINT;
  v_available INTEGER;
  v_price NUMERIC(12,2);
  v_order_total NUMERIC(12,2) := 0;
  v_open_credit NUMERIC(12,2) := 0;
  v_credit_limit NUMERIC(12,2);
BEGIN
  IF jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'VALIDATION_ERROR: order must contain at least one item'
      USING ERRCODE = 'P0001';
  END IF;

  SELECT credit_limit
  INTO v_credit_limit
  FROM customers
  WHERE customer_id = p_customer_id
  FOR UPDATE;

  IF v_credit_limit IS NULL THEN
    RAISE EXCEPTION 'CUSTOMER_NOT_FOUND: customer % does not exist', p_customer_id
      USING ERRCODE = 'P0001';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    IF COALESCE((v_item->>'quantity')::INTEGER, 0) <= 0 THEN
      RAISE EXCEPTION 'VALIDATION_ERROR: quantity must be greater than zero'
        USING ERRCODE = 'P0001';
    END IF;

    SELECT i.inventory_id, i.quantity, p.price
    INTO v_inventory_id, v_available, v_price
    FROM inventory i
    JOIN products p ON p.product_id = i.product_id
    WHERE i.product_id = (v_item->>'productId')::BIGINT
      AND i.warehouse_id = (v_item->>'warehouseId')::BIGINT
      AND p.active = true
    FOR UPDATE OF i;

    IF v_inventory_id IS NULL THEN
      RAISE EXCEPTION 'INVENTORY_NOT_FOUND: product % warehouse %',
        v_item->>'productId', v_item->>'warehouseId'
        USING ERRCODE = 'P0001';
    END IF;

    IF v_available < (v_item->>'quantity')::INTEGER THEN
      RAISE EXCEPTION 'INSUFFICIENT_STOCK: product % warehouse % requested %, available %',
        v_item->>'productId', v_item->>'warehouseId', v_item->>'quantity', v_available
        USING ERRCODE = 'P0001';
    END IF;

    v_order_total := v_order_total + (v_price * (v_item->>'quantity')::INTEGER);
  END LOOP;

  SELECT COALESCE(SUM(calculate_total_cost(o.order_id)), 0)
  INTO v_open_credit
  FROM orders o
  WHERE o.customer_id = p_customer_id
    AND o.status NOT IN ('REJECTED', 'CANCELLED', 'DELIVERED');

  IF v_open_credit + v_order_total > v_credit_limit THEN
    RAISE EXCEPTION 'CREDIT_LIMIT_EXCEEDED: requested total %, open credit %, limit %',
      v_order_total, v_open_credit, v_credit_limit
      USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO orders(customer_id, status, approved_by, notes)
  VALUES (p_customer_id, 'APPROVED', p_approved_by, 'Created through process_order procedure')
  RETURNING order_id INTO p_order_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    SELECT price INTO v_price
    FROM products
    WHERE product_id = (v_item->>'productId')::BIGINT;

    INSERT INTO order_items(order_id, product_id, warehouse_id, quantity, unit_price)
    VALUES (
      p_order_id,
      (v_item->>'productId')::BIGINT,
      (v_item->>'warehouseId')::BIGINT,
      (v_item->>'quantity')::INTEGER,
      v_price
    );
  END LOOP;
EXCEPTION
  WHEN OTHERS THEN
    RAISE;
END;
$$;

CREATE OR REPLACE PROCEDURE update_shipment_status(
  IN p_shipment_id BIGINT,
  IN p_status shipment_status,
  IN p_carrier VARCHAR,
  IN p_tracking VARCHAR
)
LANGUAGE plpgsql
AS $$
DECLARE
  v_order_id BIGINT;
BEGIN
  UPDATE shipments
  SET
    status = p_status,
    carrier = COALESCE(NULLIF(p_carrier, ''), carrier),
    tracking = COALESCE(NULLIF(p_tracking, ''), tracking),
    ship_date = CASE WHEN p_status = 'IN_TRANSIT' AND ship_date IS NULL THEN now() ELSE ship_date END
  WHERE shipment_id = p_shipment_id
  RETURNING order_id INTO v_order_id;

  IF v_order_id IS NULL THEN
    RAISE EXCEPTION 'SHIPMENT_NOT_FOUND: shipment % does not exist', p_shipment_id
      USING ERRCODE = 'P0001';
  END IF;

  UPDATE orders
  SET status = CASE
    WHEN p_status = 'IN_TRANSIT' THEN 'DISPATCHED'::order_status
    WHEN p_status = 'DELIVERED' THEN 'DELIVERED'::order_status
    WHEN p_status IN ('EXCEPTION', 'RETURNED') THEN 'CANCELLED'::order_status
    ELSE status
  END
  WHERE order_id = v_order_id;
END;
$$;

CREATE OR REPLACE FUNCTION generate_warehouse_inventory_report(p_warehouse_id BIGINT)
RETURNS TABLE (
  product_id BIGINT,
  product_name VARCHAR,
  category VARCHAR,
  quantity INTEGER,
  reorder_point INTEGER,
  stock_status TEXT
) AS $$
DECLARE
  inventory_cursor CURSOR FOR
    SELECT p.product_id, p.name, p.category, i.quantity, p.reorder_point
    FROM inventory i
    JOIN products p ON p.product_id = i.product_id
    WHERE i.warehouse_id = p_warehouse_id
    ORDER BY p.category, p.name;
  rec RECORD;
BEGIN
  OPEN inventory_cursor;
  LOOP
    FETCH inventory_cursor INTO rec;
    EXIT WHEN NOT FOUND;
    product_id := rec.product_id;
    product_name := rec.name;
    category := rec.category;
    quantity := rec.quantity;
    reorder_point := rec.reorder_point;
    stock_status := CASE
      WHEN rec.quantity = 0 THEN 'OUT_OF_STOCK'
      WHEN rec.quantity <= rec.reorder_point THEN 'LOW_STOCK'
      ELSE 'HEALTHY'
    END;
    RETURN NEXT;
  END LOOP;
  CLOSE inventory_cursor;
END;
$$ LANGUAGE plpgsql;
