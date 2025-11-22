-- Add transaction_type and to_user_id to trip_users table if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'trip_users' AND column_name = 'transaction_type'
  ) THEN
    ALTER TABLE trip_users
    ADD COLUMN transaction_type TEXT CHECK (transaction_type IN ('borrow', 'lent'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'trip_users' AND column_name = 'to_user_id'
  ) THEN
    ALTER TABLE trip_users
    ADD COLUMN to_user_id UUID REFERENCES users(id) ON DELETE CASCADE;
  END IF;

  -- Make transaction_type NOT NULL if it's null and add default
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'trip_users' AND column_name = 'transaction_type' AND is_nullable = 'YES'
  ) THEN
    -- Set default for existing rows
    UPDATE trip_users SET transaction_type = 'borrow' WHERE transaction_type IS NULL;
    ALTER TABLE trip_users ALTER COLUMN transaction_type SET NOT NULL;
  END IF;
END $$;

