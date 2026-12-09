/*
# Create vehicles and rentals tables (single-tenant, no auth)

1. New Tables
- `vehicles`
  - `id` (uuid, primary key)
  - `vehicle_id` (text, unique, e.g. "C101")
  - `brand` (text, not null)
  - `model` (text, not null)
  - `type` (text, not null: car | bike | truck)
  - `spec_label` (text, not null: Seats / Engine CC / Capacity)
  - `spec_value` (text, not null: "7", "350", "2.5")
  - `rate_per_day` (integer, not null, in Rs.)
  - `status` (text, not null: available | rented)
  - `created_at` (timestamp)
- `rentals`
  - `id` (uuid, primary key)
  - `rental_no` (integer, not null, sequential display number e.g. 1 => #0001)
  - `vehicle_id` (uuid, foreign key to vehicles)
  - `customer_name` (text, not null)
  - `customer_phone` (text, not null)
  - `days` (integer, not null)
  - `rate_per_day` (integer, not null, snapshot of rate at rental time)
  - `discount` (integer, not null, in Rs.)
  - `insurance` (integer, not null, in Rs.)
  - `total` (integer, not null, in Rs.)
  - `status` (text, not null: active | returned)
  - `created_at` (timestamp)

2. Security
- Enable RLS on both tables.
- Grant SELECT/INSERT/UPDATE to anon + authenticated (single-tenant app, no sign-in).
- Allow anon + authenticated CRUD via policies because data is intentionally shared.

3. Notes
- Seeded with the 5 sample vehicles from the spec.
- rentals.rental_no is the human-facing sequential number.
*/

CREATE TABLE IF NOT EXISTS vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id text UNIQUE NOT NULL,
  brand text NOT NULL,
  model text NOT NULL,
  type text NOT NULL CHECK (type IN ('car', 'bike', 'truck')),
  spec_label text NOT NULL,
  spec_value text NOT NULL,
  rate_per_day integer NOT NULL,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'rented')),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS rentals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rental_no integer NOT NULL,
  vehicle_id uuid NOT NULL REFERENCES vehicles(id),
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  days integer NOT NULL,
  rate_per_day integer NOT NULL,
  discount integer NOT NULL DEFAULT 0,
  insurance integer NOT NULL DEFAULT 0,
  total integer NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'returned')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE rentals ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON vehicles TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON rentals TO anon, authenticated;

DROP POLICY IF EXISTS "vehicles_select" ON vehicles;
CREATE POLICY "vehicles_select" ON vehicles FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "vehicles_insert" ON vehicles;
CREATE POLICY "vehicles_insert" ON vehicles FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "vehicles_update" ON vehicles;
CREATE POLICY "vehicles_update" ON vehicles FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "rentals_select" ON rentals;
CREATE POLICY "rentals_select" ON rentals FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "rentals_insert" ON rentals;
CREATE POLICY "rentals_insert" ON rentals FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "rentals_update" ON rentals;
CREATE POLICY "rentals_update" ON rentals FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

INSERT INTO vehicles (vehicle_id, brand, model, type, spec_label, spec_value, rate_per_day, status) VALUES
  ('C101', 'Toyota', 'Innova', 'car', 'Seats', '7', 3000, 'rented'),
  ('C102', 'Maruti', 'Swift', 'car', 'Seats', '5', 1500, 'available'),
  ('B201', 'Royal Enfield', 'Classic 350', 'bike', 'Engine CC', '350', 800, 'available'),
  ('B202', 'Honda', 'Activa', 'bike', 'Engine CC', '110', 400, 'available'),
  ('T301', 'Tata', '407', 'truck', 'Capacity', '2.5 tons', 4000, 'available')
ON CONFLICT (vehicle_id) DO NOTHING;
