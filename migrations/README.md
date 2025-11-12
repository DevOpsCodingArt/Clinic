# Database Migrations

This folder contains SQL migration files for the Clinical Management System.

## How to Apply Migrations

### Using Supabase Dashboard:
1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy the contents of the migration file
4. Paste and run the SQL

### Using Supabase CLI:
```bash
supabase db push
```

## Migration Files

### `fix_doctors_varchar_lengths.sql` ⚠️ **NEW - NEEDS TO BE RUN**
**Date:** 2025-01-12
**Purpose:** Fix VARCHAR length constraints in doctors table to prevent "value too long for type character varying(50)" errors

**What it does:**
- Increases `license_number` from VARCHAR(50) to VARCHAR(100)
- Ensures all other columns match the schema.sql definitions
- Adds documentation comment
- Non-breaking change (only increases column sizes, no data loss)

**Why it's needed:**
Fixes the error: `value too long for type character varying(50)` when adding doctors with longer field values.

**How to apply:**
```sql
-- Copy and paste this in Supabase SQL Editor:
ALTER TABLE doctors ALTER COLUMN license_number TYPE VARCHAR(100);
ALTER TABLE doctors ALTER COLUMN name TYPE VARCHAR(255);
ALTER TABLE doctors ALTER COLUMN email TYPE VARCHAR(255);
ALTER TABLE doctors ALTER COLUMN phone TYPE VARCHAR(20);
ALTER TABLE doctors ALTER COLUMN gender TYPE VARCHAR(20);
ALTER TABLE doctors ALTER COLUMN specialization TYPE VARCHAR(100);
ALTER TABLE doctors ALTER COLUMN qualification TYPE VARCHAR(255);
ALTER TABLE doctors ALTER COLUMN department TYPE VARCHAR(100);
ALTER TABLE doctors ALTER COLUMN city TYPE VARCHAR(100);
ALTER TABLE doctors ALTER COLUMN status TYPE VARCHAR(20);
```

---

### `add_mr_number_autoincrement.sql`
**Purpose:** Implements auto-increment MR (Medical Record) Number for patients

**What it does:**
- Creates a sequence `patient_mr_sequence` for generating sequential numbers
- Creates a function `generate_mr_number()` that generates MR numbers in format: `MR-YYYY-XXXX`
  - Example: `MR-2025-0001`, `MR-2025-0002`, etc.
- Creates a trigger `trigger_set_patient_mr_number` that automatically generates MR numbers when inserting new patients
- Includes logic to reset the sequence to continue from existing maximum MR number (if you have existing patients)

**Format:**
- **MR**: Fixed prefix
- **YYYY**: Current year (4 digits)
- **XXXX**: Sequential number (4 digits, zero-padded)

**Features:**
- ✅ Automatic generation on patient creation
- ✅ No client-side code needed
- ✅ Guaranteed uniqueness through database sequence
- ✅ Year-based numbering for better organization
- ✅ Handles existing patients gracefully

**Testing:**
You can test the function by running:
```sql
SELECT generate_mr_number();
SELECT generate_mr_number();
SELECT generate_mr_number();
```

Expected output:
```
MR-2025-0001
MR-2025-0002
MR-2025-0003
```

## Important Notes

1. **Run migrations in order** - Migration files should be applied in chronological order
2. **Backup first** - Always backup your database before running migrations
3. **Test in development** - Test migrations in a development environment first
4. **One-time execution** - Each migration should only be run once
5. **Sequence reset** - The MR number migration includes automatic sequence reset for existing databases

## Troubleshooting

### If MR numbers aren't being generated:
1. Check if the trigger is created:
   ```sql
   SELECT * FROM pg_trigger WHERE tgname = 'trigger_set_patient_mr_number';
   ```

2. Check if the sequence exists:
   ```sql
   SELECT * FROM pg_sequences WHERE sequencename = 'patient_mr_sequence';
   ```

3. Manually test the function:
   ```sql
   SELECT generate_mr_number();
   ```

### To reset the sequence:
```sql
-- Reset to start from 1
ALTER SEQUENCE patient_mr_sequence RESTART WITH 1;

-- Or set to a specific number
SELECT setval('patient_mr_sequence', 100);
```

### To change the MR number format:
Edit the `generate_mr_number()` function in the migration file and change the format string:
```sql
-- Current format: MR-YYYY-XXXX
mr_number := 'MR-' || year_part || '-' || LPAD(next_id::TEXT, 4, '0');

-- Example custom format: MRN-XXXX-YYYY
mr_number := 'MRN-' || LPAD(next_id::TEXT, 4, '0') || '-' || year_part;
```

## Support

For issues or questions:
1. Check the Supabase logs in your dashboard
2. Review the migration file for syntax errors
3. Ensure your database user has sufficient permissions
