-- Clinical Management System Database Schema
-- Drop existing tables if they exist (for fresh start)
DROP TABLE IF EXISTS invoice_items CASCADE;
DROP TABLE IF EXISTS invoices CASCADE;
DROP TABLE IF EXISTS patient_charges CASCADE;
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS staff CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS doctors CASCADE;
DROP TABLE IF EXISTS patients CASCADE;
DROP TABLE IF EXISTS form_configurations CASCADE;
DROP TABLE IF EXISTS settings CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USERS TABLE (for authentication)
-- ============================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- Hashed password
    role VARCHAR(50) DEFAULT 'admin' CHECK (role IN ('admin', 'doctor', 'staff', 'receptionist')),
    phone VARCHAR(20),
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- ============================================
-- PATIENTS TABLE
-- ============================================
CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mr_number VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    cnic VARCHAR(20),
    gender VARCHAR(20) CHECK (gender IN ('Male', 'Female', 'Other')),
    date_of_birth DATE,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    blood_group VARCHAR(5),
    address TEXT,
    city VARCHAR(100),
    height DECIMAL(5,2), -- in cm
    weight DECIMAL(5,2), -- in kg
    bmi DECIMAL(5,2),
    emergency_contact_name VARCHAR(255),
    emergency_contact_phone VARCHAR(20),
    emergency_contact_relation VARCHAR(50),
    medical_history TEXT,
    current_medications TEXT,
    allergies TEXT,
    insurance_provider VARCHAR(255),
    insurance_policy_number VARCHAR(100),
    marital_status VARCHAR(20),
    nationality VARCHAR(100),
    profession VARCHAR(100),
    reference VARCHAR(255),
    tags TEXT[],
    picture_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster searches
CREATE INDEX idx_patients_mr_number ON patients(mr_number);
CREATE INDEX idx_patients_name ON patients(name);
CREATE INDEX idx_patients_phone ON patients(phone);
CREATE INDEX idx_patients_gender ON patients(gender);

-- ============================================
-- DOCTORS TABLE
-- ============================================
CREATE TABLE doctors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    gender VARCHAR(20) CHECK (gender IN ('Male', 'Female', 'Other')),
    specialization VARCHAR(100) NOT NULL,
    qualification VARCHAR(255),
    department VARCHAR(100),
    license_number VARCHAR(100) UNIQUE,
    experience_years INTEGER,
    consultation_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
    city VARCHAR(100),
    address TEXT,
    date_of_joining DATE,
    available_days TEXT[], -- ['Monday', 'Tuesday', etc.]
    working_hours JSONB DEFAULT '[]'::jsonb, -- Array of working hour objects with day, start_time, and end_time
    image_url TEXT,
    about TEXT,
    rating DECIMAL(2,1) DEFAULT 0.0 CHECK (rating >= 0 AND rating <= 5),
    status VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'On Leave')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_doctors_specialization ON doctors(specialization);
CREATE INDEX idx_doctors_status ON doctors(status);
CREATE INDEX idx_doctors_name ON doctors(name);
CREATE INDEX idx_doctors_working_hours ON doctors USING GIN (working_hours);

-- ============================================
-- STAFF TABLE
-- ============================================
CREATE TABLE staff (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20),
    role VARCHAR(50) NOT NULL CHECK (role IN ('Nurse', 'Receptionist', 'Technician', 'Pharmacist', 'Lab Technician', 'Accountant', 'Manager', 'Other')),
    department VARCHAR(100),
    address TEXT,
    qualification VARCHAR(255),
    gender VARCHAR(20) NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')),
    salary DECIMAL(10,2),
    -- Working days and hours (structured, compatible with doctors table)
    available_days TEXT[], -- e.g., ['Monday','Tuesday']
    working_hours JSONB DEFAULT '[]'::jsonb, -- Array of objects: [{day: 'Monday', start_time: '09:00', end_time: '17:00'}]
    date_of_joining DATE,
    -- status removed for staff; UI no longer relies on this column
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_staff_role ON staff(role);
CREATE INDEX idx_staff_working_hours ON staff USING GIN (working_hours);

-- ============================================
-- SERVICES TABLE
-- ============================================
CREATE TABLE services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    service_type VARCHAR(50) NOT NULL CHECK (service_type IN ('Consultation', 'Lab Test', 'Operation', 'Imaging', 'Therapy', 'Other')),
    description TEXT,
    fee DECIMAL(10,2) NOT NULL DEFAULT 0,
    duration INTEGER, -- in minutes
    icon VARCHAR(50), -- lucide icon name
    department VARCHAR(100),
    status VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_services_type ON services(service_type);
CREATE INDEX idx_services_status ON services(status);

-- ============================================
-- APPOINTMENTS TABLE
-- ============================================
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    appointment_date TIMESTAMP WITH TIME ZONE NOT NULL,
    duration INTEGER DEFAULT 30, -- in minutes
    reason TEXT,
    status VARCHAR(20) DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Confirmed', 'Completed', 'Cancelled', 'No Show')),
    notes TEXT,
    -- Payment tracking fields
    consultation_fee DECIMAL(10,2) DEFAULT 0,
    paid_amount DECIMAL(10,2) DEFAULT 0,
    payment_status VARCHAR(20) DEFAULT 'Pending' CHECK (payment_status IN ('Paid', 'Pending', 'Partially Paid', 'Not Applicable')),
    payment_method VARCHAR(50),
    payment_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_appointments_patient ON appointments(patient_id);
CREATE INDEX idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX idx_appointments_date ON appointments(appointment_date);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_appointments_payment_status ON appointments(payment_status);

-- ============================================
-- PATIENT CHARGES TABLE
-- For tracking all charges (services, injections, medications, etc.)
-- ============================================
CREATE TABLE patient_charges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
    service_id UUID REFERENCES services(id) ON DELETE SET NULL,
    charge_type VARCHAR(50) NOT NULL CHECK (charge_type IN ('Service', 'Injection', 'Medication', 'Lab Test', 'Imaging', 'Procedure', 'Other')),
    description VARCHAR(255) NOT NULL,
    quantity INTEGER DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    paid_amount DECIMAL(10,2) DEFAULT 0,
    outstanding_amount DECIMAL(10,2) NOT NULL,
    payment_status VARCHAR(20) DEFAULT 'Pending' CHECK (payment_status IN ('Paid', 'Pending', 'Partially Paid')),
    payment_method VARCHAR(50),
    payment_date TIMESTAMP WITH TIME ZONE,
    prescribed_by UUID REFERENCES doctors(id) ON DELETE SET NULL,
    notes TEXT,
    charge_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_patient_charges_patient ON patient_charges(patient_id);
CREATE INDEX idx_patient_charges_appointment ON patient_charges(appointment_id);
CREATE INDEX idx_patient_charges_payment_status ON patient_charges(payment_status);
CREATE INDEX idx_patient_charges_type ON patient_charges(charge_type);
CREATE INDEX idx_patient_charges_date ON patient_charges(charge_date);

-- ============================================
-- INVOICES TABLE
-- ============================================
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id UUID REFERENCES doctors(id) ON DELETE SET NULL,
    invoice_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    due_date DATE,
    subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
    tax_rate DECIMAL(5,2) DEFAULT 0,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    discount DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(10,2) NOT NULL DEFAULT 0,
    paid_amount DECIMAL(10,2) DEFAULT 0,
    outstanding DECIMAL(10,2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'Pending' CHECK (status IN ('Paid', 'Pending', 'Partially Paid', 'Overdue', 'Cancelled')),
    payment_method VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_invoices_patient ON invoices(patient_id);
CREATE INDEX idx_invoices_doctor ON invoices(doctor_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_date ON invoices(invoice_date);
CREATE INDEX idx_invoices_number ON invoices(invoice_number);

-- ============================================
-- INVOICE ITEMS TABLE
-- ============================================
CREATE TABLE invoice_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    service_id UUID REFERENCES services(id) ON DELETE SET NULL,
    charge_id UUID REFERENCES patient_charges(id) ON DELETE SET NULL, -- Link to patient_charges if this item is from an unpaid charge
    appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL, -- Link to appointment if this item is from an unpaid appointment
    description VARCHAR(255) NOT NULL,
    quantity INTEGER DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_invoice_items_invoice ON invoice_items(invoice_id);
CREATE INDEX idx_invoice_items_charge ON invoice_items(charge_id);
CREATE INDEX idx_invoice_items_appointment ON invoice_items(appointment_id);

-- ============================================
-- FORM CONFIGURATIONS TABLE
-- For customizable patient form fields
-- ============================================
CREATE TABLE form_configurations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    form_name VARCHAR(100) NOT NULL,
    field_name VARCHAR(100) NOT NULL,
    field_label VARCHAR(255) NOT NULL,
    field_type VARCHAR(50) NOT NULL CHECK (field_type IN ('text', 'email', 'number', 'date', 'tel', 'textarea', 'select', 'checkbox', 'radio')),
    is_required BOOLEAN DEFAULT false,
    is_enabled BOOLEAN DEFAULT true,
    field_order INTEGER DEFAULT 0,
    options TEXT[], -- for select, checkbox, radio fields
    placeholder VARCHAR(255),
    validation_rules JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(form_name, field_name)
);

CREATE INDEX idx_form_config_form_name ON form_configurations(form_name);
CREATE INDEX idx_form_config_enabled ON form_configurations(is_enabled);

-- ============================================
-- SETTINGS TABLE
-- ============================================
CREATE TABLE settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category VARCHAR(50) NOT NULL,
    setting_key VARCHAR(100) NOT NULL,
    setting_value TEXT,
    setting_type VARCHAR(50) DEFAULT 'string', -- string, number, boolean, json
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(category, setting_key)
);

CREATE INDEX idx_settings_category ON settings(category);

-- ============================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON patients FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_doctors_updated_at BEFORE UPDATE ON doctors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_staff_updated_at BEFORE UPDATE ON staff FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON services FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON appointments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_patient_charges_updated_at BEFORE UPDATE ON patient_charges FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON invoices FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_form_configurations_updated_at BEFORE UPDATE ON form_configurations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_settings_updated_at BEFORE UPDATE ON settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (Optional - for future multi-tenancy)
-- ============================================
-- ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- Create policies as needed for authentication

-- ============================================
-- AUTO-GENERATE MR NUMBER FOR PATIENTS
-- ============================================
-- This system automatically generates unique MR numbers in format: MR-YYYY-XXXX
-- Example: MR-2025-0001, MR-2025-0002, etc.
-- The database trigger ensures no manual MR number entry is needed

-- Clean up existing objects (to ensure fresh setup)
DROP TRIGGER IF EXISTS trigger_set_patient_mr_number ON patients;
DROP FUNCTION IF EXISTS set_patient_mr_number();
DROP FUNCTION IF EXISTS generate_mr_number();
DROP SEQUENCE IF EXISTS patient_mr_sequence;

-- Step 1: Create a sequence for MR number generation
CREATE SEQUENCE patient_mr_sequence START 1;

-- Step 2: Sync sequence with existing data (if any patients already exist)
DO $$
DECLARE
    max_mr_num INTEGER := 0;
    current_year TEXT := TO_CHAR(CURRENT_DATE, 'YYYY');
    patient_record RECORD;
BEGIN
    -- Find highest MR number across ALL years (not just current)
    -- This ensures the sequence is higher than any existing MR number
    FOR patient_record IN
        SELECT mr_number
        FROM patients
        WHERE mr_number ~ '^MR-[0-9]{4}-[0-9]+$'
    LOOP
        DECLARE
            num_part INTEGER;
        BEGIN
            num_part := CAST(SPLIT_PART(patient_record.mr_number, '-', 3) AS INTEGER);
            IF num_part > max_mr_num THEN
                max_mr_num := num_part;
            END IF;
        EXCEPTION
            WHEN OTHERS THEN
                -- Skip invalid MR numbers
                CONTINUE;
        END;
    END LOOP;

    -- Set sequence to next available number
    IF max_mr_num > 0 THEN
        PERFORM setval('patient_mr_sequence', max_mr_num + 1, false);
        RAISE NOTICE '✓ Synced sequence with existing data. Highest existing number: %, sequence starts at: %',
            max_mr_num, max_mr_num + 1;
        RAISE NOTICE '✓ Next MR number will be: MR-%-% (or higher if year-specific numbers exist)',
            current_year, LPAD((max_mr_num + 1)::TEXT, 4, '0');
    ELSE
        RAISE NOTICE '✓ No existing MR numbers found. Starting from MR-%-0001', current_year;
    END IF;
END $$;

-- Step 3: Create function to generate unique MR numbers with collision detection
-- This function includes retry logic to handle race conditions
CREATE OR REPLACE FUNCTION generate_mr_number()
RETURNS TEXT AS $$
DECLARE
    next_id INTEGER;
    year_part TEXT;
    new_mr_number TEXT;
    max_existing INTEGER;
    attempt INTEGER := 0;
    max_attempts INTEGER := 10;
BEGIN
    -- Get current year (format: YYYY)
    year_part := TO_CHAR(CURRENT_DATE, 'YYYY');

    -- Loop with collision detection
    LOOP
        -- Find the highest existing MR number for current year pattern
        SELECT COALESCE(
            MAX(
                CASE
                    WHEN mr_number ~ ('^MR-' || year_part || '-[0-9]+$')
                    THEN CAST(SPLIT_PART(mr_number, '-', 3) AS INTEGER)
                    ELSE 0
                END
            ),
            0
        ) INTO max_existing
        FROM patients;

        -- Get next sequence value and compare with max existing
        -- Use whichever is higher to ensure uniqueness
        next_id := GREATEST(max_existing + 1, nextval('patient_mr_sequence'));

        -- Update sequence if we're using a higher value than the sequence
        IF next_id > currval('patient_mr_sequence') THEN
            PERFORM setval('patient_mr_sequence', next_id, true);
        END IF;

        -- Format: MR-YYYY-XXXX (e.g., MR-2025-0001)
        new_mr_number := 'MR-' || year_part || '-' || LPAD(next_id::TEXT, 4, '0');

        -- Check if this MR number already exists (collision detection)
        IF NOT EXISTS (SELECT 1 FROM patients WHERE mr_number = new_mr_number) THEN
            -- MR number is unique, return it
            RETURN new_mr_number;
        END IF;

        -- If we get here, there was a collision, increment attempt counter
        attempt := attempt + 1;
        IF attempt >= max_attempts THEN
            RAISE EXCEPTION 'Failed to generate unique MR number after % attempts', max_attempts;
        END IF;

        -- Continue loop to try again with next sequence value
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Step 4: Create trigger function to auto-assign MR number on insert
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

-- Step 5: Create trigger that fires before insert on patients table
CREATE TRIGGER trigger_set_patient_mr_number
    BEFORE INSERT ON patients
    FOR EACH ROW
    EXECUTE FUNCTION set_patient_mr_number();

-- ============================================
-- END OF SCHEMA
-- ============================================
-- Run seed.sql separately to populate with sample data