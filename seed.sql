-- Clinical Management System Seed Data
-- This file contains sample data for testing and development

-- ============================================
-- SEED USERS
-- ============================================
-- Password is 'admin123' (in production, this should be properly hashed)
INSERT INTO users (name, email, password, role, phone, is_active) VALUES
('Admin User', 'admin@clinic.com', 'admin123', 'admin', '+1-234-567-8900', true),
('Dr. John Smith', 'doctor@clinic.com', 'doctor123', 'doctor', '+1-234-567-8901', true),
('Reception Staff', 'staff@clinic.com', 'staff123', 'staff', '+1-234-567-8902', true);

-- ============================================
-- SEED PATIENTS
-- ============================================
INSERT INTO patients (mr_number, name, cnic, gender, date_of_birth, phone, email, blood_group, address, city, height, weight, bmi, medical_history, allergies) VALUES
('MR-433247', 'Arshad Hussain', '42345-1234567-1', 'Male', '1985-03-15', '+923287790910', 'arshad.hussain@email.com', 'B+', '123 Main Street, Block A', 'Karachi', 175.0, 75.0, 24.49, 'No major medical history', 'None'),
('MR-433248', 'Ayesha Khan', '42345-2345678-2', 'Female', '1990-07-22', '+923001234567', 'ayesha.khan@email.com', 'A+', '456 Park Avenue', 'Lahore', 165.0, 60.0, 22.04, 'Diabetes Type 2', 'Penicillin'),
('MR-433249', 'Ahmed Ali', '42345-3456789-3', 'Male', '1978-11-10', '+923219876543', 'ahmed.ali@email.com', 'O+', '789 Garden Road', 'Islamabad', 180.0, 85.0, 26.23, 'Hypertension', 'None'),
('MR-433250', 'Fatima Noor', '42345-4567890-4', 'Female', '1995-05-18', '+923331234567', 'fatima.noor@email.com', 'AB+', '321 Lake View', 'Karachi', 160.0, 55.0, 21.48, 'Asthma', 'Dust'),
('MR-433251', 'Hassan Raza', '42345-5678901-5', 'Male', '1982-09-30', '+923451234567', 'hassan.raza@email.com', 'O-', '654 Hill Station', 'Rawalpindi', 178.0, 80.0, 25.25, 'No major issues', 'None');

-- ============================================
-- SEED DOCTORS
-- ============================================
INSERT INTO doctors (name, email, phone, specialization, qualification, department, license_number, experience_years, consultation_fee, city, date_of_joining, available_days, rating, status) VALUES
('Dr. Aamir Siddiqui', 'aamir.siddiqui@clinic.com', '+923001111111', 'Cardiology', 'MBBS, MD Cardiology', 'Cardiology', 'LIC-12345', 15, 2500.00, 'Karachi', '2010-01-15', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], 4.8, 'Active'),
('Dr. Samina Javed', 'samina.javed@clinic.com', '+923002222222', 'Dermatology', 'MBBS, MD Dermatology', 'Dermatology', 'LIC-23456', 12, 1500.00, 'Lahore', '2012-03-20', ARRAY['Monday', 'Wednesday', 'Friday', 'Saturday'], 4.7, 'Active'),
('Dr. Farhan Malik', 'farhan.malik@clinic.com', '+923003333333', 'Orthopedics', 'MBBS, MS Orthopedics', 'Orthopedics', 'LIC-34567', 10, 2000.00, 'Islamabad', '2014-06-10', ARRAY['Tuesday', 'Thursday', 'Saturday'], 4.9, 'Active'),
('Dr. Sarah Ahmed', 'sarah.ahmed@clinic.com', '+923004444444', 'Pediatrics', 'MBBS, DCH', 'Pediatrics', 'LIC-45678', 8, 1200.00, 'Karachi', '2016-02-28', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], 4.6, 'Active'),
('Dr. Imran Shah', 'imran.shah@clinic.com', '+923005555555', 'Neurology', 'MBBS, FCPS Neurology', 'Neurology', 'LIC-56789', 18, 3000.00, 'Lahore', '2008-09-15', ARRAY['Monday', 'Wednesday', 'Friday'], 4.9, 'Active'),
('Dr. Zainab Ali', 'zainab.ali@clinic.com', '+923006666666', 'Gynecology', 'MBBS, FCPS Gynecology', 'Gynecology', 'LIC-67890', 14, 2200.00, 'Karachi', '2011-11-20', ARRAY['Tuesday', 'Thursday', 'Saturday'], 4.7, 'Active'),
('Dr. Kamran Hussain', 'kamran.hussain@clinic.com', '+923007777777', 'Ophthalmology', 'MBBS, DO', 'Ophthalmology', 'LIC-78901', 9, 1800.00, 'Islamabad', '2015-04-12', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Friday'], 4.5, 'Active'),
('Dr. Nadia Khan', 'nadia.khan@clinic.com', '+923008888888', 'Psychiatry', 'MBBS, MRCPsych', 'Psychiatry', 'LIC-89012', 11, 2500.00, 'Lahore', '2013-07-08', ARRAY['Monday', 'Wednesday', 'Thursday', 'Friday'], 4.8, 'Active'),
('Dr. Bilal Raza', 'bilal.raza@clinic.com', '+923009999999', 'General Medicine', 'MBBS, FCPS Medicine', 'General Medicine', 'LIC-90123', 13, 1500.00, 'Karachi', '2012-01-25', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], 4.6, 'Active'),
('Dr. Hina Tariq', 'hina.tariq@clinic.com', '+923000000000', 'Radiology', 'MBBS, DMRD', 'Radiology', 'LIC-01234', 7, 1800.00, 'Islamabad', '2017-05-18', ARRAY['Tuesday', 'Wednesday', 'Thursday', 'Saturday'], 4.4, 'Active'),
('Dr. Usman Yousaf', 'usman.yousaf@clinic.com', '+923001111112', 'ENT', 'MBBS, FCPS ENT', 'ENT', 'LIC-11235', 10, 1600.00, 'Lahore', '2014-08-22', ARRAY['Monday', 'Wednesday', 'Friday', 'Saturday'], 4.7, 'Active'),
('Dr. Sana Malik', 'sana.malik@clinic.com', '+923002222223', 'Dentistry', 'BDS, MDS', 'Dentistry', 'LIC-22346', 6, 1200.00, 'Karachi', '2018-03-10', ARRAY['Monday', 'Tuesday', 'Thursday', 'Friday'], 4.5, 'Active'),
('Dr. Faisal Ahmed', 'faisal.ahmed@clinic.com', '+923003333334', 'Urology', 'MBBS, MS Urology', 'Urology', 'LIC-33457', 16, 2400.00, 'Islamabad', '2009-10-05', ARRAY['Tuesday', 'Wednesday', 'Thursday'], 4.8, 'Active'),
('Dr. Rabia Hassan', 'rabia.hassan@clinic.com', '+923004444445', 'Endocrinology', 'MBBS, MD Endocrinology', 'Endocrinology', 'LIC-44568', 9, 2000.00, 'Lahore', '2015-12-14', ARRAY['Monday', 'Wednesday', 'Friday'], 4.6, 'Active'),
('Dr. Tariq Mahmood', 'tariq.mahmood@clinic.com', '+923005555556', 'Gastroenterology', 'MBBS, FCPS Gastroenterology', 'Gastroenterology', 'LIC-55679', 12, 2300.00, 'Karachi', '2013-02-19', ARRAY['Tuesday', 'Thursday', 'Saturday'], 4.7, 'Active'),
('Dr. Maryam Siddique', 'maryam.siddique@clinic.com', '+923006666667', 'Nephrology', 'MBBS, FCPS Nephrology', 'Nephrology', 'LIC-66780', 8, 2100.00, 'Islamabad', '2016-06-30', ARRAY['Monday', 'Wednesday', 'Thursday', 'Friday'], 4.5, 'Active'),
('Dr. Asad Khan', 'asad.khan@clinic.com', '+923007777778', 'Pulmonology', 'MBBS, FCPS Pulmonology', 'Pulmonology', 'LIC-77891', 11, 1900.00, 'Lahore', '2014-09-11', ARRAY['Tuesday', 'Wednesday', 'Friday', 'Saturday'], 4.6, 'Active'),
('Dr. Saima Ashraf', 'saima.ashraf@clinic.com', '+923008888889', 'Rheumatology', 'MBBS, FCPS Rheumatology', 'Rheumatology', 'LIC-88902', 7, 1700.00, 'Karachi', '2017-11-26', ARRAY['Monday', 'Thursday', 'Saturday'], 4.4, 'Active'),
('Dr. Rizwan Ali', 'rizwan.ali@clinic.com', '+923009999990', 'Oncology', 'MBBS, FCPS Oncology', 'Oncology', 'LIC-99013', 14, 3500.00, 'Islamabad', '2011-04-07', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], 4.9, 'Active'),
('Dr. Amina Baig', 'amina.baig@clinic.com', '+923000000001', 'Anesthesiology', 'MBBS, FCPS Anesthesiology', 'Anesthesiology', 'LIC-00124', 10, 2200.00, 'Lahore', '2014-07-15', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], 4.7, 'Active');

-- ============================================
-- SEED SERVICES
-- ============================================
INSERT INTO services (name, service_type, description, fee, duration, icon, department, status) VALUES
('General Consultation', 'Consultation', 'General medical consultation and checkup', 1222.00, 30, 'Stethoscope', 'General Medicine', 'Active'),
('Cardiology Consultation', 'Consultation', 'Heart and cardiovascular system consultation', 2500.00, 45, 'Heart', 'Cardiology', 'Active'),
('Dental Checkup', 'Consultation', 'Dental examination and oral health assessment', 1200.00, 30, 'Smile', 'Dentistry', 'Active'),
('Blood Test - Complete', 'Lab Test', 'Complete blood count and analysis', 800.00, 15, 'TestTube', 'Laboratory', 'Active'),
('X-Ray Chest', 'Imaging', 'Chest X-ray imaging', 1500.00, 20, 'ScanLine', 'Radiology', 'Active'),
('Ultrasound', 'Imaging', 'Ultrasound imaging', 2000.00, 30, 'ScanEye', 'Radiology', 'Active'),
('ECG', 'Lab Test', 'Electrocardiogram test', 600.00, 15, 'Activity', 'Cardiology', 'Active'),
('Eye Examination', 'Consultation', 'Complete eye checkup and vision test', 1800.00, 40, 'Eye', 'Ophthalmology', 'Active'),
('Physical Therapy Session', 'Therapy', 'Physical rehabilitation therapy', 1500.00, 60, 'Activity', 'Physiotherapy', 'Active'),
('Minor Surgery', 'Operation', 'Minor surgical procedures', 15000.00, 120, 'ScalpelLineIcon', 'Surgery', 'Active');

-- ============================================
-- SEED APPOINTMENTS
-- ============================================
INSERT INTO appointments (patient_id, doctor_id, appointment_date, duration, reason, status)
SELECT
    (SELECT id FROM patients WHERE mr_number = 'MR-433247'),
    (SELECT id FROM doctors WHERE name = 'Dr. Aamir Siddiqui'),
    TIMESTAMP '2025-11-05 05:33:00',
    30,
    'Routine checkup',
    'Completed';

INSERT INTO appointments (patient_id, doctor_id, appointment_date, duration, reason, status)
SELECT
    (SELECT id FROM patients WHERE mr_number = 'MR-433248'),
    (SELECT id FROM doctors WHERE name = 'Dr. Sarah Ahmed'),
    TIMESTAMP '2025-11-06 10:00:00',
    45,
    'Diabetes follow-up',
    'Scheduled';

INSERT INTO appointments (patient_id, doctor_id, appointment_date, duration, reason, status)
SELECT
    (SELECT id FROM patients WHERE mr_number = 'MR-433249'),
    (SELECT id FROM doctors WHERE name = 'Dr. Farhan Malik'),
    TIMESTAMP '2025-11-06 14:00:00',
    30,
    'Knee pain consultation',
    'Confirmed';

-- ============================================
-- SEED INVOICES
-- ============================================
INSERT INTO invoices (invoice_number, patient_id, invoice_date, due_date, subtotal, tax_rate, tax_amount, discount, total, paid_amount, outstanding, status, payment_method)
SELECT
    '12',
    (SELECT id FROM patients WHERE mr_number = 'MR-433247'),
    TIMESTAMP '2025-11-04 16:00:00',
    DATE '2025-11-20',
    300.00,
    0.00,
    0.00,
    0.00,
    300.00,
    0.00,
    300.00,
    'Pending',
    NULL;

-- Add invoice items for the above invoice
INSERT INTO invoice_items (invoice_id, service_id, description, quantity, unit_price, amount)
SELECT
    (SELECT id FROM invoices WHERE invoice_number = '12'),
    (SELECT id FROM services WHERE name = 'General Consultation'),
    'General Consultation',
    1,
    300.00,
    300.00;

-- ============================================
-- SEED FORM CONFIGURATIONS (Patient Form)
-- ============================================
INSERT INTO form_configurations (form_name, field_name, field_label, field_type, is_required, is_enabled, field_order) VALUES
('patient_registration', 'name', 'Name', 'text', true, true, 1),
('patient_registration', 'phone', 'Phone', 'tel', true, true, 2),
('patient_registration', 'cnic', 'CNIC', 'text', false, true, 3),
('patient_registration', 'email', 'Email', 'email', false, true, 4),
('patient_registration', 'gender', 'Gender', 'select', true, true, 5),
('patient_registration', 'date_of_birth', 'Date Of Birth', 'date', false, true, 6),
('patient_registration', 'height', 'Height', 'number', false, true, 7),
('patient_registration', 'weight', 'Weight', 'number', false, true, 8),
('patient_registration', 'blood_group', 'Blood Group', 'select', false, true, 9);

-- ============================================
-- SEED SETTINGS
-- ============================================
-- General Settings
INSERT INTO settings (category, setting_key, setting_value, setting_type, description) VALUES
('general', 'clinic_name', 'Clinical Management System', 'string', 'Name of the clinic'),
('general', 'clinic_email', 'info@clinic.com', 'string', 'Clinic email address'),
('general', 'clinic_phone', '+1-800-CLINIC', 'string', 'Clinic phone number'),
('general', 'clinic_address', '123 Medical Center, Healthcare City', 'string', 'Clinic address'),
('general', 'registration_number', 'REG-12345', 'string', 'Registration number'),
('general', 'website', 'www.clinic.com', 'string', 'Clinic website'),
('general', 'tax_id', 'TAX-67890', 'string', 'Tax identification number');

-- Notification Settings
INSERT INTO settings (category, setting_key, setting_value, setting_type, description) VALUES
('notifications', 'email_enabled', 'true', 'boolean', 'Enable email notifications'),
('notifications', 'sms_enabled', 'true', 'boolean', 'Enable SMS notifications'),
('notifications', 'appointment_reminders', 'true', 'boolean', 'Send appointment reminders'),
('notifications', 'invoice_alerts', 'true', 'boolean', 'Send invoice alerts'),
('notifications', 'system_updates', 'false', 'boolean', 'Send system update notifications');

-- Business Hours
INSERT INTO settings (category, setting_key, setting_value, setting_type, description) VALUES
('business_hours', 'monday_open', '09:00', 'string', 'Monday opening time'),
('business_hours', 'monday_close', '17:00', 'string', 'Monday closing time'),
('business_hours', 'monday_enabled', 'true', 'boolean', 'Monday working day'),
('business_hours', 'tuesday_open', '09:00', 'string', 'Tuesday opening time'),
('business_hours', 'tuesday_close', '17:00', 'string', 'Tuesday closing time'),
('business_hours', 'tuesday_enabled', 'true', 'boolean', 'Tuesday working day'),
('business_hours', 'wednesday_open', '09:00', 'string', 'Wednesday opening time'),
('business_hours', 'wednesday_close', '17:00', 'string', 'Wednesday closing time'),
('business_hours', 'wednesday_enabled', 'true', 'boolean', 'Wednesday working day'),
('business_hours', 'thursday_open', '09:00', 'string', 'Thursday opening time'),
('business_hours', 'thursday_close', '17:00', 'string', 'Thursday closing time'),
('business_hours', 'thursday_enabled', 'true', 'boolean', 'Thursday working day'),
('business_hours', 'friday_open', '09:00', 'string', 'Friday opening time'),
('business_hours', 'friday_close', '17:00', 'string', 'Friday closing time'),
('business_hours', 'friday_enabled', 'true', 'boolean', 'Friday working day'),
('business_hours', 'saturday_open', '09:00', 'string', 'Saturday opening time'),
('business_hours', 'saturday_close', '13:00', 'string', 'Saturday closing time'),
('business_hours', 'saturday_enabled', 'false', 'boolean', 'Saturday working day'),
('business_hours', 'sunday_open', '09:00', 'string', 'Sunday opening time'),
('business_hours', 'sunday_close', '13:00', 'string', 'Sunday closing time'),
('business_hours', 'sunday_enabled', 'false', 'boolean', 'Sunday working day');

-- Billing Settings
INSERT INTO settings (category, setting_key, setting_value, setting_type, description) VALUES
('billing', 'currency', 'PKR', 'string', 'Default currency'),
('billing', 'tax_rate', '0', 'number', 'Default tax rate percentage'),
('billing', 'payment_methods', '["Cash", "Card", "Insurance", "Cheque"]', 'json', 'Available payment methods');

-- Security Settings
INSERT INTO settings (category, setting_key, setting_value, setting_type, description) VALUES
('security', 'two_factor_enabled', 'false', 'boolean', 'Enable two-factor authentication'),
('security', 'session_timeout', '3600', 'number', 'Session timeout in seconds'),
('security', 'activity_logging', 'true', 'boolean', 'Enable activity logging');

-- Backup Settings
INSERT INTO settings (category, setting_key, setting_value, setting_type, description) VALUES
('backup', 'auto_backup_enabled', 'true', 'boolean', 'Enable automatic backups'),
('backup', 'backup_frequency', 'daily', 'string', 'Backup frequency (daily, weekly, monthly)'),
('backup', 'last_backup_date', '', 'string', 'Last backup date');
