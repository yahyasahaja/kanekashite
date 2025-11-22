-- Add portion_amount and paid_amount to trip_users table
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'trip_users' AND column_name = 'portion_amount'
  ) THEN
    ALTER TABLE trip_users 
    ADD COLUMN portion_amount DECIMAL(15, 2) NOT NULL DEFAULT 0;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'trip_users' AND column_name = 'paid_amount'
  ) THEN
    ALTER TABLE trip_users 
    ADD COLUMN paid_amount DECIMAL(15, 2) NOT NULL DEFAULT 0;
  END IF;
  
  -- Update existing rows: set portion_amount = amount, paid_amount = 0
  UPDATE trip_users 
  SET portion_amount = amount, paid_amount = 0 
  WHERE portion_amount = 0 AND paid_amount = 0;
END $$;

