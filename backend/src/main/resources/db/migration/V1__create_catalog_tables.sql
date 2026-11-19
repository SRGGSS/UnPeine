CREATE TABLE Product (
  p_id TEXT PRIMARY KEY,
  p_name TEXT NOT NULL,
  p_image TEXT,
  p_unit TEXT,
  p_amount DECIMAL(8,3),
  p_price DECIMAL(8,3) NOT NULL,
  p_old_price DECIMAL(8,3)
);
