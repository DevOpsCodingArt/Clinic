-- Migration to fix VARCHAR length constraints in doctors table
-- This fixes the "value too long for type character varying(50)" error

-- Increase license_number from VARCHAR(50) to VARCHAR(100)
ALTER TABLE doctors
ALTER COLUMN license_number TYPE VARCHAR(100);

-- Ensure other columns have appropriate lengths to match schema
-- (These are preventive measures to avoid similar issues)

-- Verify name is VARCHAR(255) (should already be, but making sure)
ALTER TABLE doctors
ALTER COLUMN name TYPE VARCHAR(255);

-- Verify email is VARCHAR(255)
ALTER TABLE doctors
ALTER COLUMN email TYPE VARCHAR(255);

-- Verify phone is VARCHAR(20)
ALTER TABLE doctors
ALTER COLUMN phone TYPE VARCHAR(20);

-- Verify gender is VARCHAR(20)
ALTER TABLE doctors
ALTER COLUMN gender TYPE VARCHAR(20);

-- Verify specialization is VARCHAR(100)
ALTER TABLE doctors
ALTER COLUMN specialization TYPE VARCHAR(100);

-- Verify qualification is VARCHAR(255)
ALTER TABLE doctors
ALTER COLUMN qualification TYPE VARCHAR(255);

-- Verify department is VARCHAR(100)
ALTER TABLE doctors
ALTER COLUMN department TYPE VARCHAR(100);

-- Verify city is VARCHAR(100)
ALTER TABLE doctors
ALTER COLUMN city TYPE VARCHAR(100);

-- Verify status is VARCHAR(20)
ALTER TABLE doctors
ALTER COLUMN status TYPE VARCHAR(20);

-- Add comment to document the change
COMMENT ON COLUMN doctors.license_number IS 'Medical license number (increased to 100 chars to accommodate longer license numbers)';
