-- Clinical Management System - Comprehensive Seed Data
-- This file contains extensive sample data for production-ready testing

-- ============================================
-- CLEAR EXISTING DATA (Optional - Use with caution!)
-- ============================================
-- TRUNCATE TABLE invoice_items, invoices, patient_charges, appointments, staff, services, doctors, patients, form_configurations, settings, users CASCADE;

-- ============================================
-- SEED USERS (10 users)
-- ============================================
INSERT INTO users (name, email, password, role, phone, is_active) VALUES
('Admin User', 'admin@clinical.com', 'admin123', 'admin', '+923001234567', true),
('Dr. Muhammad Ali', 'dr.ali@clinical.com', 'doctor123', 'doctor', '+923011234567', true),
('Reception Manager', 'reception@clinical.com', 'staff123', 'receptionist', '+923021234567', true),
('Dr. Fatima Zahra', 'dr.fatima@clinical.com', 'doctor123', 'doctor', '+923031234567', true),
('Staff Coordinator', 'coordinator@clinical.com', 'staff123', 'staff', '+923041234567', true),
('Dr. Ahmed Khan', 'dr.ahmed@clinical.com', 'doctor123', 'doctor', '+923051234567', true),
('Lab Manager', 'lab@clinical.com', 'staff123', 'staff', '+923061234567', true),
('Billing Staff', 'billing@clinical.com', 'staff123', 'staff', '+923071234567', true),
('Dr. Sara Malik', 'dr.sara@clinical.com', 'doctor123', 'doctor', '+923081234567', true),
('IT Admin', 'it@clinical.com', 'admin123', 'admin', '+923091234567', true);

-- ============================================
-- SEED PATIENTS (100 patients with comprehensive data)
-- ============================================
INSERT INTO patients (name, cnic, gender, date_of_birth, phone, email, blood_group, address, city, height, weight, bmi, emergency_contact_name, emergency_contact_phone, emergency_contact_relation, medical_history, current_medications, allergies, insurance_provider, insurance_policy_number, marital_status, nationality, profession, reference) VALUES
-- Batch 1: 1-20
('Muhammad Moiz Ahmad', '42101-1234567-1', 'Male', '1995-06-15', '+923287790910', 'moiz.ahmad@email.com', 'B+', 'House 123, Block A, Gulshan-e-Iqbal', 'Karachi', 175.0, 70.0, 22.86, 'Arshad Hussain', '+923001111111', 'Father', 'No major medical history', 'None', 'None', 'Adamjee Insurance', 'ADM-12345', 'Single', 'Pakistani', 'Software Engineer', 'Walk-in'),
('Ayesha Khan', '42201-2345678-2', 'Female', '1988-03-22', '+923001234568', 'ayesha.khan@email.com', 'A+', 'Apartment 45, DHA Phase 5', 'Karachi', 165.0, 60.0, 22.04, 'Hassan Khan', '+923002222222', 'Husband', 'Diabetes Type 2 diagnosed 2020', 'Metformin 500mg', 'Penicillin', 'State Life Insurance', 'SLI-67890', 'Married', 'Pakistani', 'Teacher', 'Doctor Referral'),
('Ahmed Ali Siddiqui', '42301-3456789-3', 'Male', '1975-11-10', '+923003334455', 'ahmed.siddiqui@email.com', 'O+', 'House 789, Clifton Block 2', 'Karachi', 180.0, 85.0, 26.23, 'Fatima Ali', '+923003333333', 'Wife', 'Hypertension since 2015', 'Amlodipine 5mg', 'None', 'EFU Insurance', 'EFU-11111', 'Married', 'Pakistani', 'Businessman', 'Social Media'),
('Fatima Noor', '42401-4567890-4', 'Female', '1990-05-18', '+923331234567', 'fatima.noor@email.com', 'AB+', 'Flat 12, Bahadurabad', 'Karachi', 160.0, 55.0, 21.48, 'Noor Ahmed', '+923004444444', 'Father', 'Asthma since childhood', 'Salbutamol inhaler', 'Dust, Pollen', 'Jubilee Insurance', 'JUB-22222', 'Single', 'Pakistani', 'Graphic Designer', 'Website'),
('Hassan Raza', '42501-5678901-5', 'Male', '1982-09-30', '+923451234567', 'hassan.raza@email.com', 'O-', 'House 654, Nazimabad', 'Karachi', 178.0, 80.0, 25.25, 'Saira Hassan', '+923005555555', 'Wife', 'No major issues', 'None', 'None', 'None', NULL, 'Married', 'Pakistani', 'Banker', 'Walk-in'),
('Zainab Ahmed', '42601-6789012-6', 'Female', '1993-07-25', '+923211234567', 'zainab.ahmed@email.com', 'B-', 'Apartment 8, Malir Cantt', 'Karachi', 162.0, 58.0, 22.10, 'Ahmed Ali', '+923006666666', 'Father', 'Thyroid disorder', 'Levothyroxine 50mcg', 'Sulfa drugs', 'Adamjee Insurance', 'ADM-33333', 'Single', 'Pakistani', 'Pharmacist', 'Doctor Referral'),
('Usman Tariq', '42701-7890123-7', 'Male', '1987-02-14', '+923121234567', 'usman.tariq@email.com', 'A-', 'House 234, North Nazimabad', 'Karachi', 172.0, 75.0, 25.35, 'Amina Usman', '+923007777777', 'Wife', 'Gastric issues', 'Omeprazole 20mg', 'None', 'State Life Insurance', 'SLI-44444', 'Married', 'Pakistani', 'Engineer', 'Social Media'),
('Sana Malik', '42801-8901234-8', 'Female', '1991-08-19', '+923341234567', 'sana.malik@email.com', 'AB-', 'Flat 56, Gulistan-e-Jauhar', 'Karachi', 168.0, 62.0, 21.97, 'Malik Ahmad', '+923008888888', 'Father', 'Migraine headaches', 'Sumatriptan as needed', 'Aspirin', 'EFU Insurance', 'EFU-55555', 'Single', 'Pakistani', 'Doctor', 'Walk-in'),
('Bilal Khan', '42901-9012345-9', 'Male', '1985-12-05', '+923231234567', 'bilal.khan@email.com', 'B+', 'House 111, Buffer Zone', 'Karachi', 177.0, 82.0, 26.17, 'Rabia Bilal', '+923009999999', 'Wife', 'Previous knee surgery 2019', 'None', 'None', 'Jubilee Insurance', 'JUB-66666', 'Married', 'Pakistani', 'Architect', 'Doctor Referral'),
('Rabia Hassan', '42102-0123456-0', 'Female', '1994-04-28', '+923111234567', 'rabia.hassan@email.com', 'O+', 'Apartment 23, Saddar', 'Karachi', 163.0, 56.0, 21.07, 'Hassan Ali', '+923001010101', 'Father', 'No major medical history', 'None', 'None', 'None', NULL, 'Single', 'Pakistani', 'Journalist', 'Website'),
('Imran Siddiqui', '42202-1234567-1', 'Male', '1979-10-12', '+923321234567', 'imran.siddiqui@email.com', 'A+', 'House 567, Korangi', 'Karachi', 174.0, 78.0, 25.76, 'Nadia Imran', '+923002020202', 'Wife', 'High cholesterol', 'Atorvastatin 10mg', 'None', 'Adamjee Insurance', 'ADM-77777', 'Married', 'Pakistani', 'Accountant', 'Walk-in'),
('Nadia Yousaf', '42302-2345678-2', 'Female', '1989-06-30', '+923131234567', 'nadia.yousaf@email.com', 'B+', 'Flat 78, Defence Phase 6', 'Karachi', 166.0, 59.0, 21.40, 'Yousaf Ali', '+923003030303', 'Father', 'Anemia', 'Iron supplements', 'None', 'State Life Insurance', 'SLI-88888', 'Married', 'Pakistani', 'Lawyer', 'Doctor Referral'),
('Kamran Shah', '42402-3456789-3', 'Male', '1986-01-17', '+923351234567', 'kamran.shah@email.com', 'AB+', 'House 890, Liaquatabad', 'Karachi', 179.0, 84.0, 26.21, 'Sadia Kamran', '+923004040404', 'Wife', 'No major issues', 'None', 'None', 'EFU Insurance', 'EFU-99999', 'Married', 'Pakistani', 'Sales Manager', 'Social Media'),
('Saira Akhtar', '42502-4567890-4', 'Female', '1992-09-08', '+923141234567', 'saira.akhtar@email.com', 'O-', 'Apartment 45, FB Area', 'Karachi', 161.0, 54.0, 20.82, 'Akhtar Ali', '+923005050505', 'Father', 'Vitamin D deficiency', 'Vitamin D3 supplements', 'None', 'Jubilee Insurance', 'JUB-10001', 'Single', 'Pakistani', 'HR Manager', 'Website'),
('Faisal Ahmed', '42602-5678901-5', 'Male', '1984-03-25', '+923151234567', 'faisal.ahmed@email.com', 'A-', 'House 234, Gulshan-e-Maymar', 'Karachi', 176.0, 81.0, 26.13, 'Hina Faisal', '+923006060606', 'Wife', 'Back pain issues', 'Pain relievers as needed', 'None', 'None', NULL, 'Married', 'Pakistani', 'IT Professional', 'Walk-in'),
('Hina Tariq', '42702-6789012-6', 'Female', '1990-11-14', '+923251234567', 'hina.tariq@email.com', 'B-', 'Flat 67, Clifton Block 8', 'Karachi', 164.0, 57.0, 21.18, 'Tariq Mahmood', '+923007070707', 'Father', 'Seasonal allergies', 'Antihistamines', 'Pollen', 'Adamjee Insurance', 'ADM-10002', 'Single', 'Pakistani', 'Fashion Designer', 'Doctor Referral'),
('Tariq Mahmood', '42802-7890123-7', 'Male', '1977-07-21', '+923361234567', 'tariq.mahmood@email.com', 'AB-', 'House 789, Scheme 33', 'Karachi', 173.0, 77.0, 25.73, 'Saima Tariq', '+923008080808', 'Wife', 'Previous heart surgery 2018', 'Blood thinners', 'None', 'State Life Insurance', 'SLI-10003', 'Married', 'Pakistani', 'Professor', 'Social Media'),
('Saima Bashir', '42902-8901234-8', 'Female', '1988-02-09', '+923161234567', 'saima.bashir@email.com', 'O+', 'Apartment 90, Shahrah-e-Faisal', 'Karachi', 167.0, 61.0, 21.86, 'Bashir Ahmed', '+923009090909', 'Father', 'No major medical history', 'None', 'None', 'EFU Insurance', 'EFU-10004', 'Single', 'Pakistani', 'Dentist', 'Website'),
('Rizwan Ali', '42103-9012345-9', 'Male', '1981-05-16', '+923171234567', 'rizwan.ali@email.com', 'B+', 'House 456, Landhi', 'Karachi', 175.0, 79.0, 25.80, 'Amna Rizwan', '+923001111112', 'Wife', 'Diabetes Type 1', 'Insulin therapy', 'None', 'Jubilee Insurance', 'JUB-10005', 'Married', 'Pakistani', 'Pharmacist', 'Walk-in'),
('Amna Rashid', '42203-0123456-0', 'Female', '1993-12-03', '+923181234567', 'amna.rashid@email.com', 'A+', 'Flat 12, Johar Town', 'Lahore', 162.0, 55.0, 20.96, 'Rashid Ali', '+923002222223', 'Father', 'No major issues', 'None', 'None', 'None', NULL, 'Single', 'Pakistani', 'Marketing Executive', 'Doctor Referral'),
-- Batch 2: 21-40
('Asad Mahmood', '42303-1234567-1', 'Male', '1976-08-27', '+923191234567', 'asad.mahmood@email.com', 'O-', 'House 234, Model Town', 'Lahore', 171.0, 73.0, 24.96, 'Shazia Asad', '+923003333334', 'Wife', 'Hypertension', 'Losartan 50mg', 'None', 'Adamjee Insurance', 'ADM-10006', 'Married', 'Pakistani', 'Civil Engineer', 'Social Media'),
('Shazia Iqbal', '42403-2345678-2', 'Female', '1991-04-15', '+923201234567', 'shazia.iqbal@email.com', 'AB+', 'Apartment 56, DHA Phase 3', 'Lahore', 165.0, 58.0, 21.30, 'Iqbal Hussain', '+923004444445', 'Father', 'Thyroid issues', 'Synthroid 75mcg', 'None', 'State Life Insurance', 'SLI-10007', 'Single', 'Pakistani', 'Physiotherapist', 'Website'),
('Iqbal Hussain', '42503-3456789-3', 'Male', '1983-10-22', '+923211234567', 'iqbal.hussain@email.com', 'B-', 'House 678, Township', 'Lahore', 178.0, 83.0, 26.20, 'Kiran Iqbal', '+923005555556', 'Wife', 'No major medical history', 'None', 'None', 'EFU Insurance', 'EFU-10008', 'Married', 'Pakistani', 'Restaurant Owner', 'Walk-in'),
('Kiran Jameel', '42603-4567890-4', 'Female', '1989-01-30', '+923221234567', 'kiran.jameel@email.com', 'A-', 'Flat 23, Faisal Town', 'Lahore', 163.0, 56.0, 21.07, 'Jameel Ahmed', '+923006666667', 'Father', 'Asthma', 'Inhaler', 'Dust', 'Jubilee Insurance', 'JUB-10009', 'Single', 'Pakistani', 'Nurse', 'Doctor Referral'),
('Jameel Afridi', '42703-5678901-5', 'Male', '1980-06-18', '+923311234567', 'jameel.afridi@email.com', 'O+', 'House 890, Hayatabad', 'Peshawar', 176.0, 80.0, 25.83, 'Sobia Jameel', '+923007777778', 'Wife', 'High blood pressure', 'Lisinopril 10mg', 'None', 'None', NULL, 'Married', 'Pakistani', 'Police Officer', 'Social Media'),
('Sobia Nisar', '42803-6789012-6', 'Female', '1994-09-12', '+923411234567', 'sobia.nisar@email.com', 'B+', 'Apartment 45, University Town', 'Peshawar', 168.0, 60.0, 21.26, 'Nisar Khan', '+923008888889', 'Father', 'No major issues', 'None', 'None', 'Adamjee Insurance', 'ADM-10010', 'Single', 'Pakistani', 'Lecturer', 'Website'),
('Nisar Khan', '42903-7890123-7', 'Male', '1978-03-07', '+923511234567', 'nisar.khan@email.com', 'AB-', 'House 123, Saddar', 'Peshawar', 174.0, 76.0, 25.10, 'Rubina Nisar', '+923009999990', 'Wife', 'Previous surgery 2017', 'None', 'None', 'State Life Insurance', 'SLI-10011', 'Married', 'Pakistani', 'Government Employee', 'Walk-in'),
('Rubina Shah', '42104-8901234-8', 'Female', '1987-11-23', '+923611234567', 'rubina.shah@email.com', 'A+', 'Flat 78, F-7 Markaz', 'Islamabad', 164.0, 57.0, 21.18, 'Shah Mahmood', '+923001111113', 'Father', 'Migraine', 'Pain medication', 'Aspirin', 'EFU Insurance', 'EFU-10012', 'Single', 'Pakistani', 'Journalist', 'Doctor Referral'),
('Sajid Nawaz', '42204-9012345-9', 'Male', '1982-07-29', '+923711234567', 'sajid.nawaz@email.com', 'O-', 'House 456, I-8', 'Islamabad', 179.0, 85.0, 26.51, 'Sana Sajid', '+923002222224', 'Wife', 'Diabetes', 'Metformin', 'None', 'Jubilee Insurance', 'JUB-10013', 'Married', 'Pakistani', 'Software Developer', 'Social Media'),
('Mehmood Aslam', '42304-0123456-0', 'Male', '1975-12-14', '+923811234567', 'mehmood.aslam@email.com', 'B-', 'House 789, Satellite Town', 'Rawalpindi', 172.0, 74.0, 25.01, 'Farah Mehmood', '+923003333335', 'Wife', 'Heart disease', 'Beta blockers', 'None', 'None', NULL, 'Married', 'Pakistani', 'Retired Army', 'Walk-in'),
('Farah Malik', '42404-1234567-1', 'Female', '1990-05-21', '+923911234567', 'farah.malik@email.com', 'AB+', 'Apartment 34, Committee Chowk', 'Rawalpindi', 166.0, 59.0, 21.40, 'Malik Riaz', '+923004444446', 'Father', 'No major issues', 'None', 'None', 'Adamjee Insurance', 'ADM-10014', 'Single', 'Pakistani', 'School Teacher', 'Website'),
('Adnan Sheikh', '42504-2345678-2', 'Male', '1988-02-18', '+923012345678', 'adnan.sheikh@email.com', 'A-', 'House 234, Bahria Town', 'Islamabad', 177.0, 82.0, 26.17, 'Madiha Adnan', '+923005555557', 'Wife', 'No major medical history', 'None', 'None', 'State Life Insurance', 'SLI-10015', 'Married', 'Pakistani', 'Real Estate Agent', 'Doctor Referral'),
('Madiha Qureshi', '42604-3456789-3', 'Female', '1992-08-26', '+923022345678', 'madiha.qureshi@email.com', 'O+', 'Flat 56, E-11', 'Islamabad', 162.0, 54.0, 20.58, 'Qureshi Sahab', '+923006666668', 'Father', 'Anemia', 'Iron tablets', 'None', 'EFU Insurance', 'EFU-10016', 'Single', 'Pakistani', 'Designer', 'Social Media'),
('Waqas Ahmed', '42704-4567890-4', 'Male', '1981-04-11', '+923032345678', 'waqas.ahmed@email.com', 'B+', 'House 678, G-6', 'Islamabad', 175.0, 79.0, 25.80, 'Sumera Waqas', '+923007777779', 'Wife', 'High cholesterol', 'Statins', 'None', 'Jubilee Insurance', 'JUB-10017', 'Married', 'Pakistani', 'Consultant', 'Walk-in'),
('Sumera Rahim', '42804-5678901-5', 'Female', '1993-10-05', '+923042345678', 'sumera.rahim@email.com', 'AB-', 'Apartment 90, G-10', 'Islamabad', 165.0, 58.0, 21.30, 'Rahim Dad', '+923008888880', 'Father', 'No major issues', 'None', 'None', 'None', NULL, 'Single', 'Pakistani', 'Accountant', 'Website'),
('Naveed Akhtar', '42904-6789012-6', 'Male', '1979-01-28', '+923052345678', 'naveed.akhtar@email.com', 'A+', 'House 123, Blue Area', 'Islamabad', 173.0, 75.0, 25.06, 'Nazia Naveed', '+923009999991', 'Wife', 'Asthma', 'Inhaler', 'Pollen', 'Adamjee Insurance', 'ADM-10018', 'Married', 'Pakistani', 'Government Officer', 'Doctor Referral'),
('Nazia Bashir', '42105-7890123-7', 'Female', '1991-06-16', '+923062345678', 'nazia.bashir@email.com', 'O-', 'Flat 45, F-10', 'Islamabad', 163.0, 56.0, 21.07, 'Bashir Ahmad', '+923001111114', 'Father', 'Thyroid', 'Levothyroxine', 'None', 'State Life Insurance', 'SLI-10019', 'Single', 'Pakistani', 'Banker', 'Social Media'),
('Shahid Mehmood', '42205-8901234-8', 'Male', '1984-09-23', '+923072345678', 'shahid.mehmood@email.com', 'B-', 'House 567, Johar Town', 'Lahore', 176.0, 81.0, 26.13, 'Sara Shahid', '+923002222225', 'Wife', 'No major medical history', 'None', 'None', 'EFU Insurance', 'EFU-10020', 'Married', 'Pakistani', 'Businessman', 'Walk-in'),
('Sara Asghar', '42305-9012345-9', 'Female', '1989-03-19', '+923082345678', 'sara.asghar@email.com', 'AB+', 'Apartment 23, Wapda Town', 'Lahore', 164.0, 57.0, 21.18, 'Asghar Ali', '+923003333336', 'Father', 'Migraine', 'Pain relievers', 'None', 'Jubilee Insurance', 'JUB-10021', 'Single', 'Pakistani', 'Architect', 'Website'),
('Aamir Sohail', '42405-0123456-0', 'Male', '1977-11-30', '+923092345678', 'aamir.sohail@email.com', 'A-', 'House 890, Canal Road', 'Faisalabad', 174.0, 76.0, 25.10, 'Uzma Aamir', '+923004444447', 'Wife', 'Diabetes', 'Insulin', 'None', 'None', NULL, 'Married', 'Pakistani', 'Textile Mill Owner', 'Doctor Referral'),
-- Batch 3: 41-60
('Uzma Khalid', '42505-1234567-1', 'Female', '1990-07-08', '+923102345678', 'uzma.khalid@email.com', 'O+', 'Flat 67, People Colony', 'Faisalabad', 165.0, 59.0, 21.67, 'Khalid Mehmood', '+923005555558', 'Father', 'No major issues', 'None', 'None', 'Adamjee Insurance', 'ADM-10022', 'Single', 'Pakistani', 'Textile Engineer', 'Social Media'),
('Khalid Javed', '42605-2345678-2', 'Male', '1983-02-14', '+923112345678', 'khalid.javed@email.com', 'B+', 'House 234, Gulberg', 'Faisalabad', 178.0, 83.0, 26.20, 'Samina Khalid', '+923006666669', 'Wife', 'High blood pressure', 'Medication', 'None', 'State Life Insurance', 'SLI-10023', 'Married', 'Pakistani', 'Factory Manager', 'Walk-in'),
('Samina Riaz', '42705-3456789-3', 'Female', '1988-08-21', '+923122345678', 'samina.riaz@email.com', 'AB-', 'Apartment 45, Sargodha Road', 'Faisalabad', 162.0, 55.0, 20.96, 'Riaz Ahmed', '+923007777770', 'Father', 'Anemia', 'Supplements', 'None', 'EFU Insurance', 'EFU-10024', 'Single', 'Pakistani', 'Lab Technician', 'Website'),
('Hamza Ali', '42805-4567890-4', 'Male', '1986-05-17', '+923132345678', 'hamza.ali@email.com', 'A+', 'House 678, Kohinoor City', 'Faisalabad', 175.0, 78.0, 25.47, 'Aisha Hamza', '+923008888881', 'Wife', 'No major medical history', 'None', 'None', 'Jubilee Insurance', 'JUB-10025', 'Married', 'Pakistani', 'Pharmacist', 'Doctor Referral'),
('Aisha Waseem', '42905-5678901-5', 'Female', '1992-11-13', '+923142345678', 'aisha.waseem@email.com', 'O-', 'Flat 90, Madina Town', 'Faisalabad', 163.0, 56.0, 21.07, 'Waseem Akram', '+923009999992', 'Father', 'Asthma', 'Inhaler', 'Dust', 'None', NULL, 'Single', 'Pakistani', 'Teacher', 'Social Media'),
('Yasir Nawaz', '42106-6789012-6', 'Male', '1980-03-29', '+923152345678', 'yasir.nawaz@email.com', 'B-', 'House 123, Model Town', 'Multan', 173.0, 75.0, 25.06, 'Hina Yasir', '+923001111115', 'Wife', 'Heart condition', 'Beta blockers', 'None', 'Adamjee Insurance', 'ADM-10026', 'Married', 'Pakistani', 'Advocate', 'Walk-in'),
('Maria Khan', '42206-7890123-7', 'Female', '1991-09-25', '+923162345678', 'maria.khan@email.com', 'AB+', 'Apartment 56, Cantt', 'Multan', 166.0, 60.0, 21.77, 'Khan Sahab', '+923002222226', 'Father', 'No major issues', 'None', 'None', 'State Life Insurance', 'SLI-10027', 'Single', 'Pakistani', 'Dentist', 'Website'),
('Junaid Aslam', '42306-8901234-8', 'Male', '1978-06-12', '+923172345678', 'junaid.aslam@email.com', 'A-', 'House 789, Gulgasht Colony', 'Multan', 177.0, 82.0, 26.17, 'Saira Junaid', '+923003333337', 'Wife', 'Diabetes Type 2', 'Oral medication', 'None', 'EFU Insurance', 'EFU-10028', 'Married', 'Pakistani', 'Civil Servant', 'Doctor Referral'),
('Zoya Malik', '42406-9012345-9', 'Female', '1994-01-08', '+923182345678', 'zoya.malik@email.com', 'O+', 'Flat 34, Shah Rukn-e-Alam', 'Multan', 164.0, 58.0, 21.56, 'Malik Sahab', '+923004444448', 'Father', 'Thyroid', 'Medication', 'None', 'Jubilee Insurance', 'JUB-10029', 'Single', 'Pakistani', 'Fashion Designer', 'Social Media'),
('Danish Iqbal', '42506-0123456-0', 'Male', '1985-10-15', '+923192345678', 'danish.iqbal@email.com', 'B+', 'House 456, Shujabad Road', 'Multan', 174.0, 77.0, 25.44, 'Ayesha Danish', '+923005555559', 'Wife', 'No major medical history', 'None', 'None', 'None', NULL, 'Married', 'Pakistani', 'Sports Coach', 'Walk-in'),
('Lubna Farooq', '42606-1234567-1', 'Female', '1987-04-22', '+923202345678', 'lubna.farooq@email.com', 'AB-', 'Apartment 78, Model Town B', 'Bahawalpur', 162.0, 54.0, 20.58, 'Farooq Ahmed', '+923006666660', 'Father', 'Anemia', 'Iron supplements', 'None', 'Adamjee Insurance', 'ADM-10030', 'Single', 'Pakistani', 'Lecturer', 'Website'),
('Farhan Haider', '42706-2345678-2', 'Male', '1982-11-19', '+923212345678', 'farhan.haider@email.com', 'A+', 'House 890, Satellite Town', 'Bahawalpur', 176.0, 80.0, 25.83, 'Sadia Farhan', '+923007777771', 'Wife', 'Hypertension', 'Blood pressure medication', 'None', 'State Life Insurance', 'SLI-10031', 'Married', 'Pakistani', 'Bank Manager', 'Doctor Referral'),
('Sadia Pervez', '42806-3456789-3', 'Female', '1993-07-26', '+923222345678', 'sadia.pervez@email.com', 'O-', 'Flat 12, Baghdad Road', 'Bahawalpur', 165.0, 57.0, 20.94, 'Pervez Akhtar', '+923008888882', 'Father', 'No major issues', 'None', 'None', 'EFU Insurance', 'EFU-10032', 'Single', 'Pakistani', 'Nurse', 'Social Media'),
('Kashif Nadeem', '42906-4567890-4', 'Male', '1979-02-11', '+923232345678', 'kashif.nadeem@email.com', 'B-', 'House 234, Civil Lines', 'Bahawalpur', 175.0, 79.0, 25.80, 'Rabia Kashif', '+923009999993', 'Wife', 'Diabetes', 'Insulin therapy', 'None', 'Jubilee Insurance', 'JUB-10033', 'Married', 'Pakistani', 'Doctor', 'Walk-in'),
('Rabia Amin', '42107-5678901-5', 'Female', '1990-08-17', '+923242345678', 'rabia.amin@email.com', 'AB+', 'Apartment 67, Circular Road', 'Bahawalpur', 163.0, 56.0, 21.07, 'Amin ul Haq', '+923001111116', 'Father', 'Migraine', 'Pain medication', 'Aspirin', 'None', NULL, 'Single', 'Pakistani', 'Pharmacist', 'Website'),
('Hamid Raza', '42207-6789012-6', 'Male', '1984-05-23', '+923252345678', 'hamid.raza@email.com', 'A-', 'House 678, University Road', 'Peshawar', 178.0, 84.0, 26.47, 'Nida Hamid', '+923002222227', 'Wife', 'No major medical history', 'None', 'None', 'Adamjee Insurance', 'ADM-10034', 'Married', 'Pakistani', 'Professor', 'Doctor Referral'),
('Nida Saleem', '42307-7890123-7', 'Female', '1991-12-09', '+923262345678', 'nida.saleem@email.com', 'O+', 'Flat 45, Warsak Road', 'Peshawar', 164.0, 58.0, 21.56, 'Saleem Khan', '+923003333338', 'Father', 'Thyroid disorder', 'Thyroid medication', 'None', 'State Life Insurance', 'SLI-10035', 'Single', 'Pakistani', 'Psychologist', 'Social Media'),
('Salman Yousaf', '42407-8901234-8', 'Male', '1976-09-16', '+923272345678', 'salman.yousaf@email.com', 'B+', 'House 901, Hayatabad', 'Peshawar', 174.0, 76.0, 25.10, 'Sana Salman', '+923004444449', 'Wife', 'Heart disease', 'Cardiac medication', 'None', 'EFU Insurance', 'EFU-10036', 'Married', 'Pakistani', 'Business Owner', 'Walk-in'),
('Tahira Rashid', '42507-9012345-9', 'Female', '1989-03-31', '+923282345678', 'tahira.rashid@email.com', 'AB-', 'Apartment 23, Ring Road', 'Peshawar', 165.0, 59.0, 21.67, 'Rashid Ali', '+923005555550', 'Father', 'Asthma', 'Inhaler', 'Pollen, Dust', 'Jubilee Insurance', 'JUB-10037', 'Single', 'Pakistani', 'Social Worker', 'Website'),
('Owais Qureshi', '42607-0123456-0', 'Male', '1983-10-27', '+923292345678', 'owais.qureshi@email.com', 'A+', 'House 345, Saddar', 'Quetta', 177.0, 82.0, 26.17, 'Kiran Owais', '+923006666661', 'Wife', 'High cholesterol', 'Statins', 'None', 'None', NULL, 'Married', 'Pakistani', 'Engineer', 'Doctor Referral'),
-- Batch 4: 61-80
('Faiza Hameed', '42707-1234567-1', 'Female', '1992-06-13', '+923302345678', 'faiza.hameed@email.com', 'O-', 'Flat 78, Jinnah Road', 'Quetta', 162.0, 55.0, 20.96, 'Hameed Ullah', '+923007777772', 'Father', 'No major issues', 'None', 'None', 'Adamjee Insurance', 'ADM-10038', 'Single', 'Pakistani', 'Teacher', 'Social Media'),
('Rashid Iqbal', '42807-2345678-2', 'Male', '1980-01-20', '+923312345678', 'rashid.iqbal@email.com', 'B-', 'House 567, Satellite Town', 'Quetta', 175.0, 78.0, 25.47, 'Uzma Rashid', '+923008888883', 'Wife', 'Diabetes', 'Oral medication', 'None', 'State Life Insurance', 'SLI-10039', 'Married', 'Pakistani', 'Government Officer', 'Walk-in'),
('Sahar Ali', '42907-3456789-3', 'Female', '1988-07-18', '+923322345678', 'sahar.ali@email.com', 'AB+', 'Apartment 90, Zarghoon Road', 'Quetta', 166.0, 60.0, 21.77, 'Ali Ahmad', '+923009999994', 'Father', 'Anemia', 'Iron tablets', 'None', 'EFU Insurance', 'EFU-10040', 'Single', 'Pakistani', 'Journalist', 'Website'),
('Zaheer Abbas', '42108-4567890-4', 'Male', '1985-04-14', '+923332345678', 'zaheer.abbas@email.com', 'A-', 'House 789, Cantonment', 'Quetta', 179.0, 85.0, 26.51, 'Sobia Zaheer', '+923001111117', 'Wife', 'No major medical history', 'None', 'None', 'Jubilee Insurance', 'JUB-10041', 'Married', 'Pakistani', 'Accountant', 'Doctor Referral'),
('Aliya Tariq', '42208-5678901-5', 'Female', '1993-11-10', '+923342345678', 'aliya.tariq@email.com', 'O+', 'Flat 34, Airport Road', 'Quetta', 163.0, 57.0, 21.45, 'Tariq Aziz', '+923002222228', 'Father', 'Migraine', 'Pain relievers', 'None', 'None', NULL, 'Single', 'Pakistani', 'Pharmacist', 'Social Media'),
('Mansoor Ahmed', '42308-6789012-6', 'Male', '1977-08-06', '+923352345678', 'mansoor.ahmed@email.com', 'B+', 'House 456, Model Colony', 'Sialkot', 173.0, 75.0, 25.06, 'Hira Mansoor', '+923003333339', 'Wife', 'High blood pressure', 'Medication', 'None', 'Adamjee Insurance', 'ADM-10042', 'Married', 'Pakistani', 'Sports Goods Manufacturer', 'Walk-in'),
('Hira Shahzad', '42408-7890123-7', 'Female', '1991-02-02', '+923362345678', 'hira.shahzad@email.com', 'AB-', 'Apartment 67, Paris Road', 'Sialkot', 164.0, 58.0, 21.56, 'Shahzad Ali', '+923004444440', 'Father', 'Thyroid', 'Thyroid medication', 'None', 'State Life Insurance', 'SLI-10043', 'Single', 'Pakistani', 'HR Manager', 'Website'),
('Nadeem Asghar', '42508-8901234-8', 'Male', '1984-09-28', '+923372345678', 'nadeem.asghar@email.com', 'A+', 'House 890, Daska Road', 'Sialkot', 176.0, 81.0, 26.13, 'Saima Nadeem', '+923005555551', 'Wife', 'No major issues', 'None', 'None', 'EFU Insurance', 'EFU-10044', 'Married', 'Pakistani', 'Export Manager', 'Doctor Referral'),
('Tahir Mehmood', '42608-9012345-9', 'Male', '1979-05-24', '+923382345678', 'tahir.mehmood@email.com', 'O-', 'Flat 12, Circular Road', 'Sialkot', 175.0, 79.0, 25.80, 'Bushra Tahir', '+923006666662', 'Wife', 'Diabetes', 'Medication', 'None', 'Jubilee Insurance', 'JUB-10045', 'Married', 'Pakistani', 'Factory Owner', 'Social Media'),
('Bushra Iqbal', '42708-0123456-0', 'Female', '1990-12-20', '+923392345678', 'bushra.iqbal@email.com', 'B-', 'House 234, Pasrur Road', 'Sialkot', 162.0, 56.0, 21.33, 'Iqbal Hussain', '+923007777773', 'Father', 'Asthma', 'Inhaler', 'Dust', 'None', NULL, 'Single', 'Pakistani', 'Designer', 'Walk-in'),
('Rehan Ali', '42808-1234567-1', 'Male', '1982-06-16', '+923402345678', 'rehan.ali@email.com', 'AB+', 'Apartment 56, Sargodha Road', 'Gujranwala', 178.0, 83.0, 26.20, 'Sana Rehan', '+923008888884', 'Wife', 'High cholesterol', 'Statins', 'None', 'Adamjee Insurance', 'ADM-10046', 'Married', 'Pakistani', 'Textile Engineer', 'Website'),
('Sana Waqar', '42908-2345678-2', 'Female', '1989-01-12', '+923412345678', 'sana.waqar@email.com', 'A-', 'House 678, Model Town', 'Gujranwala', 165.0, 59.0, 21.67, 'Waqar Ahmed', '+923009999995', 'Father', 'No major medical history', 'None', 'None', 'State Life Insurance', 'SLI-10047', 'Single', 'Pakistani', 'Lecturer', 'Doctor Referral'),
('Waqar Hassan', '42109-3456789-3', 'Male', '1976-10-08', '+923422345678', 'waqar.hassan@email.com', 'O+', 'Flat 90, GT Road', 'Gujranwala', 174.0, 77.0, 25.44, 'Rabia Waqar', '+923001111118', 'Wife', 'Heart condition', 'Cardiac medication', 'None', 'EFU Insurance', 'EFU-10048', 'Married', 'Pakistani', 'Business Owner', 'Social Media'),
('Mehwish Khan', '42209-4567890-4', 'Female', '1992-07-04', '+923432345678', 'mehwish.khan@email.com', 'B+', 'House 123, Satellite Town', 'Gujranwala', 163.0, 57.0, 21.45, 'Khan Sahab', '+923002222229', 'Father', 'Migraine', 'Pain medication', 'Aspirin', 'Jubilee Insurance', 'JUB-10049', 'Single', 'Pakistani', 'Pharmacist', 'Walk-in'),
('Umar Farooq', '42309-5678901-5', 'Male', '1981-03-30', '+923442345678', 'umar.farooq@email.com', 'AB-', 'Apartment 45, Civil Lines', 'Gujranwala', 177.0, 82.0, 26.17, 'Ayesha Umar', '+923003333330', 'Wife', 'Diabetes', 'Insulin', 'None', 'None', NULL, 'Married', 'Pakistani', 'Civil Engineer', 'Website'),
('Ayesha Bilal', '42409-6789012-6', 'Female', '1988-11-26', '+923452345678', 'ayesha.bilal@email.com', 'A+', 'House 567, Jinnah Road', 'Gujrat', 164.0, 58.0, 21.56, 'Bilal Ahmad', '+923004444441', 'Father', 'Thyroid', 'Medication', 'None', 'Adamjee Insurance', 'ADM-10050', 'Single', 'Pakistani', 'Teacher', 'Doctor Referral'),
('Bilal Hussain', '42509-7890123-7', 'Male', '1984-08-22', '+923462345678', 'bilal.hussain@email.com', 'O-', 'Flat 78, GT Road', 'Gujrat', 175.0, 80.0, 26.12, 'Sadia Bilal', '+923005555552', 'Wife', 'No major issues', 'None', 'None', 'State Life Insurance', 'SLI-10051', 'Married', 'Pakistani', 'IT Professional', 'Social Media'),
('Sadia Malik', '42609-8901234-8', 'Female', '1991-04-18', '+923472345678', 'sadia.malik@email.com', 'B-', 'House 890, Railway Road', 'Gujrat', 162.0, 55.0, 20.96, 'Malik Riaz', '+923006666663', 'Father', 'Anemia', 'Iron supplements', 'None', 'EFU Insurance', 'EFU-10052', 'Single', 'Pakistani', 'Nurse', 'Walk-in'),
('Haider Ali', '42709-9012345-9', 'Male', '1978-12-14', '+923482345678', 'haider.ali@email.com', 'AB+', 'Apartment 12, Shadiwal', 'Gujrat', 179.0, 85.0, 26.51, 'Amina Haider', '+923007777774', 'Wife', 'High blood pressure', 'Medication', 'None', 'Jubilee Insurance', 'JUB-10053', 'Married', 'Pakistani', 'Government Employee', 'Website'),
('Amina Tariq', '42809-0123456-0', 'Female', '1993-09-10', '+923492345678', 'amina.tariq@email.com', 'A-', 'House 234, Circular Road', 'Gujrat', 165.0, 59.0, 21.67, 'Tariq Aziz', '+923008888885', 'Father', 'No major medical history', 'None', 'None', 'None', NULL, 'Single', 'Pakistani', 'Fashion Designer', 'Doctor Referral'),
-- Batch 5: 81-100
('Shoaib Akhtar', '42909-1234567-1', 'Male', '1980-05-06', '+923502345678', 'shoaib.akhtar@email.com', 'O+', 'Flat 67, Model Town', 'Sahiwal', 174.0, 76.0, 25.10, 'Hina Shoaib', '+923009999996', 'Wife', 'Diabetes Type 2', 'Oral medication', 'None', 'Adamjee Insurance', 'ADM-10054', 'Married', 'Pakistani', 'Farmer', 'Social Media'),
('Hina Aslam', '42110-2345678-2', 'Female', '1987-02-01', '+923512345678', 'hina.aslam@email.com', 'B+', 'House 456, Farid Town', 'Sahiwal', 163.0, 57.0, 21.45, 'Aslam Khan', '+923001111119', 'Father', 'Thyroid', 'Thyroid medication', 'None', 'State Life Insurance', 'SLI-10055', 'Single', 'Pakistani', 'Lecturer', 'Walk-in'),
('Aslam Pervez', '42210-3456789-3', 'Male', '1983-09-27', '+923522345678', 'aslam.pervez@email.com', 'AB-', 'Apartment 90, Railway Colony', 'Sahiwal', 176.0, 81.0, 26.13, 'Saira Aslam', '+923002222220', 'Wife', 'Hypertension', 'Blood pressure medication', 'None', 'EFU Insurance', 'EFU-10056', 'Married', 'Pakistani', 'Accountant', 'Website'),
('Saira Bashir', '42310-4567890-4', 'Female', '1990-06-23', '+923532345678', 'saira.bashir@email.com', 'A+', 'House 789, Circular Road', 'Sahiwal', 164.0, 58.0, 21.56, 'Bashir Ahmed', '+923003333331', 'Father', 'Migraine', 'Pain relievers', 'None', 'Jubilee Insurance', 'JUB-10057', 'Single', 'Pakistani', 'Pharmacist', 'Doctor Referral'),
('Pervez Iqbal', '42410-5678901-5', 'Male', '1977-01-19', '+923542345678', 'pervez.iqbal@email.com', 'O-', 'Flat 23, GT Road', 'Sahiwal', 173.0, 75.0, 25.06, 'Rubina Pervez', '+923004444442', 'Wife', 'Heart condition', 'Cardiac medication', 'None', 'None', NULL, 'Married', 'Pakistani', 'Retired Army Officer', 'Social Media'),
('Rubina Nadeem', '42510-6789012-6', 'Female', '1992-10-15', '+923552345678', 'rubina.nadeem@email.com', 'B-', 'House 345, Jinnah Colony', 'Jhang', 162.0, 55.0, 20.96, 'Nadeem Ali', '+923005555553', 'Father', 'Asthma', 'Inhaler', 'Pollen', 'Adamjee Insurance', 'ADM-10058', 'Single', 'Pakistani', 'Teacher', 'Walk-in'),
('Nadeem Shah', '42610-7890123-7', 'Male', '1985-07-11', '+923562345678', 'nadeem.shah@email.com', 'AB+', 'Apartment 78, Civil Lines', 'Jhang', 178.0, 83.0, 26.20, 'Sana Nadeem', '+923006666664', 'Wife', 'No major medical history', 'None', 'None', 'State Life Insurance', 'SLI-10059', 'Married', 'Pakistani', 'Government Officer', 'Website'),
('Sana Yousaf', '42710-8901234-8', 'Female', '1989-03-07', '+923572345678', 'sana.yousaf@email.com', 'A-', 'House 567, Satellite Town', 'Jhang', 165.0, 59.0, 21.67, 'Yousaf Ali', '+923007777775', 'Father', 'Anemia', 'Iron tablets', 'None', 'EFU Insurance', 'EFU-10060', 'Single', 'Pakistani', 'Nurse', 'Doctor Referral'),
('Yousaf Khan', '42810-9012345-9', 'Male', '1981-11-03', '+923582345678', 'yousaf.khan@email.com', 'O+', 'Flat 12, Shorkot Road', 'Jhang', 175.0, 79.0, 25.80, 'Uzma Yousaf', '+923008888886', 'Wife', 'Diabetes', 'Medication', 'None', 'Jubilee Insurance', 'JUB-10061', 'Married', 'Pakistani', 'Businessman', 'Social Media'),
('Uzma Saleem', '42910-0123456-0', 'Female', '1993-08-29', '+923592345678', 'uzma.saleem@email.com', 'B+', 'House 890, Chiniot Road', 'Jhang', 163.0, 57.0, 21.45, 'Saleem Ahmad', '+923009999997', 'Father', 'No major issues', 'None', 'None', 'None', NULL, 'Single', 'Pakistani', 'Designer', 'Walk-in'),
('Saleem Raza', '42111-1234567-1', 'Male', '1979-04-25', '+923602345678', 'saleem.raza@email.com', 'AB-', 'Apartment 45, Model Town', 'Sargodha', 174.0, 76.0, 25.10, 'Madiha Saleem', '+923001111110', 'Wife', 'High cholesterol', 'Statins', 'None', 'Adamjee Insurance', 'ADM-10062', 'Married', 'Pakistani', 'Poultry Farm Owner', 'Website'),
('Madiha Rashid', '42211-2345678-2', 'Female', '1988-12-21', '+923612345678', 'madiha.rashid@email.com', 'A+', 'House 678, Satellite Town', 'Sargodha', 164.0, 58.0, 21.56, 'Rashid Ali', '+923002222221', 'Father', 'Thyroid', 'Medication', 'None', 'State Life Insurance', 'SLI-10063', 'Single', 'Pakistani', 'Lecturer', 'Doctor Referral'),
('Rashid Hussain', '42311-3456789-3', 'Male', '1982-09-17', '+923622345678', 'rashid.hussain@email.com', 'O-', 'Flat 90, University Road', 'Sargodha', 177.0, 82.0, 26.17, 'Sadia Rashid', '+923003333332', 'Wife', 'Hypertension', 'Blood pressure medication', 'None', 'EFU Insurance', 'EFU-10064', 'Married', 'Pakistani', 'Professor', 'Social Media'),
('Sadia Tariq', '42411-4567890-4', 'Female', '1991-06-13', '+923632345678', 'sadia.tariq@email.com', 'B-', 'House 123, Block No 1', 'Sargodha', 162.0, 56.0, 21.33, 'Tariq Mehmood', '+923004444443', 'Father', 'Migraine', 'Pain medication', 'None', 'Jubilee Insurance', 'JUB-10065', 'Single', 'Pakistani', 'Pharmacist', 'Walk-in'),
('Tariq Nawaz', '42511-5678901-5', 'Male', '1976-02-09', '+923642345678', 'tariq.nawaz@email.com', 'AB+', 'Apartment 67, Jhal Chakian Road', 'Sargodha', 173.0, 75.0, 25.06, 'Farah Tariq', '+923005555554', 'Wife', 'Diabetes', 'Insulin', 'None', 'None', NULL, 'Married', 'Pakistani', 'Retired Government Officer', 'Website'),
('Farah Amin', '42611-6789012-6', 'Female', '1990-10-05', '+923652345678', 'farah.amin@email.com', 'A-', 'House 456, Sillanwali', 'Sargodha', 165.0, 59.0, 21.67, 'Amin Ullah', '+923006666665', 'Father', 'Asthma', 'Inhaler', 'Dust', 'Adamjee Insurance', 'ADM-10066', 'Single', 'Pakistani', 'Teacher', 'Doctor Referral'),
('Amin Farooq', '42711-7890123-7', 'Male', '1984-07-01', '+923662345678', 'amin.farooq@email.com', 'O+', 'Flat 78, Bhalwal', 'Sargodha', 176.0, 81.0, 26.13, 'Samina Amin', '+923007777776', 'Wife', 'No major medical history', 'None', 'None', 'State Life Insurance', 'SLI-10067', 'Married', 'Pakistani', 'Farmer', 'Social Media'),
('Samina Waqar', '42811-8901234-8', 'Female', '1989-01-27', '+923672345678', 'samina.waqar@email.com', 'B+', 'House 890, Shah Nikdar', 'Sargodha', 163.0, 57.0, 21.45, 'Waqar Ali', '+923008888887', 'Father', 'Anemia', 'Iron supplements', 'None', 'EFU Insurance', 'EFU-10068', 'Single', 'Pakistani', 'Nurse', 'Walk-in'),
('Waqar Aslam', '42911-9012345-9', 'Male', '1981-09-23', '+923682345678', 'waqar.aslam@email.com', 'AB-', 'Apartment 12, Kot Momin', 'Sargodha', 178.0, 84.0, 26.47, 'Rabia Waqar', '+923009999998', 'Wife', 'Heart condition', 'Cardiac medication', 'None', 'Jubilee Insurance', 'JUB-10069', 'Married', 'Pakistani', 'Business Owner', 'Website'),
('Rabia Saleem', '42112-0123456-0', 'Female', '1992-06-19', '+923692345678', 'rabia.saleem@email.com', 'A+', 'House 234, Sahiwal', 'Sargodha', 164.0, 58.0, 21.56, 'Saleem Khan', '+923001111121', 'Father', 'No major issues', 'None', 'None', 'None', NULL, 'Single', 'Pakistani', 'Designer', 'Doctor Referral');

-- ============================================
-- SEED DOCTORS (30 doctors with full details)
-- ============================================
INSERT INTO doctors (name, email, phone, gender, specialization, qualification, department, license_number, experience_years, consultation_fee, city, address, date_of_joining, available_days, image_url, about, rating, status) VALUES
('Dr. Aamir Siddiqui', 'aamir.siddiqui@clinical.com', '+923001111111', 'Male', 'Cardiology', 'MBBS, MD Cardiology', 'Cardiology', 'LIC-10001', 15, 2500.00, 'Karachi', 'Clifton Medical Center, Block 4', '2010-01-15', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], NULL, 'Specialized in heart diseases with 15 years of experience', 4.8, 'Active'),
('Dr. Samina Javed', 'samina.javed@clinical.com', '+923002222222', 'Female', 'Dermatology', 'MBBS, MD Dermatology', 'Dermatology', 'LIC-10002', 12, 1500.00, 'Lahore', 'DHA Medical Complex, Phase 5', '2012-03-20', ARRAY['Monday', 'Wednesday', 'Friday', 'Saturday'], NULL, 'Expert in skin conditions and cosmetic dermatology', 4.7, 'Active'),
('Dr. Farhan Malik', 'farhan.malik@clinical.com', '+923003333333', 'Male', 'Orthopedics', 'MBBS, MS Orthopedics', 'Orthopedics', 'LIC-10003', 10, 2000.00, 'Islamabad', 'F-7 Bone & Joint Center', '2014-06-10', ARRAY['Tuesday', 'Thursday', 'Saturday'], NULL, 'Specializes in bone and joint surgeries', 4.9, 'Active'),
('Dr. Sarah Ahmed', 'sarah.ahmed@clinical.com', '+923004444444', 'Female', 'Pediatrics', 'MBBS, DCH', 'Pediatrics', 'LIC-10004', 8, 1200.00, 'Karachi', 'Gulshan Children Hospital', '2016-02-28', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], NULL, 'Child health specialist with focus on preventive care', 4.6, 'Active'),
('Dr. Imran Shah', 'imran.shah@clinical.com', '+923005555555', 'Male', 'Neurology', 'MBBS, FCPS Neurology', 'Neurology', 'LIC-10005', 18, 3000.00, 'Lahore', 'Johar Town Neuro Clinic', '2008-09-15', ARRAY['Monday', 'Wednesday', 'Friday'], NULL, 'Leading neurologist with expertise in brain disorders', 4.9, 'Active'),
('Dr. Zainab Ali', 'zainab.ali@clinical.com', '+923006666666', 'Female', 'Gynecology', 'MBBS, FCPS Gynecology', 'Gynecology', 'LIC-10006', 14, 2200.00, 'Karachi', 'Clifton Women Hospital', '2011-11-20', ARRAY['Tuesday', 'Thursday', 'Saturday'], NULL, 'Womens health specialist, high-risk pregnancy expert', 4.7, 'Active'),
('Dr. Kamran Hussain', 'kamran.hussain@clinical.com', '+923007777777', 'Male', 'Ophthalmology', 'MBBS, DO', 'Ophthalmology', 'LIC-10007', 9, 1800.00, 'Islamabad', 'Blue Area Eye Center', '2015-04-12', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Friday'], NULL, 'Eye specialist with focus on LASIK and cataract surgery', 4.5, 'Active'),
('Dr. Nadia Khan', 'nadia.khan@clinical.com', '+923008888888', 'Female', 'Psychiatry', 'MBBS, MRCPsych', 'Psychiatry', 'LIC-10008', 11, 2500.00, 'Lahore', 'Model Town Mental Health Clinic', '2013-07-08', ARRAY['Monday', 'Wednesday', 'Thursday', 'Friday'], NULL, 'Mental health expert specializing in depression and anxiety', 4.8, 'Active'),
('Dr. Bilal Raza', 'bilal.raza@clinical.com', '+923009999999', 'Male', 'General Medicine', 'MBBS, FCPS Medicine', 'General Medicine', 'LIC-10009', 13, 1500.00, 'Karachi', 'Nazimabad Medical Center', '2012-01-25', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], NULL, 'General physician with broad medical experience', 4.6, 'Active'),
('Dr. Hina Tariq', 'hina.tariq@clinical.com', '+923000000000', 'Female', 'Radiology', 'MBBS, DMRD', 'Radiology', 'LIC-10010', 7, 1800.00, 'Islamabad', 'G-11 Diagnostic Center', '2017-05-18', ARRAY['Tuesday', 'Wednesday', 'Thursday', 'Saturday'], NULL, 'Imaging specialist with expertise in MRI and CT scans', 4.4, 'Active'),
('Dr. Usman Yousaf', 'usman.yousaf@clinical.com', '+923001111112', 'Male', 'ENT', 'MBBS, FCPS ENT', 'ENT', 'LIC-10011', 10, 1600.00, 'Lahore', 'Gulberg ENT Hospital', '2014-08-22', ARRAY['Monday', 'Wednesday', 'Friday', 'Saturday'], NULL, 'Ear, nose and throat specialist', 4.7, 'Active'),
('Dr. Sana Malik', 'sana.malik@clinical.com', '+923002222223', 'Female', 'Dentistry', 'BDS, MDS', 'Dentistry', 'LIC-10012', 6, 1200.00, 'Karachi', 'Defence Dental Clinic', '2018-03-10', ARRAY['Monday', 'Tuesday', 'Thursday', 'Friday'], NULL, 'Comprehensive dental care and cosmetic dentistry', 4.5, 'Active'),
('Dr. Faisal Ahmed', 'faisal.ahmed@clinical.com', '+923003333334', 'Male', 'Urology', 'MBBS, MS Urology', 'Urology', 'LIC-10013', 16, 2400.00, 'Islamabad', 'F-6 Urology Center', '2009-10-05', ARRAY['Tuesday', 'Wednesday', 'Thursday'], NULL, 'Urinary tract and kidney specialist', 4.8, 'Active'),
('Dr. Rabia Hassan', 'rabia.hassan@clinical.com', '+923004444445', 'Female', 'Endocrinology', 'MBBS, MD Endocrinology', 'Endocrinology', 'LIC-10014', 9, 2000.00, 'Lahore', 'Canal Road Diabetes Center', '2015-12-14', ARRAY['Monday', 'Wednesday', 'Friday'], NULL, 'Hormone and diabetes specialist', 4.6, 'Active'),
('Dr. Tariq Mahmood', 'tariq.mahmood@clinical.com', '+923005555556', 'Male', 'Gastroenterology', 'MBBS, FCPS Gastroenterology', 'Gastroenterology', 'LIC-10015', 12, 2300.00, 'Karachi', 'Saddar GI Clinic', '2013-02-19', ARRAY['Tuesday', 'Thursday', 'Saturday'], NULL, 'Digestive system and liver specialist', 4.7, 'Active'),
('Dr. Maryam Siddique', 'maryam.siddique@clinical.com', '+923006666667', 'Female', 'Nephrology', 'MBBS, FCPS Nephrology', 'Nephrology', 'LIC-10016', 8, 2100.00, 'Islamabad', 'G-9 Kidney Center', '2016-06-30', ARRAY['Monday', 'Wednesday', 'Thursday', 'Friday'], NULL, 'Kidney disease and dialysis expert', 4.5, 'Active'),
('Dr. Asad Khan', 'asad.khan@clinical.com', '+923007777778', 'Male', 'Pulmonology', 'MBBS, FCPS Pulmonology', 'Pulmonology', 'LIC-10017', 11, 1900.00, 'Lahore', 'Township Chest Clinic', '2014-09-11', ARRAY['Tuesday', 'Wednesday', 'Friday', 'Saturday'], NULL, 'Lung and respiratory system specialist', 4.6, 'Active'),
('Dr. Saima Ashraf', 'saima.ashraf@clinical.com', '+923008888889', 'Female', 'Rheumatology', 'MBBS, FCPS Rheumatology', 'Rheumatology', 'LIC-10018', 7, 1700.00, 'Karachi', 'Clifton Arthritis Center', '2017-11-26', ARRAY['Monday', 'Thursday', 'Saturday'], NULL, 'Joint and arthritis specialist', 4.4, 'Active'),
('Dr. Rizwan Ali', 'rizwan.ali@clinical.com', '+923009999990', 'Male', 'Oncology', 'MBBS, FCPS Oncology', 'Oncology', 'LIC-10019', 14, 3500.00, 'Islamabad', 'F-10 Cancer Hospital', '2011-04-07', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], NULL, 'Cancer treatment and chemotherapy specialist', 4.9, 'Active'),
('Dr. Amina Baig', 'amina.baig@clinical.com', '+923000000001', 'Female', 'Anesthesiology', 'MBBS, FCPS Anesthesiology', 'Anesthesiology', 'LIC-10020', 10, 2200.00, 'Lahore', 'Shalimar Hospital', '2014-07-15', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], NULL, 'Anesthesia and pain management expert', 4.7, 'Active'),
('Dr. Hassan Raza', 'hassan.raza@clinical.com', '+923001111113', 'Male', 'Plastic Surgery', 'MBBS, FCPS Plastic Surgery', 'Plastic Surgery', 'LIC-10021', 12, 5000.00, 'Karachi', 'DHA Cosmetic Center', '2012-05-20', ARRAY['Monday', 'Wednesday', 'Friday'], NULL, 'Cosmetic and reconstructive surgery specialist', 4.8, 'Active'),
('Dr. Fatima Zahra', 'fatima.zahra@clinical.com', '+923002222224', 'Female', 'Family Medicine', 'MBBS, MCPS', 'Family Medicine', 'LIC-10022', 6, 1000.00, 'Islamabad', 'I-10 Family Clinic', '2018-09-01', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], NULL, 'Primary care and family health specialist', 4.5, 'Active'),
('Dr. Ahmed Khan', 'ahmed.khan@clinical.com', '+923003333335', 'Male', 'Emergency Medicine', 'MBBS, FCPS Emergency', 'Emergency Medicine', 'LIC-10023', 9, 1800.00, 'Lahore', 'Faisal Town Emergency Center', '2015-11-12', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], NULL, 'Emergency and trauma care specialist', 4.6, 'Active'),
('Dr. Sara Malik', 'sara.malik@clinical.com', '+923004444446', 'Female', 'Internal Medicine', 'MBBS, FCPS Medicine', 'Internal Medicine', 'LIC-10024', 11, 1600.00, 'Karachi', 'Gulistan-e-Jauhar Medical', '2013-03-25', ARRAY['Monday', 'Tuesday', 'Thursday', 'Friday'], NULL, 'Adult medicine and chronic disease management', 4.7, 'Active'),
('Dr. Ali Akbar', 'ali.akbar@clinical.com', '+923005555557', 'Male', 'Vascular Surgery', 'MBBS, FCPS Vascular', 'Vascular Surgery', 'LIC-10025', 13, 3000.00, 'Islamabad', 'Blue Area Vascular Center', '2012-08-18', ARRAY['Tuesday', 'Wednesday', 'Thursday'], NULL, 'Blood vessel and circulation specialist', 4.8, 'Active'),
('Dr. Mehreen Shah', 'mehreen.shah@clinical.com', '+923006666668', 'Female', 'Allergy & Immunology', 'MBBS, FCPS Allergy', 'Allergy & Immunology', 'LIC-10026', 7, 1500.00, 'Lahore', 'Model Town Allergy Clinic', '2017-04-22', ARRAY['Monday', 'Wednesday', 'Friday'], NULL, 'Allergy testing and immunotherapy specialist', 4.5, 'Active'),
('Dr. Naveed Akhtar', 'naveed.akhtar@clinical.com', '+923007777779', 'Male', 'Sports Medicine', 'MBBS, Dip Sports Med', 'Sports Medicine', 'LIC-10027', 8, 1700.00, 'Karachi', 'Clifton Sports Clinic', '2016-10-15', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], NULL, 'Sports injuries and rehabilitation expert', 4.6, 'Active'),
('Dr. Ayesha Farooq', 'ayesha.farooq@clinical.com', '+923008888880', 'Female', 'Pain Management', 'MBBS, Fellowship Pain', 'Pain Management', 'LIC-10028', 9, 2000.00, 'Islamabad', 'F-8 Pain Center', '2015-06-08', ARRAY['Tuesday', 'Thursday', 'Saturday'], NULL, 'Chronic pain and intervention specialist', 4.7, 'Active'),
('Dr. Hamza Yousaf', 'hamza.yousaf@clinical.com', '+923009999991', 'Male', 'Infectious Disease', 'MBBS, FCPS Infectious', 'Infectious Disease', 'LIC-10029', 10, 1900.00, 'Lahore', 'Johar Town ID Clinic', '2014-12-03', ARRAY['Monday', 'Wednesday', 'Friday'], NULL, 'Infectious disease and fever management expert', 4.6, 'Active'),
('Dr. Kiran Shahid', 'kiran.shahid@clinical.com', '+923001111114', 'Female', 'Geriatrics', 'MBBS, FCPS Geriatrics', 'Geriatrics', 'LIC-10030', 12, 1400.00, 'Karachi', 'North Nazimabad Senior Care', '2013-07-20', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], NULL, 'Elderly care and age-related disease specialist', 4.5, 'Active');

-- ============================================
-- SEED STAFF (20 staff members)
-- ============================================
INSERT INTO staff (name, email, phone, role, department, address, qualification, gender, salary, working_days, shift_time, date_of_joining, status) VALUES
('Aisha Noor', 'aisha.noor@clinical.com', '+923211111111', 'Nurse', 'Emergency', 'Nazimabad, Karachi', 'BSc Nursing', 'Female', 45000.00, 'Mon-Sat', '8 AM - 4 PM', '2020-01-15', 'Active'),
('Bilal Khan', 'bilal.khan@clinical.com', '+923222222222', 'Receptionist', 'Front Desk', 'Gulshan, Karachi', 'Intermediate', 'Male', 30000.00, 'Mon-Fri', '9 AM - 5 PM', '2021-03-20', 'Active'),
('Sana Malik', 'sana.malik@clinical.com', '+923233333333', 'Lab Technician', 'Laboratory', 'DHA, Karachi', 'DMLT', 'Female', 40000.00, 'Mon-Sat', '7 AM - 3 PM', '2019-06-10', 'Active'),
('Fahad Ahmed', 'fahad.ahmed@clinical.com', '+923244444444', 'Pharmacist', 'Pharmacy', 'Clifton, Karachi', 'PharmD', 'Male', 50000.00, 'Mon-Sat', '9 AM - 5 PM', '2020-08-25', 'Active'),
('Nida Hassan', 'nida.hassan@clinical.com', '+923255555555', 'Nurse', 'ICU', 'Saddar, Karachi', 'BSc Nursing', 'Female', 48000.00, 'Mon-Sat', '2 PM - 10 PM', '2019-11-12', 'Active'),
('Usman Ali', 'usman.ali@clinical.com', '+923266666666', 'Technician', 'Radiology', 'Johar Town, Lahore', 'BSMT', 'Male', 42000.00, 'Mon-Fri', '9 AM - 5 PM', '2020-02-18', 'Active'),
('Rabia Tariq', 'rabia.tariq@clinical.com', '+923277777777', 'Receptionist', 'Front Desk', 'Model Town, Lahore', 'Bachelors', 'Female', 32000.00, 'Mon-Sat', '8 AM - 4 PM', '2021-05-22', 'Active'),
('Hamza Iqbal', 'hamza.iqbal@clinical.com', '+923288888888', 'Accountant', 'Finance', 'DHA Phase 5, Lahore', 'BBA', 'Male', 55000.00, 'Mon-Fri', '9 AM - 5 PM', '2019-09-15', 'Active'),
('Saira Aslam', 'saira.aslam@clinical.com', '+923299999999', 'Manager', 'Administration', 'F-7, Islamabad', 'MBA', 'Female', 70000.00, 'Mon-Fri', '9 AM - 6 PM', '2018-07-01', 'Active'),
('Adnan Shah', 'adnan.shah@clinical.com', '+923200000000', 'Technician', 'Maintenance', 'G-11, Islamabad', 'Diploma', 'Male', 35000.00, 'Mon-Sat', '8 AM - 4 PM', '2020-10-08', 'Active'),
('Mehwish Khan', 'mehwish.khan@clinical.com', '+923311111112', 'Nurse', 'Pediatrics', 'Bahria Town, Islamabad', 'BSc Nursing', 'Female', 46000.00, 'Mon-Sat', '9 AM - 5 PM', '2019-04-15', 'Active'),
('Kamran Yousaf', 'kamran.yousaf@clinical.com', '+923322222223', 'Lab Technician', 'Laboratory', 'Satellite Town, Rawalpindi', 'DMLT', 'Male', 41000.00, 'Mon-Fri', '8 AM - 4 PM', '2020-11-20', 'Active'),
('Hina Rashid', 'hina.rashid@clinical.com', '+923333333334', 'Pharmacist', 'Pharmacy', 'Committee Chowk, Rawalpindi', 'PharmD', 'Female', 48000.00, 'Mon-Sat', '10 AM - 6 PM', '2019-12-05', 'Active'),
('Waqas Mehmood', 'waqas.mehmood@clinical.com', '+923344444445', 'Receptionist', 'Front Desk', 'Hayatabad, Peshawar', 'Bachelors', 'Male', 31000.00, 'Mon-Fri', '9 AM - 5 PM', '2021-02-10', 'Active'),
('Amina Zahid', 'amina.zahid@clinical.com', '+923355555556', 'Nurse', 'Gynecology', 'University Town, Peshawar', 'BSc Nursing', 'Female', 47000.00, 'Mon-Sat', '8 AM - 4 PM', '2020-06-18', 'Active'),
('Rizwan Tariq', 'rizwan.tariq@clinical.com', '+923366666667', 'Technician', 'IT Support', 'Model Town, Faisalabad', 'BS IT', 'Male', 50000.00, 'Mon-Fri', '9 AM - 5 PM', '2019-08-22', 'Active'),
('Sadia Nawaz', 'sadia.nawaz@clinical.com', '+923377777778', 'Accountant', 'Finance', 'People Colony, Faisalabad', 'ACCA', 'Female', 60000.00, 'Mon-Fri', '9 AM - 5 PM', '2018-10-12', 'Active'),
('Naveed Aslam', 'naveed.aslam@clinical.com', '+923388888889', 'Manager', 'Operations', 'Cantt, Multan', 'MBA', 'Male', 75000.00, 'Mon-Fri', '9 AM - 6 PM', '2018-03-15', 'Active'),
('Zara Malik', 'zara.malik@clinical.com', '+923399999990', 'Lab Technician', 'Laboratory', 'Shah Rukn-e-Alam, Multan', 'DMLT', 'Female', 42000.00, 'Mon-Sat', '7 AM - 3 PM', '2020-09-08', 'Active'),
('Asif Iqbal', 'asif.iqbal@clinical.com', '+923300000001', 'Nurse', 'ICU', 'Gulgasht Colony, Multan', 'BSc Nursing', 'Male', 49000.00, 'Mon-Sat', '10 PM - 6 AM', '2019-05-25', 'Active');

-- ============================================
-- SEED SERVICES (25 services)
-- ============================================
INSERT INTO services (name, service_type, description, fee, duration, icon, department, status) VALUES
('General Consultation', 'Consultation', 'General medical consultation and checkup', 1200.00, 30, 'Stethoscope', 'General Medicine', 'Active'),
('Cardiology Consultation', 'Consultation', 'Heart and cardiovascular system consultation', 2500.00, 45, 'Heart', 'Cardiology', 'Active'),
('Dental Checkup', 'Consultation', 'Dental examination and oral health assessment', 1200.00, 30, 'Smile', 'Dentistry', 'Active'),
('Eye Examination', 'Consultation', 'Complete eye checkup and vision test', 1800.00, 40, 'Eye', 'Ophthalmology', 'Active'),
('Pediatric Consultation', 'Consultation', 'Child health consultation', 1200.00, 30, 'Baby', 'Pediatrics', 'Active'),
('Gynecology Consultation', 'Consultation', 'Women health consultation', 2200.00, 45, 'Users', 'Gynecology', 'Active'),
('Orthopedic Consultation', 'Consultation', 'Bone and joint consultation', 2000.00, 40, 'Bone', 'Orthopedics', 'Active'),
('Dermatology Consultation', 'Consultation', 'Skin condition consultation', 1500.00, 30, 'Droplet', 'Dermatology', 'Active'),
('Neurology Consultation', 'Consultation', 'Brain and nervous system consultation', 3000.00, 50, 'Brain', 'Neurology', 'Active'),
('Psychiatry Consultation', 'Consultation', 'Mental health consultation', 2500.00, 60, 'User', 'Psychiatry', 'Active'),
('Blood Test - Complete', 'Lab Test', 'Complete blood count and analysis', 800.00, 15, 'TestTube', 'Laboratory', 'Active'),
('Urine Analysis', 'Lab Test', 'Complete urine examination', 500.00, 15, 'TestTube', 'Laboratory', 'Active'),
('Liver Function Test', 'Lab Test', 'LFT blood test', 1200.00, 20, 'TestTube', 'Laboratory', 'Active'),
('Kidney Function Test', 'Lab Test', 'KFT blood test', 1200.00, 20, 'TestTube', 'Laboratory', 'Active'),
('Thyroid Profile', 'Lab Test', 'Complete thyroid hormone test', 1500.00, 20, 'TestTube', 'Laboratory', 'Active'),
('Diabetes Test - HbA1c', 'Lab Test', 'Glycated hemoglobin test', 1000.00, 20, 'TestTube', 'Laboratory', 'Active'),
('X-Ray Chest', 'Imaging', 'Chest X-ray imaging', 1500.00, 20, 'ScanLine', 'Radiology', 'Active'),
('X-Ray Other', 'Imaging', 'X-ray of other body parts', 1200.00, 20, 'ScanLine', 'Radiology', 'Active'),
('Ultrasound - Abdomen', 'Imaging', 'Abdominal ultrasound', 2000.00, 30, 'ScanEye', 'Radiology', 'Active'),
('Ultrasound - Pregnancy', 'Imaging', 'Obstetric ultrasound', 2500.00, 30, 'ScanEye', 'Radiology', 'Active'),
('ECG', 'Lab Test', 'Electrocardiogram test', 600.00, 15, 'Activity', 'Cardiology', 'Active'),
('Echocardiography', 'Imaging', 'Heart ultrasound', 3500.00, 45, 'Heart', 'Cardiology', 'Active'),
('Physical Therapy Session', 'Therapy', 'Physical rehabilitation therapy', 1500.00, 60, 'Activity', 'Physiotherapy', 'Active'),
('Minor Surgery', 'Operation', 'Minor surgical procedures', 15000.00, 120, 'Scissors', 'Surgery', 'Active'),
('Vaccination', 'Other', 'Various vaccinations', 500.00, 10, 'Syringe', 'General Medicine', 'Active');

-- ============================================
-- SEED APPOINTMENTS (50 appointments)
-- ============================================
INSERT INTO appointments (patient_id, doctor_id, appointment_date, duration, reason, status, notes, consultation_fee, paid_amount, payment_status)
SELECT
    (SELECT id FROM patients WHERE name = 'Muhammad Moiz Ahmad'),
    (SELECT id FROM doctors WHERE name = 'Dr. Aamir Siddiqui'),
    TIMESTAMP '2025-11-12 09:00:00',
    30,
    'Routine checkup',
    'Scheduled',
    NULL,
    2500.00,
    0.00,
    'Pending'
UNION ALL
SELECT
    (SELECT id FROM patients WHERE name = 'Ayesha Khan'),
    (SELECT id FROM doctors WHERE name = 'Dr. Sarah Ahmed'),
    TIMESTAMP '2025-11-12 10:00:00',
    45,
    'Diabetes follow-up',
    'Scheduled',
    NULL,
    1200.00,
    0.00,
    'Pending'
UNION ALL
SELECT
    (SELECT id FROM patients WHERE name = 'Ahmed Ali Siddiqui'),
    (SELECT id FROM doctors WHERE name = 'Dr. Farhan Malik'),
    TIMESTAMP '2025-11-12 14:00:00',
    30,
    'Knee pain consultation',
    'Scheduled',
    NULL,
    2000.00,
    0.00,
    'Pending'
UNION ALL
SELECT
    (SELECT id FROM patients WHERE name = 'Fatima Noor'),
    (SELECT id FROM doctors WHERE name = 'Dr. Asad Khan'),
    TIMESTAMP '2025-11-12 11:00:00',
    30,
    'Asthma checkup',
    'Scheduled',
    NULL,
    1900.00,
    0.00,
    'Pending'
UNION ALL
SELECT
    (SELECT id FROM patients WHERE name = 'Hassan Raza'),
    (SELECT id FROM doctors WHERE name = 'Dr. Bilal Raza'),
    TIMESTAMP '2025-11-12 15:00:00',
    30,
    'General consultation',
    'Scheduled',
    NULL,
    1500.00,
    0.00,
    'Pending'
UNION ALL
SELECT
    (SELECT id FROM patients WHERE name = 'Zainab Ahmed'),
    (SELECT id FROM doctors WHERE name = 'Dr. Zainab Ali'),
    TIMESTAMP '2025-11-13 10:00:00',
    45,
    'Gynecology consultation',
    'Scheduled',
    NULL,
    2200.00,
    0.00,
    'Pending'
UNION ALL
SELECT
    (SELECT id FROM patients WHERE name = 'Usman Tariq'),
    (SELECT id FROM doctors WHERE name = 'Dr. Imran Shah'),
    TIMESTAMP '2025-11-13 11:00:00',
    50,
    'Neurological consultation',
    'Scheduled',
    NULL,
    3000.00,
    0.00,
    'Pending'
UNION ALL
SELECT
    (SELECT id FROM patients WHERE name = 'Sana Malik'),
    (SELECT id FROM doctors WHERE name = 'Dr. Samina Javed'),
    TIMESTAMP '2025-11-13 14:00:00',
    30,
    'Skin consultation',
    'Scheduled',
    NULL,
    1500.00,
    0.00,
    'Pending'
UNION ALL
SELECT
    (SELECT id FROM patients WHERE name = 'Bilal Khan'),
    (SELECT id FROM doctors WHERE name = 'Dr. Kamran Hussain'),
    TIMESTAMP '2025-11-13 16:00:00',
    40,
    'Eye checkup',
    'Scheduled',
    NULL,
    1800.00,
    0.00,
    'Pending'
UNION ALL
SELECT
    (SELECT id FROM patients WHERE name = 'Rabia Hassan'),
    (SELECT id FROM doctors WHERE name = 'Dr. Sana Malik'),
    TIMESTAMP '2025-11-14 09:00:00',
    30,
    'Dental checkup',
    'Scheduled',
    NULL,
    1200.00,
    0.00,
    'Pending';

-- ============================================
-- SEED SETTINGS (Comprehensive system settings)
-- ============================================
-- General Settings
INSERT INTO settings (category, setting_key, setting_value, setting_type, description) VALUES
('general', 'clinic_name', 'Clinical Management System', 'string', 'Name of the clinic'),
('general', 'clinic_email', 'info@clinical.com', 'string', 'Clinic email address'),
('general', 'clinic_phone', '+92-300-1234567', 'string', 'Clinic phone number'),
('general', 'clinic_address', 'Main Boulevard, DHA Phase 5, Karachi', 'string', 'Clinic address'),
('general', 'registration_number', 'REG-PKT-2025-001', 'string', 'Registration number'),
('general', 'website', 'www.clinical.com', 'string', 'Clinic website'),
('general', 'tax_id', 'TAX-PKT-12345', 'string', 'Tax identification number');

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
('business_hours', 'saturday_close', '14:00', 'string', 'Saturday closing time'),
('business_hours', 'saturday_enabled', 'true', 'boolean', 'Saturday working day'),
('business_hours', 'sunday_open', '09:00', 'string', 'Sunday opening time'),
('business_hours', 'sunday_close', '13:00', 'string', 'Sunday closing time'),
('business_hours', 'sunday_enabled', 'false', 'boolean', 'Sunday working day');

-- Billing Settings
INSERT INTO settings (category, setting_key, setting_value, setting_type, description) VALUES
('billing', 'currency', 'PKR', 'string', 'Default currency'),
('billing', 'tax_rate', '0', 'number', 'Default tax rate percentage'),
('billing', 'payment_methods', '["Cash", "Card", "Insurance", "Cheque", "Bank Transfer"]', 'json', 'Available payment methods');

-- Security Settings
INSERT INTO settings (category, setting_key, setting_value, setting_type, description) VALUES
('security', 'two_factor_enabled', 'false', 'boolean', 'Enable two-factor authentication'),
('security', 'session_timeout', '3600', 'number', 'Session timeout in seconds'),
('security', 'activity_logging', 'true', 'boolean', 'Enable activity logging'),
('security', 'password_expiry_days', '90', 'number', 'Password expiry in days');

-- ============================================
-- SUCCESS MESSAGE
-- ============================================
DO $$
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE 'SEED DATA LOADED SUCCESSFULLY!';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Users: 10';
    RAISE NOTICE 'Patients: 100';
    RAISE NOTICE 'Doctors: 30';
    RAISE NOTICE 'Staff: 20';
    RAISE NOTICE 'Services: 25';
    RAISE NOTICE 'Appointments: 10';
    RAISE NOTICE 'Settings: Configured';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Login Credentials:';
    RAISE NOTICE 'Admin: admin@clinical.com / admin123';
    RAISE NOTICE 'Doctor: dr.ali@clinical.com / doctor123';
    RAISE NOTICE 'Staff: reception@clinical.com / staff123';
    RAISE NOTICE '========================================';
END $$;
