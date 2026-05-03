INSERT INTO suppliers (name, contact, address, rating) VALUES
  ('NorthStar Components', 'procurement@northstar.example', 'Austin, TX', 4.55),
  ('BlueRiver Packaging', 'supply@blueriver.example', 'Columbus, OH', 4.20),
  ('Vertex Industrial', 'orders@vertex.example', 'Phoenix, AZ', 4.70),
  ('Metro Freight Parts', 'ops@metrofreight.example', 'Newark, NJ', 3.95);

INSERT INTO warehouses (location, capacity, manager) VALUES
  ('Dallas Central DC', 12000, 'Maya Rao'),
  ('Chicago North Hub', 9000, 'Jordan Lee'),
  ('Atlanta Southeast Hub', 7500, 'Priya Shah');

INSERT INTO products (name, category, price, weight, reorder_point) VALUES
  ('RFID Scanner Pro', 'Electronics', 249.00, 0.850, 20),
  ('Thermal Label Roll 4x6', 'Packaging', 19.50, 1.200, 120),
  ('Pallet Sensor Node', 'IoT', 89.00, 0.320, 40),
  ('Warehouse Safety Helmet', 'Safety', 34.75, 0.700, 35),
  ('Smart Temperature Logger', 'IoT', 59.99, 0.180, 60),
  ('Barcode Printer X2', 'Electronics', 329.00, 2.400, 15),
  ('Reusable Shipping Crate', 'Packaging', 42.00, 3.500, 50),
  ('Conveyor Belt Motor', 'Industrial', 799.00, 12.500, 8);

INSERT INTO product_suppliers (product_id, supplier_id, lead_time_days, supplier_sku, available_quantity) VALUES
  (1, 1, 5, 'NS-RFID-PRO', 200),
  (2, 2, 3, 'BR-LABEL-46', 5000),
  (3, 1, 6, 'NS-PALLET-NODE', 450),
  (4, 4, 4, 'MF-SAFE-HELM', 700),
  (5, 3, 7, 'VX-TEMP-LOG', 350),
  (6, 1, 8, 'NS-PRINTER-X2', 60),
  (7, 2, 5, 'BR-CRATE-R', 900),
  (8, 3, 10, 'VX-MOTOR-CB', 30);

INSERT INTO inventory (product_id, warehouse_id, quantity) VALUES
  (1, 1, 60), (1, 2, 18), (1, 3, 35),
  (2, 1, 400), (2, 2, 150), (2, 3, 90),
  (3, 1, 85), (3, 2, 42), (3, 3, 25),
  (4, 1, 120), (4, 2, 30), (4, 3, 44),
  (5, 1, 140), (5, 2, 52), (5, 3, 33),
  (6, 1, 22), (6, 2, 11), (6, 3, 8),
  (7, 1, 210), (7, 2, 70), (7, 3, 55),
  (8, 1, 12), (8, 2, 7), (8, 3, 4);

INSERT INTO customers (name, email, address, credit_limit) VALUES
  ('Acme Retail Group', 'ops@acmeretail.example', 'San Jose, CA', 25000),
  ('Horizon Medical Supply', 'orders@horizonmed.example', 'Seattle, WA', 18000),
  ('Orion Logistics', 'procurement@orionlogistics.example', 'Denver, CO', 32000),
  ('Summit Hardware', 'supply@summithardware.example', 'Nashville, TN', 12000);

INSERT INTO supplier_deliveries (
  supplier_id,
  product_id,
  ordered_quantity,
  delivered_quantity,
  expected_date,
  delivered_date,
  quality_score
) VALUES
  (1, 1, 100, 100, CURRENT_DATE - 20, CURRENT_DATE - 21, 4.80),
  (1, 3, 160, 155, CURRENT_DATE - 12, CURRENT_DATE - 10, 4.20),
  (2, 2, 1200, 1200, CURRENT_DATE - 18, CURRENT_DATE - 18, 4.50),
  (2, 7, 300, 290, CURRENT_DATE - 8, CURRENT_DATE - 7, 3.90),
  (3, 5, 180, 180, CURRENT_DATE - 15, CURRENT_DATE - 16, 4.70),
  (3, 8, 20, 20, CURRENT_DATE - 6, CURRENT_DATE - 6, 4.90),
  (4, 4, 250, 225, CURRENT_DATE - 11, CURRENT_DATE - 8, 3.70);

