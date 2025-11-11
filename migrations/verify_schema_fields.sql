-- Migration: Verify and ensure all form designer fields exist in database
-- This script checks and adds any missing columns from form designers

-- ============================================
-- PATIENTS TABLE - Verify all form designer fields
-- ============================================

-- Check if patients table exists and has all required columns
DO $$
BEGIN
    -- Add any missing columns for patients
    -- These match the form designer fields

    -- Basic Information
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='mr_number') THEN
        ALTER TABLE patients ADD COLUMN mr_number VARCHAR(50) UNIQUE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='name') THEN
        ALTER TABLE patients ADD COLUMN name VARCHAR(255) NOT NULL DEFAULT '';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='cnic') THEN
        ALTER TABLE patients ADD COLUMN cnic VARCHAR(20);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='email') THEN
        ALTER TABLE patients ADD COLUMN email VARCHAR(255);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='gender') THEN
        ALTER TABLE patients ADD COLUMN gender VARCHAR(20) CHECK (gender IN ('Male', 'Female', 'Other'));
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='date_of_birth') THEN
        ALTER TABLE patients ADD COLUMN date_of_birth DATE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='phone') THEN
        ALTER TABLE patients ADD COLUMN phone VARCHAR(20);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='blood_group') THEN
        ALTER TABLE patients ADD COLUMN blood_group VARCHAR(5);
    END IF;

    -- Physical measurements
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='height') THEN
        ALTER TABLE patients ADD COLUMN height DECIMAL(5,2);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='weight') THEN
        ALTER TABLE patients ADD COLUMN weight DECIMAL(5,2);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='bmi') THEN
        ALTER TABLE patients ADD COLUMN bmi DECIMAL(5,2);
    END IF;

    -- Contact information
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='address') THEN
        ALTER TABLE patients ADD COLUMN address TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='city') THEN
        ALTER TABLE patients ADD COLUMN city VARCHAR(100);
    END IF;

    -- Emergency contact
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='emergency_contact_name') THEN
        ALTER TABLE patients ADD COLUMN emergency_contact_name VARCHAR(255);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='emergency_contact_phone') THEN
        ALTER TABLE patients ADD COLUMN emergency_contact_phone VARCHAR(20);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='emergency_contact_relation') THEN
        ALTER TABLE patients ADD COLUMN emergency_contact_relation VARCHAR(50);
    END IF;

    -- Medical information
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='medical_history') THEN
        ALTER TABLE patients ADD COLUMN medical_history TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='current_medications') THEN
        ALTER TABLE patients ADD COLUMN current_medications TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='allergies') THEN
        ALTER TABLE patients ADD COLUMN allergies TEXT;
    END IF;

    -- Insurance
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='insurance_provider') THEN
        ALTER TABLE patients ADD COLUMN insurance_provider VARCHAR(255);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='insurance_policy_number') THEN
        ALTER TABLE patients ADD COLUMN insurance_policy_number VARCHAR(100);
    END IF;

    -- Additional information
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='marital_status') THEN
        ALTER TABLE patients ADD COLUMN marital_status VARCHAR(20);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='nationality') THEN
        ALTER TABLE patients ADD COLUMN nationality VARCHAR(100);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='profession') THEN
        ALTER TABLE patients ADD COLUMN profession VARCHAR(100);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='reference') THEN
        ALTER TABLE patients ADD COLUMN reference VARCHAR(255);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='tags') THEN
        ALTER TABLE patients ADD COLUMN tags TEXT[];
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='patients' AND column_name='picture_url') THEN
        ALTER TABLE patients ADD COLUMN picture_url TEXT;
    END IF;

    RAISE NOTICE 'Patients table columns verified and updated';
END $$;

-- ============================================
-- DOCTORS TABLE - Verify all form designer fields
-- ============================================

DO $$
BEGIN
    -- Add any missing columns for doctors
    -- These match the doctor form designer fields

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctors' AND column_name='name') THEN
        ALTER TABLE doctors ADD COLUMN name VARCHAR(255) NOT NULL DEFAULT '';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctors' AND column_name='email') THEN
        ALTER TABLE doctors ADD COLUMN email VARCHAR(255) UNIQUE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctors' AND column_name='phone') THEN
        ALTER TABLE doctors ADD COLUMN phone VARCHAR(20);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctors' AND column_name='specialization') THEN
        ALTER TABLE doctors ADD COLUMN specialization VARCHAR(100);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctors' AND column_name='qualification') THEN
        ALTER TABLE doctors ADD COLUMN qualification VARCHAR(255);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctors' AND column_name='department') THEN
        ALTER TABLE doctors ADD COLUMN department VARCHAR(100);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctors' AND column_name='license_number') THEN
        ALTER TABLE doctors ADD COLUMN license_number VARCHAR(100) UNIQUE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctors' AND column_name='experience_years') THEN
        ALTER TABLE doctors ADD COLUMN experience_years INTEGER;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctors' AND column_name='consultation_fee') THEN
        ALTER TABLE doctors ADD COLUMN consultation_fee DECIMAL(10,2) DEFAULT 0;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctors' AND column_name='city') THEN
        ALTER TABLE doctors ADD COLUMN city VARCHAR(100);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctors' AND column_name='address') THEN
        ALTER TABLE doctors ADD COLUMN address TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctors' AND column_name='date_of_joining') THEN
        ALTER TABLE doctors ADD COLUMN date_of_joining DATE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctors' AND column_name='available_days') THEN
        ALTER TABLE doctors ADD COLUMN available_days TEXT[];
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctors' AND column_name='image_url') THEN
        ALTER TABLE doctors ADD COLUMN image_url TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctors' AND column_name='about') THEN
        ALTER TABLE doctors ADD COLUMN about TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctors' AND column_name='rating') THEN
        ALTER TABLE doctors ADD COLUMN rating DECIMAL(2,1) DEFAULT 0.0 CHECK (rating >= 0 AND rating <= 5);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='doctors' AND column_name='status') THEN
        ALTER TABLE doctors ADD COLUMN status VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'On Leave'));
    END IF;

    RAISE NOTICE 'Doctors table columns verified and updated';
END $$;

-- ============================================
-- CREATE INDEXES IF NOT EXISTS
-- ============================================

-- Patients indexes
CREATE INDEX IF NOT EXISTS idx_patients_mr_number ON patients(mr_number);
CREATE INDEX IF NOT EXISTS idx_patients_name ON patients(name);
CREATE INDEX IF NOT EXISTS idx_patients_phone ON patients(phone);
CREATE INDEX IF NOT EXISTS idx_patients_gender ON patients(gender);
CREATE INDEX IF NOT EXISTS idx_patients_email ON patients(email);
CREATE INDEX IF NOT EXISTS idx_patients_cnic ON patients(cnic);

-- Doctors indexes
CREATE INDEX IF NOT EXISTS idx_doctors_name ON doctors(name);
CREATE INDEX IF NOT EXISTS idx_doctors_email ON doctors(email);
CREATE INDEX IF NOT EXISTS idx_doctors_specialization ON doctors(specialization);
CREATE INDEX IF NOT EXISTS idx_doctors_status ON doctors(status);
CREATE INDEX IF NOT EXISTS idx_doctors_department ON doctors(department);

-- Success message
DO $$
BEGIN
    RAISE NOTICE '✓ Schema verification complete!';
    RAISE NOTICE '✓ All form designer fields are present in the database';
    RAISE NOTICE '✓ Indexes created successfully';
END $$;
