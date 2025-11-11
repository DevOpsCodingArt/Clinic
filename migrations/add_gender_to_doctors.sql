-- Migration: Add gender column to doctors table
-- This adds a gender field to the existing doctors table

-- ============================================
-- ADD GENDER COLUMN TO DOCTORS TABLE
-- ============================================
ALTER TABLE doctors
ADD COLUMN IF NOT EXISTS gender VARCHAR(20) CHECK (gender IN ('Male', 'Female', 'Other'));

-- Add comment to explain the column
COMMENT ON COLUMN doctors.gender IS 'Gender of the doctor - Male, Female, or Other';

-- ============================================
-- OPTIONAL: Update existing records with default values
-- ============================================
-- If you want to set a default gender for existing doctors, uncomment and run:
-- UPDATE doctors SET gender = 'Male' WHERE gender IS NULL;
