-- Diagnostic queries to debug MR number generation issue

-- 1. Check if the sequence exists
SELECT * FROM pg_sequences WHERE schemaname = 'public' AND sequencename = 'patient_mr_sequence';

-- 2. Check current sequence value
SELECT currval('patient_mr_sequence') AS current_value;
-- If you get an error, run this instead:
SELECT nextval('patient_mr_sequence') AS next_value;

-- 3. Check if the function exists
SELECT proname, prosrc
FROM pg_proc
WHERE proname IN ('generate_mr_number', 'set_patient_mr_number');

-- 4. Check if the trigger exists
SELECT tgname, tgtype, tgenabled
FROM pg_trigger
WHERE tgrelid = 'patients'::regclass;

-- 5. Check existing MR numbers in patients table
SELECT mr_number, created_at
FROM patients
ORDER BY created_at DESC
LIMIT 10;

-- 6. Test the generate_mr_number function directly
SELECT generate_mr_number() AS test_mr_number;

-- 7. Check for duplicate MR numbers
SELECT mr_number, COUNT(*)
FROM patients
GROUP BY mr_number
HAVING COUNT(*) > 1;
