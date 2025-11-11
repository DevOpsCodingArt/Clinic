-- Migration: Add auto-increment MR Number for patients
-- This creates a function and trigger to automatically generate MR numbers

-- ============================================
-- SEQUENCE FOR MR NUMBER
-- ============================================
-- Create a sequence for the numeric part of MR number
CREATE SEQUENCE IF NOT EXISTS patient_mr_sequence START 1;

-- ============================================
-- FUNCTION TO GENERATE MR NUMBER
-- ============================================
CREATE OR REPLACE FUNCTION generate_mr_number()
RETURNS TEXT AS $$
DECLARE
    next_id INTEGER;
    year_part TEXT;
    mr_number TEXT;
BEGIN
    -- Get the next value from the sequence
    next_id := nextval('patient_mr_sequence');

    -- Get current year
    year_part := TO_CHAR(CURRENT_DATE, 'YYYY');

    -- Format: MR-YYYY-XXXX (e.g., MR-2025-0001)
    mr_number := 'MR-' || year_part || '-' || LPAD(next_id::TEXT, 4, '0');

    RETURN mr_number;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGER FUNCTION FOR AUTO-GENERATING MR NUMBER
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
-- CREATE TRIGGER
-- ============================================
-- Drop trigger if exists
DROP TRIGGER IF EXISTS trigger_set_patient_mr_number ON patients;

-- Create trigger that fires before insert
CREATE TRIGGER trigger_set_patient_mr_number
    BEFORE INSERT ON patients
    FOR EACH ROW
    EXECUTE FUNCTION set_patient_mr_number();

-- ============================================
-- OPTIONAL: Reset sequence to start from current max
-- Run this only if you have existing patients
-- ============================================
-- This will set the sequence to continue from the highest existing MR number
DO $$
DECLARE
    max_mr_num INTEGER;
BEGIN
    -- Try to extract the highest numeric part from existing MR numbers
    SELECT COALESCE(MAX(
        CASE
            WHEN mr_number ~ '^MR-[0-9]{4}-[0-9]+$'
            THEN CAST(SUBSTRING(mr_number FROM 'MR-[0-9]{4}-([0-9]+)$') AS INTEGER)
            ELSE 0
        END
    ), 0) INTO max_mr_num
    FROM patients;

    -- Set the sequence to start from max + 1
    IF max_mr_num > 0 THEN
        PERFORM setval('patient_mr_sequence', max_mr_num);
    END IF;
END $$;

-- Test the function (uncomment to test)
-- SELECT generate_mr_number();
-- SELECT generate_mr_number();
-- SELECT generate_mr_number();
-- Expected output: MR-2025-0001, MR-2025-0002, MR-2025-0003
