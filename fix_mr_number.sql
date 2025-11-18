-- Fix MR Number Generation Issue
-- Run this script in Supabase SQL Editor to fix the duplicate key issue

-- ============================================
-- Step 1: Drop existing trigger and functions
-- ============================================
DROP TRIGGER IF EXISTS trigger_set_patient_mr_number ON patients;
DROP FUNCTION IF EXISTS set_patient_mr_number();
DROP FUNCTION IF EXISTS generate_mr_number();
DROP SEQUENCE IF EXISTS patient_mr_sequence;

-- ============================================
-- Step 2: Create new sequence starting from current max
-- ============================================
-- This will find the highest existing MR number and start from there
DO $$
DECLARE
    max_mr_num INTEGER := 0;
    mr_val TEXT;
BEGIN
    -- Try to extract the highest numeric part from existing MR numbers
    SELECT COALESCE(MAX(
        CASE
            WHEN mr_number ~ 'MR-\d{4}-\d+' THEN
                CAST(SUBSTRING(mr_number FROM 'MR-\d{4}-(\d+)') AS INTEGER)
            ELSE 0
        END
    ), 0) INTO max_mr_num
    FROM patients;

    -- Create sequence starting from max + 1
    EXECUTE format('CREATE SEQUENCE patient_mr_sequence START %s', max_mr_num + 1);
END $$;

-- ============================================
-- Step 3: Create function to generate MR numbers
-- ============================================
CREATE OR REPLACE FUNCTION generate_mr_number()
RETURNS TEXT AS $$
DECLARE
    next_id INTEGER;
    year_part TEXT;
    new_mr_number TEXT;
    attempt INTEGER := 0;
    max_attempts INTEGER := 10;
BEGIN
    LOOP
        -- Get the next value from the sequence
        next_id := nextval('patient_mr_sequence');

        -- Get current year
        year_part := TO_CHAR(CURRENT_DATE, 'YYYY');

        -- Format: MR-YYYY-XXXX (e.g., MR-2025-0001)
        new_mr_number := 'MR-' || year_part || '-' || LPAD(next_id::TEXT, 4, '0');

        -- Check if this MR number already exists
        IF NOT EXISTS (SELECT 1 FROM patients WHERE mr_number = new_mr_number) THEN
            RETURN new_mr_number;
        END IF;

        -- Increment attempt counter
        attempt := attempt + 1;

        -- If we've tried too many times, raise an error
        IF attempt >= max_attempts THEN
            RAISE EXCEPTION 'Failed to generate unique MR number after % attempts', max_attempts;
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Step 4: Create trigger function
-- ============================================
CREATE OR REPLACE FUNCTION set_patient_mr_number()
RETURNS TRIGGER AS $$
BEGIN
    -- Only generate MR number if it's not provided or empty
    IF NEW.mr_number IS NULL OR NEW.mr_number = '' THEN
        NEW.mr_number := generate_mr_number();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Step 5: Create trigger
-- ============================================
CREATE TRIGGER trigger_set_patient_mr_number
    BEFORE INSERT ON patients
    FOR EACH ROW
    EXECUTE FUNCTION set_patient_mr_number();

-- ============================================
-- Step 6: Verify setup
-- ============================================
SELECT 'Setup completed successfully!' AS status;
SELECT 'Next MR number will be: ' || generate_mr_number() AS next_mr_number;
