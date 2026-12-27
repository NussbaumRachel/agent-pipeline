-- Idempotent schema. Agents append here.
SELECT 1;

-- REQ-001
CREATE TABLE IF NOT EXISTS customers (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  phone text NOT NULL,
  CONSTRAINT customers_phone_key UNIQUE (phone)
);
