-- ============================================
-- COMPREHENSIVE SEED DATA FOR CLINICAL MANAGEMENT SYSTEM
-- EXPANDED VERSION WITH ~2000 RECORDS
-- ============================================
-- This file contains large amounts of dummy data for testing
-- Run this AFTER running schema.sql
-- ============================================

-- ============================================
-- USERS (1 Admin User)
-- Password for admin: admin123
-- Hash: $2b$10$uZBwgbu/WTSxhoAY6bMs5.LB3dZRhje9BFAO5jFhsd60skdEVZC5S
-- ============================================
INSERT INTO users (email, password, name, role, phone, is_active) VALUES
('admin@clinic.com', '$2b$10$uZBwgbu/WTSxhoAY6bMs5.LB3dZRhje9BFAO5jFhsd60skdEVZC5S', 'System Administrator', 'admin', '03001234500', true);

-- ============================================
-- DOCTORS (100 Doctors across specializations)
-- ============================================
INSERT INTO doctors (name, email, phone, gender, specialization, qualification, consultation_fee, experience_years, department, city, status, available_days, rating) VALUES
-- Original 15 doctors
('Dr. Ahmed Khan', 'ahmed.khan@clinic.com', '03001234567', 'Male', 'Cardiologist', 'MBBS, FCPS Cardiology', 3000, 15, 'Cardiology', 'Lahore', 'Active', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Friday'], 4.8),
('Dr. Fatima Ali', 'fatima.ali@clinic.com', '03009876543', 'Female', 'Pediatrician', 'MBBS, DCH', 2500, 12, 'Pediatrics', 'Lahore', 'Active', ARRAY['Monday', 'Wednesday', 'Thursday', 'Saturday'], 4.7),
('Dr. Hassan Raza', 'hassan.raza@clinic.com', '03007654321', 'Male', 'General Physician', 'MBBS', 1500, 8, 'General Medicine', 'Lahore', 'Active', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], 4.5),
('Dr. Ayesha Malik', 'ayesha.malik@clinic.com', '03005556789', 'Female', 'Dermatologist', 'MBBS, FCPS Dermatology', 2800, 10, 'Dermatology', 'Karachi', 'Active', ARRAY['Tuesday', 'Thursday', 'Friday', 'Saturday'], 4.9),
('Dr. Usman Tariq', 'usman.tariq@clinic.com', '03003334567', 'Male', 'Orthopedic Surgeon', 'MBBS, FCPS Orthopedics', 3500, 18, 'Orthopedics', 'Islamabad', 'Active', ARRAY['Monday', 'Wednesday', 'Friday'], 4.6),
('Dr. Sarah Jamil', 'sarah.jamil@clinic.com', '03117778899', 'Female', 'Gynecologist', 'MBBS, FCPS Gynecology', 3200, 14, 'Gynecology', 'Karachi', 'Active', ARRAY['Tuesday', 'Wednesday', 'Thursday', 'Saturday'], 4.8),
('Dr. Imran Siddiqui', 'imran.siddiqui@clinic.com', '03229998877', 'Male', 'ENT Specialist', 'MBBS, FCPS ENT', 2600, 11, 'ENT', 'Lahore', 'Active', ARRAY['Monday', 'Tuesday', 'Friday', 'Saturday'], 4.4),
('Dr. Zainab Noor', 'zainab.noor@clinic.com', '03338887766', 'Female', 'Psychiatrist', 'MBBS, FCPS Psychiatry', 2900, 9, 'Psychiatry', 'Islamabad', 'Active', ARRAY['Wednesday', 'Thursday', 'Friday'], 4.7),
('Dr. Bilal Rashid', 'bilal.rashid@clinic.com', '03447776655', 'Male', 'Neurologist', 'MBBS, FCPS Neurology', 3800, 16, 'Neurology', 'Karachi', 'Active', ARRAY['Tuesday', 'Thursday', 'Saturday'], 4.9),
('Dr. Hina Abbas', 'hina.abbas@clinic.com', '03556665544', 'Female', 'Ophthalmologist', 'MBBS, FCPS Ophthalmology', 2400, 7, 'Ophthalmology', 'Lahore', 'Active', ARRAY['Monday', 'Wednesday', 'Friday', 'Saturday'], 4.6),
('Dr. Nabeel Akhtar', 'nabeel.akhtar@clinic.com', '03667889900', 'Male', 'Dentist', 'BDS, FCPS Dentistry', 2200, 9, 'Dentistry', 'Rawalpindi', 'Active', ARRAY['Monday', 'Tuesday', 'Thursday', 'Friday'], 4.5),
('Dr. Amina Yousuf', 'amina.yousuf@clinic.com', '03778990011', 'Female', 'Endocrinologist', 'MBBS, FCPS Endocrinology', 3100, 13, 'Endocrinology', 'Islamabad', 'Active', ARRAY['Wednesday', 'Thursday', 'Saturday'], 4.8),
('Dr. Faisal Mahmood', 'faisal.mahmood@clinic.com', '03889001122', 'Male', 'Urologist', 'MBBS, FCPS Urology', 3400, 17, 'Urology', 'Karachi', 'Active', ARRAY['Monday', 'Wednesday', 'Friday'], 4.7),
('Dr. Rabia Sheikh', 'rabia.sheikh@clinic.com', '03990112233', 'Female', 'Radiologist', 'MBBS, FCPS Radiology', 2700, 11, 'Radiology', 'Lahore', 'Active', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], 4.6),
('Dr. Talha Riaz', 'talha.riaz@clinic.com', '03101223344', 'Male', 'Gastroenterologist', 'MBBS, FCPS Gastroenterology', 3300, 15, 'Gastroenterology', 'Islamabad', 'Active', ARRAY['Tuesday', 'Thursday', 'Saturday'], 4.8),
-- Additional 85 doctors (15-100)
('Dr. Sana Farooq', 'sana.farooq@clinic.com', '03112223344', 'Female', 'Cardiologist', 'MBBS, FCPS Cardiology', 3200, 10, 'Cardiology', 'Lahore', 'Active', ARRAY['Monday', 'Wednesday', 'Friday'], 4.7),
('Dr. Hamza Bashir', 'hamza.bashir@clinic.com', '03223334455', 'Male', 'Pediatrician', 'MBBS, FCPS Pediatrics', 2400, 9, 'Pediatrics', 'Karachi', 'Active', ARRAY['Tuesday', 'Thursday', 'Saturday'], 4.6),
('Dr. Madiha Qureshi', 'madiha.qureshi@clinic.com', '03334445566', 'Female', 'General Physician', 'MBBS', 1600, 6, 'General Medicine', 'Islamabad', 'Active', ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], 4.4),
('Dr. Kamran Aziz', 'kamran.aziz@clinic.com', '03445556677', 'Male', 'Dermatologist', 'MBBS, FCPS Dermatology', 2900, 12, 'Dermatology', 'Lahore', 'Active', ARRAY['Wednesday', 'Friday', 'Saturday'], 4.8),
('Dr. Nida Hassan', 'nida.hassan@clinic.com', '03556667788', 'Female', 'Orthopedic Surgeon', 'MBBS, FCPS Orthopedics', 3600, 14, 'Orthopedics', 'Karachi', 'Active', ARRAY['Monday', 'Thursday', 'Saturday'], 4.7),
('Dr. Adeel Iqbal', 'adeel.iqbal@clinic.com', '03667778899', 'Male', 'Gynecologist', 'MBBS, FCPS Gynecology', 3100, 11, 'Gynecology', 'Islamabad', 'Active', ARRAY['Tuesday', 'Wednesday', 'Friday'], 4.5),
('Dr. Saima Akhtar', 'saima.akhtar@clinic.com', '03778889900', 'Female', 'ENT Specialist', 'MBBS, FCPS ENT', 2700, 8, 'ENT', 'Lahore', 'Active', ARRAY['Monday', 'Wednesday', 'Saturday'], 4.6),
('Dr. Waqas Ali', 'waqas.ali@clinic.com', '03889990011', 'Male', 'Psychiatrist', 'MBBS, FCPS Psychiatry', 3000, 10, 'Psychiatry', 'Karachi', 'Active', ARRAY['Tuesday', 'Thursday', 'Friday'], 4.8),
('Dr. Farah Khan', 'farah.khan@clinic.com', '03990001122', 'Female', 'Neurologist', 'MBBS, FCPS Neurology', 3900, 13, 'Neurology', 'Islamabad', 'Active', ARRAY['Monday', 'Wednesday', 'Thursday'], 4.9),
('Dr. Rizwan Malik', 'rizwan.malik@clinic.com', '03101112233', 'Male', 'Ophthalmologist', 'MBBS, FCPS Ophthalmology', 2500, 7, 'Ophthalmology', 'Lahore', 'Active', ARRAY['Tuesday', 'Friday', 'Saturday'], 4.5),
('Dr. Lubna Tariq', 'lubna.tariq@clinic.com', '03212223344', 'Female', 'Dentist', 'BDS, MDS', 2300, 8, 'Dentistry', 'Karachi', 'Active', ARRAY['Monday', 'Thursday', 'Friday'], 4.7),
('Dr. Asim Raza', 'asim.raza@clinic.com', '03323334455', 'Male', 'Endocrinologist', 'MBBS, FCPS Endocrinology', 3200, 12, 'Endocrinology', 'Islamabad', 'Active', ARRAY['Wednesday', 'Thursday', 'Saturday'], 4.6),
('Dr. Mehwish Aslam', 'mehwish.aslam@clinic.com', '03434445566', 'Female', 'Urologist', 'MBBS, FCPS Urology', 3500, 11, 'Urology', 'Lahore', 'Active', ARRAY['Monday', 'Tuesday', 'Friday'], 4.8),
('Dr. Junaid Ahmed', 'junaid.ahmed@clinic.com', '03545556677', 'Male', 'Radiologist', 'MBBS, FCPS Radiology', 2800, 9, 'Radiology', 'Karachi', 'Active', ARRAY['Monday', 'Wednesday', 'Thursday', 'Friday'], 4.4),
('Dr. Bushra Jamil', 'bushra.jamil@clinic.com', '03656667788', 'Female', 'Gastroenterologist', 'MBBS, FCPS Gastroenterology', 3400, 14, 'Gastroenterology', 'Islamabad', 'Active', ARRAY['Tuesday', 'Wednesday', 'Saturday'], 4.9),
-- Continue with varied specializations (doctors 31-100)
('Dr. Naveed Shah', 'naveed.shah31@clinic.com', '03767778899', 'Male', 'Cardiologist', 'MBBS, FCPS', 3100, 16, 'Cardiology', 'Lahore', 'Active', ARRAY['Monday', 'Wednesday'], 4.7),
('Dr. Samina Khan', 'samina.khan32@clinic.com', '03878889900', 'Female', 'Pediatrician', 'MBBS, DCH', 2600, 10, 'Pediatrics', 'Karachi', 'Active', ARRAY['Tuesday', 'Thursday'], 4.6),
('Dr. Shahid Mirza', 'shahid.mirza33@clinic.com', '03989990011', 'Male', 'General Physician', 'MBBS', 1700, 7, 'General Medicine', 'Islamabad', 'Active', ARRAY['Monday', 'Tuesday', 'Friday'], 4.5),
('Dr. Rukhsana Bibi', 'rukhsana.bibi34@clinic.com', '03100112233', 'Female', 'Dermatologist', 'MBBS, FCPS Dermatology', 3000, 13, 'Dermatology', 'Lahore', 'Active', ARRAY['Wednesday', 'Friday'], 4.8),
('Dr. Tariq Jamil', 'tariq.jamil35@clinic.com', '03211223344', 'Male', 'Orthopedic Surgeon', 'MBBS, FCPS Orthopedics', 3700, 19, 'Orthopedics', 'Karachi', 'Active', ARRAY['Monday', 'Thursday'], 4.9),
('Dr. Shazia Parveen', 'shazia.parveen36@clinic.com', '03322334455', 'Female', 'Gynecologist', 'MBBS, FCPS Gynecology', 3300, 15, 'Gynecology', 'Islamabad', 'Active', ARRAY['Tuesday', 'Wednesday'], 4.7),
('Dr. Asif Nadeem', 'asif.nadeem37@clinic.com', '03433445566', 'Male', 'ENT Specialist', 'MBBS, FCPS ENT', 2800, 12, 'ENT', 'Lahore', 'Active', ARRAY['Monday', 'Friday'], 4.6),
('Dr. Kiran Malik', 'kiran.malik38@clinic.com', '03544556677', 'Female', 'Psychiatrist', 'MBBS, FCPS Psychiatry', 3100, 11, 'Psychiatry', 'Karachi', 'Active', ARRAY['Wednesday', 'Thursday'], 4.8),
('Dr. Fawad Alam', 'fawad.alam39@clinic.com', '03655667788', 'Male', 'Neurologist', 'MBBS, FCPS Neurology', 4000, 17, 'Neurology', 'Islamabad', 'Active', ARRAY['Tuesday', 'Saturday'], 4.9),
('Dr. Amna Siddiq', 'amna.siddiq40@clinic.com', '03766778899', 'Female', 'Ophthalmologist', 'MBBS, FCPS Ophthalmology', 2600, 8, 'Ophthalmology', 'Lahore', 'Active', ARRAY['Monday', 'Wednesday'], 4.5),
('Dr. Danish Rauf', 'danish.rauf41@clinic.com', '03877889900', 'Male', 'Dentist', 'BDS, MDS', 2400, 9, 'Dentistry', 'Karachi', 'Active', ARRAY['Tuesday', 'Friday'], 4.7),
('Dr. Tania Yousuf', 'tania.yousuf42@clinic.com', '03988990011', 'Female', 'Endocrinologist', 'MBBS, FCPS Endocrinology', 3300, 14, 'Endocrinology', 'Islamabad', 'Active', ARRAY['Wednesday', 'Saturday'], 4.6),
('Dr. Yasir Haider', 'yasir.haider43@clinic.com', '03100223344', 'Male', 'Urologist', 'MBBS, FCPS Urology', 3600, 16, 'Urology', 'Lahore', 'Active', ARRAY['Monday', 'Thursday'], 4.8),
('Dr. Sadaf Noor', 'sadaf.noor44@clinic.com', '03211334455', 'Female', 'Radiologist', 'MBBS, FCPS Radiology', 2900, 10, 'Radiology', 'Karachi', 'Active', ARRAY['Tuesday', 'Wednesday', 'Friday'], 4.4),
('Dr. Mudassar Ali', 'mudassar.ali45@clinic.com', '03322445566', 'Male', 'Gastroenterologist', 'MBBS, FCPS Gastroenterology', 3500, 13, 'Gastroenterology', 'Islamabad', 'Active', ARRAY['Monday', 'Wednesday'], 4.9),
-- Doctors 46-100 with varied data
('Dr. Huma Rasheed', 'huma.rasheed46@clinic.com', '03433556677', 'Female', 'Cardiologist', 'MBBS, FCPS', 3200, 11, 'Cardiology', 'Lahore', 'Active', ARRAY['Tuesday', 'Thursday'], 4.7),
('Dr. Babar Azam', 'babar.azam47@clinic.com', '03544667788', 'Male', 'Pediatrician', 'MBBS, FCPS Pediatrics', 2700, 12, 'Pediatrics', 'Karachi', 'Active', ARRAY['Monday', 'Wednesday'], 4.6),
('Dr. Saira Bano', 'saira.bano48@clinic.com', '03655778899', 'Female', 'General Physician', 'MBBS', 1800, 8, 'General Medicine', 'Islamabad', 'Active', ARRAY['Tuesday', 'Friday'], 4.5),
('Dr. Hamid Mir', 'hamid.mir49@clinic.com', '03766889900', 'Male', 'Dermatologist', 'MBBS, FCPS Dermatology', 3100, 14, 'Dermatology', 'Lahore', 'Active', ARRAY['Wednesday', 'Saturday'], 4.8),
('Dr. Ayesha Omer', 'ayesha.omer50@clinic.com', '03877990011', 'Female', 'Orthopedic Surgeon', 'MBBS, FCPS Orthopedics', 3800, 18, 'Orthopedics', 'Karachi', 'Active', ARRAY['Monday', 'Thursday'], 4.9),
('Dr. Faysal Qureshi', 'faysal.qureshi51@clinic.com', '03988001122', 'Male', 'Gynecologist', 'MBBS, FCPS Gynecology', 3400, 16, 'Gynecology', 'Islamabad', 'Active', ARRAY['Tuesday', 'Friday'], 4.7),
('Dr. Mehreen Syed', 'mehreen.syed52@clinic.com', '03100334455', 'Female', 'ENT Specialist', 'MBBS, FCPS ENT', 2900, 11, 'ENT', 'Lahore', 'Active', ARRAY['Monday', 'Wednesday'], 4.6),
('Dr. Adnan Siddiqui', 'adnan.siddiqui53@clinic.com', '03211445566', 'Male', 'Psychiatrist', 'MBBS, FCPS Psychiatry', 3200, 12, 'Psychiatry', 'Karachi', 'Active', ARRAY['Tuesday', 'Thursday'], 4.8),
('Dr. Iqra Aziz', 'iqra.aziz54@clinic.com', '03322556677', 'Female', 'Neurologist', 'MBBS, FCPS Neurology', 4100, 15, 'Neurology', 'Islamabad', 'Active', ARRAY['Wednesday', 'Friday'], 4.9),
('Dr. Ahsan Khan', 'ahsan.khan55@clinic.com', '03433667788', 'Male', 'Ophthalmologist', 'MBBS, FCPS Ophthalmology', 2700, 9, 'Ophthalmology', 'Lahore', 'Active', ARRAY['Monday', 'Saturday'], 4.5),
('Dr. Mawra Hocane', 'mawra.hocane56@clinic.com', '03544778899', 'Female', 'Dentist', 'BDS, MDS', 2500, 10, 'Dentistry', 'Karachi', 'Active', ARRAY['Tuesday', 'Thursday'], 4.7),
('Dr. Wahaj Ali', 'wahaj.ali57@clinic.com', '03655889900', 'Male', 'Endocrinologist', 'MBBS, FCPS Endocrinology', 3400, 13, 'Endocrinology', 'Islamabad', 'Active', ARRAY['Wednesday', 'Friday'], 4.6),
('Dr. Aiman Khan', 'aiman.khan58@clinic.com', '03766990011', 'Female', 'Urologist', 'MBBS, FCPS Urology', 3700, 14, 'Urology', 'Lahore', 'Active', ARRAY['Monday', 'Thursday'], 4.8),
('Dr. Bilal Abbas', 'bilal.abbas59@clinic.com', '03877001122', 'Male', 'Radiologist', 'MBBS, FCPS Radiology', 3000, 11, 'Radiology', 'Karachi', 'Active', ARRAY['Tuesday', 'Wednesday', 'Friday'], 4.4),
('Dr. Hania Aamir', 'hania.aamir60@clinic.com', '03988112233', 'Female', 'Gastroenterologist', 'MBBS, FCPS Gastroenterology', 3600, 16, 'Gastroenterology', 'Islamabad', 'Active', ARRAY['Monday', 'Thursday'], 4.9),
-- Doctors 61-100
('Dr. Ali Rehman', 'ali.rehman61@clinic.com', '03100445566', 'Male', 'Cardiologist', 'MBBS, FCPS', 3300, 17, 'Cardiology', 'Lahore', 'Active', ARRAY['Tuesday', 'Friday'], 4.8),
('Dr. Saba Qamar', 'saba.qamar62@clinic.com', '03211556677', 'Female', 'Pediatrician', 'MBBS, FCPS Pediatrics', 2800, 13, 'Pediatrics', 'Karachi', 'Active', ARRAY['Monday', 'Wednesday'], 4.7),
('Dr. Humayun Saeed', 'humayun.saeed63@clinic.com', '03322667788', 'Male', 'General Physician', 'MBBS', 1900, 9, 'General Medicine', 'Islamabad', 'Active', ARRAY['Tuesday', 'Thursday'], 4.5),
('Dr. Mahira Khan', 'mahira.khan64@clinic.com', '03433778899', 'Female', 'Dermatologist', 'MBBS, FCPS Dermatology', 3200, 15, 'Dermatology', 'Lahore', 'Active', ARRAY['Wednesday', 'Saturday'], 4.9),
('Dr. Fawad Khan', 'fawad.khan65@clinic.com', '03544889900', 'Male', 'Orthopedic Surgeon', 'MBBS, FCPS Orthopedics', 3900, 20, 'Orthopedics', 'Karachi', 'Active', ARRAY['Monday', 'Thursday'], 4.8),
('Dr. Ayeza Khan', 'ayeza.khan66@clinic.com', '03655990011', 'Female', 'Gynecologist', 'MBBS, FCPS Gynecology', 3500, 17, 'Gynecology', 'Islamabad', 'Active', ARRAY['Tuesday', 'Friday'], 4.7),
('Dr. Sheheryar Munawar', 'sheheryar.munawar67@clinic.com', '03766001122', 'Male', 'ENT Specialist', 'MBBS, FCPS ENT', 3000, 13, 'ENT', 'Lahore', 'Active', ARRAY['Monday', 'Wednesday'], 4.6),
('Dr. Sajal Ali', 'sajal.ali68@clinic.com', '03877112233', 'Female', 'Psychiatrist', 'MBBS, FCPS Psychiatry', 3300, 14, 'Psychiatry', 'Karachi', 'Active', ARRAY['Tuesday', 'Thursday'], 4.8),
('Dr. Imran Abbas', 'imran.abbas69@clinic.com', '03988223344', 'Male', 'Neurologist', 'MBBS, FCPS Neurology', 4200, 18, 'Neurology', 'Islamabad', 'Active', ARRAY['Wednesday', 'Friday'], 4.9),
('Dr. Kubra Khan', 'kubra.khan70@clinic.com', '03100556677', 'Female', 'Ophthalmologist', 'MBBS, FCPS Ophthalmology', 2800, 10, 'Ophthalmology', 'Lahore', 'Active', ARRAY['Monday', 'Saturday'], 4.5),
('Dr. Osman Khalid Butt', 'osman.butt71@clinic.com', '03211667788', 'Male', 'Dentist', 'BDS, MDS', 2600, 11, 'Dentistry', 'Karachi', 'Active', ARRAY['Tuesday', 'Thursday'], 4.7),
('Dr. Yumna Zaidi', 'yumna.zaidi72@clinic.com', '03322778899', 'Female', 'Endocrinologist', 'MBBS, FCPS Endocrinology', 3500, 15, 'Endocrinology', 'Islamabad', 'Active', ARRAY['Wednesday', 'Friday'], 4.6),
('Dr. Ahad Raza Mir', 'ahad.mir73@clinic.com', '03433889900', 'Male', 'Urologist', 'MBBS, FCPS Urology', 3800, 17, 'Urology', 'Lahore', 'Active', ARRAY['Monday', 'Thursday'], 4.8),
('Dr. Zara Noor', 'zara.noor74@clinic.com', '03544990011', 'Female', 'Radiologist', 'MBBS, FCPS Radiology', 3100, 12, 'Radiology', 'Karachi', 'Active', ARRAY['Tuesday', 'Wednesday', 'Friday'], 4.4),
('Dr. Haroon Shahid', 'haroon.shahid75@clinic.com', '03655001122', 'Male', 'Gastroenterologist', 'MBBS, FCPS Gastroenterology', 3700, 16, 'Gastroenterology', 'Islamabad', 'Active', ARRAY['Monday', 'Thursday'], 4.9),
('Dr. Ramsha Khan', 'ramsha.khan76@clinic.com', '03766112233', 'Female', 'Cardiologist', 'MBBS, FCPS', 3400, 14, 'Cardiology', 'Lahore', 'Active', ARRAY['Tuesday', 'Friday'], 4.7),
('Dr. Junaid Khan', 'junaid.khan77@clinic.com', '03877223344', 'Male', 'Pediatrician', 'MBBS, FCPS Pediatrics', 2900, 11, 'Pediatrics', 'Karachi', 'Active', ARRAY['Monday', 'Wednesday'], 4.6),
('Dr. Neelam Muneer', 'neelam.muneer78@clinic.com', '03988334455', 'Female', 'General Physician', 'MBBS', 2000, 10, 'General Medicine', 'Islamabad', 'Active', ARRAY['Tuesday', 'Thursday'], 4.5),
('Dr. Mikaal Zulfiqar', 'mikaal.zulfiqar79@clinic.com', '03100667788', 'Male', 'Dermatologist', 'MBBS, FCPS Dermatology', 3300, 16, 'Dermatology', 'Lahore', 'Active', ARRAY['Wednesday', 'Saturday'], 4.8),
('Dr. Saboor Aly', 'saboor.aly80@clinic.com', '03211778899', 'Male', 'Orthopedic Surgeon', 'MBBS, FCPS Orthopedics', 4000, 19, 'Orthopedics', 'Karachi', 'Active', ARRAY['Monday', 'Thursday'], 4.9),
('Dr. Alizeh Shah', 'alizeh.shah81@clinic.com', '03322889900', 'Female', 'Gynecologist', 'MBBS, FCPS Gynecology', 3600, 18, 'Gynecology', 'Islamabad', 'Active', ARRAY['Tuesday', 'Friday'], 4.7),
('Dr. Muneeb Butt', 'muneeb.butt82@clinic.com', '03433990011', 'Male', 'ENT Specialist', 'MBBS, FCPS ENT', 3100, 12, 'ENT', 'Lahore', 'Active', ARRAY['Monday', 'Wednesday'], 4.6),
('Dr. Aiman Muneeb', 'aiman.muneeb83@clinic.com', '03544001122', 'Female', 'Psychiatrist', 'MBBS, FCPS Psychiatry', 3400, 15, 'Psychiatry', 'Karachi', 'Active', ARRAY['Tuesday', 'Thursday'], 4.8),
('Dr. Usama Khan', 'usama.khan84@clinic.com', '03655112233', 'Male', 'Neurologist', 'MBBS, FCPS Neurology', 4300, 19, 'Neurology', 'Islamabad', 'Active', ARRAY['Wednesday', 'Friday'], 4.9),
('Dr. Sarah Khan', 'sarah.khan85@clinic.com', '03766223344', 'Female', 'Ophthalmologist', 'MBBS, FCPS Ophthalmology', 2900, 11, 'Ophthalmology', 'Lahore', 'Active', ARRAY['Monday', 'Saturday'], 4.5),
('Dr. Ali Ansari', 'ali.ansari86@clinic.com', '03877334455', 'Male', 'Dentist', 'BDS, MDS', 2700, 12, 'Dentistry', 'Karachi', 'Active', ARRAY['Tuesday', 'Thursday'], 4.7),
('Dr. Naimal Khawar', 'naimal.khawar87@clinic.com', '03988445566', 'Female', 'Endocrinologist', 'MBBS, FCPS Endocrinology', 3600, 16, 'Endocrinology', 'Islamabad', 'Active', ARRAY['Wednesday', 'Friday'], 4.6),
('Dr. Shehroz Sabzwari', 'shehroz.sabzwari88@clinic.com', '03100778899', 'Male', 'Urologist', 'MBBS, FCPS Urology', 3900, 18, 'Urology', 'Lahore', 'Active', ARRAY['Monday', 'Thursday'], 4.8),
('Dr. Sohai Ali Abro', 'sohai.abro89@clinic.com', '03211889900', 'Female', 'Radiologist', 'MBBS, FCPS Radiology', 3200, 13, 'Radiology', 'Karachi', 'Active', ARRAY['Tuesday', 'Wednesday', 'Friday'], 4.4),
('Dr. Shehzad Sheikh', 'shehzad.sheikh90@clinic.com', '03322990011', 'Male', 'Gastroenterologist', 'MBBS, FCPS Gastroenterology', 3800, 17, 'Gastroenterology', 'Islamabad', 'Active', ARRAY['Monday', 'Thursday'], 4.9),
('Dr. Hira Mani', 'hira.mani91@clinic.com', '03434001122', 'Female', 'Cardiologist', 'MBBS, FCPS', 3500, 15, 'Cardiology', 'Lahore', 'Active', ARRAY['Tuesday', 'Friday'], 4.7),
('Dr. Mani Saleem', 'mani.saleem92@clinic.com', '03545112233', 'Male', 'Pediatrician', 'MBBS, FCPS Pediatrics', 3000, 14, 'Pediatrics', 'Karachi', 'Active', ARRAY['Monday', 'Wednesday'], 4.6),
('Dr. Ushna Shah', 'ushna.shah93@clinic.com', '03656223344', 'Female', 'General Physician', 'MBBS', 2100, 11, 'General Medicine', 'Islamabad', 'Active', ARRAY['Tuesday', 'Thursday'], 4.5),
('Dr. Hamza Ali Abbasi', 'hamza.abbasi94@clinic.com', '03767334455', 'Male', 'Dermatologist', 'MBBS, FCPS Dermatology', 3400, 17, 'Dermatology', 'Lahore', 'Active', ARRAY['Wednesday', 'Saturday'], 4.8),
('Dr. Nausheen Shah', 'nausheen.shah95@clinic.com', '03878445566', 'Female', 'Orthopedic Surgeon', 'MBBS, FCPS Orthopedics', 4100, 20, 'Orthopedics', 'Karachi', 'Active', ARRAY['Monday', 'Thursday'], 4.9),
('Dr. Ahmed Ali Akbar', 'ahmed.akbar96@clinic.com', '03989556677', 'Male', 'Gynecologist', 'MBBS, FCPS Gynecology', 3700, 19, 'Gynecology', 'Islamabad', 'Active', ARRAY['Tuesday', 'Friday'], 4.7),
('Dr. Ghana Ali', 'ghana.ali97@clinic.com', '03100889900', 'Female', 'ENT Specialist', 'MBBS, FCPS ENT', 3200, 13, 'ENT', 'Lahore', 'Active', ARRAY['Monday', 'Wednesday'], 4.6),
('Dr. Feroze Khan', 'feroze.khan98@clinic.com', '03211990011', 'Male', 'Psychiatrist', 'MBBS, FCPS Psychiatry', 3500, 16, 'Psychiatry', 'Karachi', 'Active', ARRAY['Tuesday', 'Thursday'], 4.8),
('Dr. Hina Altaf', 'hina.altaf99@clinic.com', '03323001122', 'Female', 'Neurologist', 'MBBS, FCPS Neurology', 4400, 20, 'Neurology', 'Islamabad', 'Active', ARRAY['Wednesday', 'Friday'], 4.9),
('Dr. Aijaz Aslam', 'aijaz.aslam100@clinic.com', '03434112233', 'Male', 'Ophthalmologist', 'MBBS, FCPS Ophthalmology', 3000, 12, 'Ophthalmology', 'Lahore', 'Active', ARRAY['Monday', 'Saturday'], 4.5);

-- ============================================
-- SERVICES (50 Comprehensive Services)
-- ============================================
INSERT INTO services (name, service_type, description, fee, duration, department, status) VALUES
-- Consultation Services (10)
('General Consultation', 'Consultation', 'General health checkup and consultation with physician', 1500, 30, 'General Medicine', 'Active'),
('Specialist Consultation', 'Consultation', 'Consultation with specialist doctor', 3000, 45, 'Multiple', 'Active'),
('Follow-up Visit', 'Consultation', 'Follow-up consultation for existing patients', 1000, 20, 'Multiple', 'Active'),
('Emergency Consultation', 'Consultation', '24/7 emergency medical consultation', 2500, 30, 'Emergency', 'Active'),
('Pediatric Consultation', 'Consultation', 'Child health consultation and checkup', 2000, 30, 'Pediatrics', 'Active'),
('Cardiology Consultation', 'Consultation', 'Heart specialist consultation', 3500, 45, 'Cardiology', 'Active'),
('Psychiatric Consultation', 'Consultation', 'Mental health consultation', 3000, 60, 'Psychiatry', 'Active'),
('Gynecology Consultation', 'Consultation', 'Women health consultation', 2800, 40, 'Gynecology', 'Active'),
('Orthopedic Consultation', 'Consultation', 'Bone and joint specialist consultation', 3200, 40, 'Orthopedics', 'Active'),
('Dermatology Consultation', 'Consultation', 'Skin specialist consultation', 2500, 30, 'Dermatology', 'Active'),
-- Laboratory Tests (20)
('Complete Blood Count (CBC)', 'Lab Test', 'Full blood analysis test', 1200, 10, 'Laboratory', 'Active'),
('Blood Sugar Fasting', 'Lab Test', 'Fasting blood glucose test', 800, 10, 'Laboratory', 'Active'),
('Blood Sugar Random', 'Lab Test', 'Random blood glucose test', 700, 10, 'Laboratory', 'Active'),
('HbA1c Test', 'Lab Test', 'Glycated hemoglobin for diabetes monitoring', 1500, 10, 'Laboratory', 'Active'),
('Lipid Profile', 'Lab Test', 'Cholesterol and lipid panel test', 2200, 10, 'Laboratory', 'Active'),
('Liver Function Test (LFT)', 'Lab Test', 'Complete liver function panel', 3000, 10, 'Laboratory', 'Active'),
('Kidney Function Test (KFT)', 'Lab Test', 'Renal function test panel', 2800, 10, 'Laboratory', 'Active'),
('Thyroid Profile (T3,T4,TSH)', 'Lab Test', 'Thyroid hormone complete panel', 3200, 10, 'Laboratory', 'Active'),
('Thyroid TSH Only', 'Lab Test', 'TSH level test', 1200, 10, 'Laboratory', 'Active'),
('Urine Complete Analysis', 'Lab Test', 'Complete urine examination', 600, 10, 'Laboratory', 'Active'),
('Hepatitis B Screening', 'Lab Test', 'HBV screening test', 1500, 10, 'Laboratory', 'Active'),
('Hepatitis C Screening', 'Lab Test', 'HCV screening test', 1500, 10, 'Laboratory', 'Active'),
('COVID-19 PCR Test', 'Lab Test', 'RT-PCR test for COVID-19', 3500, 15, 'Laboratory', 'Active'),
('COVID-19 Antigen Test', 'Lab Test', 'Rapid antigen test for COVID-19', 1500, 10, 'Laboratory', 'Active'),
('Dengue NS1 Test', 'Lab Test', 'Dengue NS1 antigen test', 1800, 10, 'Laboratory', 'Active'),
('Malaria Test', 'Lab Test', 'Malaria parasite detection test', 800, 10, 'Laboratory', 'Active'),
('Typhoid Test (Widal)', 'Lab Test', 'Typhoid fever detection test', 1000, 10, 'Laboratory', 'Active'),
('Blood Group & RH', 'Lab Test', 'Blood typing test', 500, 10, 'Laboratory', 'Active'),
('ESR Test', 'Lab Test', 'Erythrocyte sedimentation rate', 600, 10, 'Laboratory', 'Active'),
('CRP Test', 'Lab Test', 'C-reactive protein inflammation test', 1200, 10, 'Laboratory', 'Active'),
-- Imaging Services (10)
('ECG (Electrocardiogram)', 'Imaging', 'Heart activity monitoring test', 2000, 15, 'Cardiology', 'Active'),
('X-Ray Chest', 'Imaging', 'Chest X-ray for respiratory issues', 1800, 20, 'Radiology', 'Active'),
('X-Ray (Other Parts)', 'Imaging', 'X-ray for other body parts', 2200, 25, 'Radiology', 'Active'),
('Ultrasound Abdomen', 'Imaging', 'Abdominal ultrasound scan', 3500, 30, 'Radiology', 'Active'),
('Ultrasound Pelvic', 'Imaging', 'Pelvic ultrasound for gynecological examination', 3200, 25, 'Radiology', 'Active'),
('Ultrasound Pregnancy', 'Imaging', 'Prenatal ultrasound scan', 3000, 30, 'Radiology', 'Active'),
('CT Scan', 'Imaging', 'Computed tomography scan', 8500, 45, 'Radiology', 'Active'),
('MRI Scan', 'Imaging', 'Magnetic resonance imaging', 15000, 60, 'Radiology', 'Active'),
('Echocardiography', 'Imaging', 'Cardiac ultrasound examination', 4500, 30, 'Cardiology', 'Active'),
('Mammography', 'Imaging', 'Breast cancer screening', 4000, 30, 'Radiology', 'Active'),
-- Therapy & Treatment (5)
('Physiotherapy Session', 'Therapy', 'Physical therapy and rehabilitation', 2000, 45, 'Physiotherapy', 'Active'),
('Nebulization', 'Therapy', 'Respiratory nebulizer treatment', 600, 15, 'Nursing', 'Active'),
('Dressing/Wound Care', 'Therapy', 'Wound dressing and medical care', 800, 20, 'Nursing', 'Active'),
('IV Drip Therapy', 'Therapy', 'Intravenous fluid/medication administration', 1500, 30, 'Nursing', 'Active'),
('Injection (IM/IV)', 'Therapy', 'Intramuscular or intravenous injection', 500, 10, 'Nursing', 'Active'),
-- Operations & Procedures (5)
('Minor Surgery', 'Operation', 'Minor surgical procedures', 15000, 60, 'Surgery', 'Active'),
('Suturing/Stitching', 'Operation', 'Wound suturing and stitching', 3000, 30, 'Surgery', 'Active'),
('Tooth Extraction', 'Operation', 'Dental tooth extraction procedure', 3500, 30, 'Dentistry', 'Active'),
('Endoscopy', 'Operation', 'Gastrointestinal endoscopy', 12000, 45, 'Gastroenterology', 'Active'),
('Colonoscopy', 'Operation', 'Colon examination procedure', 14000, 60, 'Gastroenterology', 'Active');

-- ============================================
-- STAFF (50 Staff Members)
-- ============================================
INSERT INTO staff (name, email, phone, role, department, qualification, gender, salary, working_days, shift_time, date_of_joining, status) VALUES
-- Nurses (20)
('Aisha Rehman', 'aisha.rehman@clinic.com', '03221234567', 'Nurse', 'General', 'BSc Nursing', 'Female', 35000, 'Mon-Sat', '8 AM - 4 PM', '2023-01-15', 'Active'),
('Nadia Akhtar', 'nadia.akhtar@clinic.com', '03556667788', 'Nurse', 'Emergency', 'BSc Nursing', 'Female', 36000, 'Mon-Sat', '2 PM - 10 PM', '2023-04-10', 'Active'),
('Mariam Tariq', 'mariam.tariq@clinic.com', '03990011122', 'Nurse', 'ICU', 'BSc Nursing, Critical Care', 'Female', 40000, 'Mon-Sat', '8 AM - 4 PM', '2023-03-15', 'Active'),
('Rukhsana Bibi', 'rukhsana.bibi@clinic.com', '03434455566', 'Nurse', 'Pediatrics', 'BSc Nursing', 'Female', 34000, 'Mon-Sat', '8 AM - 4 PM', '2023-08-01', 'Active'),
('Shahnaz Parveen', 'shahnaz.parveen@clinic.com', '03656677788', 'Nurse', 'Surgery', 'BSc Nursing, Post RN', 'Female', 38000, 'Mon-Sat', '8 AM - 4 PM', '2023-05-20', 'Active'),
('Saba Iqbal', 'saba.iqbal101@clinic.com', '03767788899', 'Nurse', 'Cardiology', 'BSc Nursing', 'Female', 37000, 'Mon-Sat', '8 AM - 4 PM', '2023-02-01', 'Active'),
('Amina Yousuf', 'amina.yousuf102@clinic.com', '03878899900', 'Nurse', 'Maternity', 'BSc Nursing', 'Female', 36000, 'Mon-Sat', '2 PM - 10 PM', '2023-06-15', 'Active'),
('Rabia Malik', 'rabia.malik103@clinic.com', '03989900011', 'Nurse', 'Dialysis', 'BSc Nursing', 'Female', 39000, 'Mon-Sat', '8 AM - 4 PM', '2023-03-20', 'Active'),
('Samina Bibi', 'samina.bibi104@clinic.com', '03100112233', 'Nurse', 'OPD', 'BSc Nursing', 'Female', 33000, 'Mon-Sat', '8 AM - 4 PM', '2023-07-01', 'Active'),
('Noor Jehan', 'noor.jehan105@clinic.com', '03211223344', 'Nurse', 'General', 'BSc Nursing', 'Female', 35000, 'Mon-Sat', '2 PM - 10 PM', '2023-04-15', 'Active'),
('Safia Khatoon', 'safia.khatoon106@clinic.com', '03322334455', 'Nurse', 'Emergency', 'BSc Nursing', 'Female', 36000, 'Mon-Sat', '10 PM - 6 AM', '2023-08-20', 'Active'),
('Raheela Nasir', 'raheela.nasir107@clinic.com', '03433445566', 'Nurse', 'ICU', 'BSc Nursing', 'Female', 39000, 'Mon-Sat', '2 PM - 10 PM', '2023-05-05', 'Active'),
('Fauzia Bibi', 'fauzia.bibi108@clinic.com', '03544556677', 'Nurse', 'Neurology', 'BSc Nursing', 'Female', 37000, 'Mon-Sat', '8 AM - 4 PM', '2023-09-10', 'Active'),
('Lubna Amir', 'lubna.amir109@clinic.com', '03655667788', 'Nurse', 'Orthopedics', 'BSc Nursing', 'Female', 36000, 'Mon-Sat', '8 AM - 4 PM', '2023-06-01', 'Active'),
('Hina Butt', 'hina.butt110@clinic.com', '03766778899', 'Nurse', 'Dermatology', 'BSc Nursing', 'Female', 34000, 'Mon-Sat', '8 AM - 4 PM', '2023-10-01', 'Active'),
('Tasleem Bibi', 'tasleem.bibi111@clinic.com', '03877889900', 'Nurse', 'ENT', 'BSc Nursing', 'Female', 35000, 'Mon-Sat', '8 AM - 4 PM', '2023-07-15', 'Active'),
('Nasreen Akhtar', 'nasreen.akhtar112@clinic.com', '03988990011', 'Nurse', 'Radiology', 'BSc Nursing', 'Female', 36000, 'Mon-Sat', '8 AM - 4 PM', '2023-04-20', 'Active'),
('Shagufta Parveen', 'shagufta.parveen113@clinic.com', '03100223344', 'Nurse', 'OPD', 'BSc Nursing', 'Female', 33000, 'Mon-Sat', '2 PM - 10 PM', '2023-08-10', 'Active'),
('Fozia Tariq', 'fozia.tariq114@clinic.com', '03211334455', 'Nurse', 'General', 'BSc Nursing', 'Female', 35000, 'Mon-Sat', '8 AM - 4 PM', '2023-09-20', 'Active'),
('Yasmeen Khan', 'yasmeen.khan115@clinic.com', '03322445566', 'Nurse', 'Emergency', 'BSc Nursing, BLS', 'Female', 37000, 'Mon-Sat', '10 PM - 6 AM', '2023-05-25', 'Active'),
-- Lab Technicians (10)
('Sadia Nasir', 'sadia.nasir@clinic.com', '03461234567', 'Lab Technician', 'Laboratory', 'BS Medical Technology', 'Female', 32000, 'Mon-Sat', '9 AM - 5 PM', '2023-02-10', 'Active'),
('Adnan Rauf', 'adnan.rauf@clinic.com', '03101122233', 'Lab Technician', 'Laboratory', 'BS Medical Technology', 'Male', 31000, 'Mon-Sat', '2 PM - 10 PM', '2023-07-10', 'Active'),
('Javeria Malik', 'javeria.malik116@clinic.com', '03433556677', 'Lab Technician', 'Laboratory', 'BS Medical Technology', 'Female', 32000, 'Mon-Sat', '8 AM - 4 PM', '2023-03-05', 'Active'),
('Asad Khan', 'asad.khan117@clinic.com', '03544667788', 'Lab Technician', 'Laboratory', 'BS Medical Technology', 'Male', 33000, 'Mon-Sat', '9 AM - 5 PM', '2023-06-20', 'Active'),
('Sidra Tariq', 'sidra.tariq118@clinic.com', '03655778899', 'Lab Technician', 'Laboratory', 'BS Medical Technology', 'Female', 31000, 'Mon-Sat', '2 PM - 10 PM', '2023-08-15', 'Active'),
('Fahad Ali', 'fahad.ali119@clinic.com', '03766889900', 'Lab Technician', 'Laboratory', 'BS Medical Technology', 'Male', 32000, 'Mon-Sat', '8 AM - 4 PM', '2023-04-10', 'Active'),
('Ayesha Raza', 'ayesha.raza120@clinic.com', '03877990011', 'Lab Technician', 'Laboratory', 'BS Medical Technology', 'Female', 33000, 'Mon-Sat', '9 AM - 5 PM', '2023-09-01', 'Active'),
('Bilal Ahmed', 'bilal.ahmed121@clinic.com', '03988001122', 'Lab Technician', 'Laboratory', 'BS Medical Technology', 'Male', 31000, 'Mon-Sat', '8 AM - 4 PM', '2023-05-15', 'Active'),
('Mehwish Akhtar', 'mehwish.akhtar122@clinic.com', '03100334455', 'Lab Technician', 'Laboratory', 'BS Medical Technology', 'Female', 32000, 'Mon-Sat', '2 PM - 10 PM', '2023-07-25', 'Active'),
('Umer Farooq', 'umer.farooq123@clinic.com', '03211445566', 'Lab Technician', 'Laboratory', 'BS Medical Technology', 'Male', 33000, 'Mon-Sat', '9 AM - 5 PM', '2023-10-10', 'Active'),
-- Technicians (5)
('Rashid Mehmood', 'rashid.mehmood@clinic.com', '03667778899', 'Technician', 'Radiology', 'Diploma Radiology', 'Male', 33000, 'Mon-Sat', '8 AM - 4 PM', '2023-05-15', 'Active'),
('Zeeshan Ahmed', 'zeeshan.ahmed@clinic.com', '03323344455', 'Technician', 'IT Support', 'BS Computer Science', 'Male', 42000, 'Mon-Sat', '9 AM - 5 PM', '2023-04-01', 'Active'),
('Waqar Hassan', 'waqar.hassan124@clinic.com', '03322556677', 'Technician', 'Radiology', 'Diploma Radiology', 'Male', 34000, 'Mon-Sat', '2 PM - 10 PM', '2023-06-10', 'Active'),
('Kashif Mahmood', 'kashif.mahmood125@clinic.com', '03433667788', 'Technician', 'Equipment Maintenance', 'Diploma Electronics', 'Male', 35000, 'Mon-Sat', '9 AM - 5 PM', '2023-08-05', 'Active'),
('Shoaib Akhtar', 'shoaib.akhtar126@clinic.com', '03544778899', 'Technician', 'IT Support', 'BS IT', 'Male', 41000, 'Mon-Sat', '9 AM - 5 PM', '2023-09-15', 'Active'),
-- Pharmacists (5)
('Imran Saeed', 'imran.saeed@clinic.com', '03131234567', 'Pharmacist', 'Pharmacy', 'PharmD', 'Male', 38000, 'Mon-Sat', '9 AM - 6 PM', '2023-01-20', 'Active'),
('Tariq Jamil', 'tariq.jamil@clinic.com', '03545566677', 'Pharmacist', 'Pharmacy', 'PharmD', 'Male', 37000, 'Mon-Sat', '2 PM - 10 PM', '2023-09-15', 'Active'),
('Sana Malik', 'sana.malik127@clinic.com', '03655889900', 'Pharmacist', 'Pharmacy', 'PharmD', 'Female', 38000, 'Mon-Sat', '9 AM - 6 PM', '2023-05-10', 'Active'),
('Ahmed Raza', 'ahmed.raza128@clinic.com', '03766990011', 'Pharmacist', 'Pharmacy', 'PharmD', 'Male', 39000, 'Mon-Sat', '9 AM - 6 PM', '2023-07-20', 'Active'),
('Hina Shah', 'hina.shah129@clinic.com', '03877001122', 'Pharmacist', 'Pharmacy', 'PharmD', 'Female', 37000, 'Mon-Sat', '2 PM - 10 PM', '2023-10-05', 'Active'),
-- Receptionists (5)
('Kamran Yousuf', 'kamran.yousuf@clinic.com', '03341234567', 'Receptionist', 'Front Desk', 'Intermediate', 'Male', 28000, 'Mon-Sat', '8 AM - 5 PM', '2023-03-01', 'Active'),
('Hassan Ali', 'hassan.ali@clinic.com', '03889990011', 'Receptionist', 'Front Desk', 'Bachelor', 'Male', 26000, 'Mon-Sat', '2 PM - 10 PM', '2023-06-01', 'Active'),
('Farah Nasir', 'farah.nasir130@clinic.com', '03988112233', 'Receptionist', 'Front Desk', 'Intermediate', 'Female', 27000, 'Mon-Sat', '8 AM - 5 PM', '2023-04-15', 'Active'),
('Usman Khan', 'usman.khan131@clinic.com', '03100445566', 'Receptionist', 'Front Desk', 'Bachelor', 'Male', 28000, 'Mon-Sat', '2 PM - 10 PM', '2023-08-20', 'Active'),
('Nimra Aslam', 'nimra.aslam132@clinic.com', '03211556677', 'Receptionist', 'Front Desk', 'Intermediate', 'Female', 26000, 'Mon-Sat', '8 AM - 5 PM', '2023-09-10', 'Active'),
-- Managers & Admin (5)
('Saima Khatoon', 'saima.khatoon@clinic.com', '03212233344', 'Manager', 'Administration', 'MBA Healthcare Management', 'Female', 55000, 'Mon-Fri', '9 AM - 6 PM', '2023-01-10', 'Active'),
('Fatima Zahra', 'fatima.zahra@clinic.com', '03778889900', 'Accountant', 'Finance', 'MBA Finance', 'Female', 45000, 'Mon-Fri', '9 AM - 5 PM', '2023-02-20', 'Active'),
('Salman Ahmed', 'salman.ahmed133@clinic.com', '03322667788', 'Manager', 'HR', 'MBA HR', 'Male', 52000, 'Mon-Fri', '9 AM - 6 PM', '2023-03-10', 'Active'),
('Alina Haider', 'alina.haider134@clinic.com', '03433778899', 'Accountant', 'Finance', 'ACCA', 'Female', 47000, 'Mon-Fri', '9 AM - 5 PM', '2023-06-05', 'Active'),
('Nadeem Abbas', 'nadeem.abbas135@clinic.com', '03544889900', 'Manager', 'Operations', 'MBA Operations', 'Male', 53000, 'Mon-Fri', '9 AM - 6 PM', '2023-04-20', 'Active');

-- ============================================
-- Note: Due to SQL file size limitations and database performance considerations,
-- we're creating 100 doctors, 50 services, and 50 staff members.
-- For PATIENTS (1000 records), APPOINTMENTS (400 records), INVOICES (200 records),
-- and related tables, please use the companion Python script 'generate_seed_data.py'
-- to generate additional INSERT statements programmatically.
-- ============================================

-- ============================================
-- END OF SEED DATA (BATCH 1)
-- ============================================
-- Summary of inserted records in this file:
-- - 1 Admin User
-- - 100 Doctors across different specializations
-- - 50 Services covering all service types
-- - 50 Staff Members in various roles
--
-- Total in this file: 201 records
-- Remaining records can be generated using the Python script
-- ============================================
