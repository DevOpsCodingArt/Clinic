/**
 * Database Migration Script - Add working_hours column to doctors table
 *
 * This script adds a JSONB column to store doctor working hours directly in the doctors table.
 *
 * Usage: node scripts/add-working-hours-column.js
 */

const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: Missing Supabase environment variables');
  console.error('Please ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function addWorkingHoursColumn() {
  try {
    console.log('🔄 Starting migration: Add working_hours column to doctors table...\n');

    // Execute the SQL to add the column
    const { data, error } = await supabase.rpc('exec_sql', {
      sql_query: `
        -- Add working_hours column to doctors table
        ALTER TABLE doctors ADD COLUMN IF NOT EXISTS working_hours JSONB DEFAULT '[]'::jsonb;

        -- Add a comment to explain the structure
        COMMENT ON COLUMN doctors.working_hours IS 'Array of working hour objects with day, start_time, and end_time. Example: [{"day": "Monday", "start_time": "09:00", "end_time": "17:00"}]';

        -- Create an index for better query performance
        CREATE INDEX IF NOT EXISTS idx_doctors_working_hours ON doctors USING GIN (working_hours);
      `
    });

    if (error) {
      // If RPC doesn't exist, try direct query approach
      console.log('⚠️  RPC method not available, trying direct query...\n');

      // Try adding column directly
      const { error: error1 } = await supabase.rpc('query', {
        query: 'ALTER TABLE doctors ADD COLUMN IF NOT EXISTS working_hours JSONB DEFAULT \'[]\'::jsonb'
      });

      if (error1) {
        throw new Error(`Migration failed: ${error1.message}\n\nPlease run the SQL manually in Supabase SQL Editor:\n\nALTER TABLE doctors ADD COLUMN IF NOT EXISTS working_hours JSONB DEFAULT '[]'::jsonb;\nCOMMENT ON COLUMN doctors.working_hours IS 'Array of working hour objects with day, start_time, and end_time. Example: [{"day": "Monday", "start_time": "09:00", "end_time": "17:00"}]';\nCREATE INDEX IF NOT EXISTS idx_doctors_working_hours ON doctors USING GIN (working_hours);`);
      }
    }

    console.log('✅ Successfully added working_hours column to doctors table!');
    console.log('ℹ️  Doctor working hours will now be stored directly in the doctors table.\n');

  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    console.error('\n⚠️  Please run the following SQL manually in your Supabase SQL Editor:');
    console.error('\n' + '='.repeat(70));
    console.error(`
ALTER TABLE doctors ADD COLUMN IF NOT EXISTS working_hours JSONB DEFAULT '[]'::jsonb;

COMMENT ON COLUMN doctors.working_hours IS 'Array of working hour objects with day, start_time, and end_time. Example: [{"day": "Monday", "start_time": "09:00", "end_time": "17:00"}]';

CREATE INDEX IF NOT EXISTS idx_doctors_working_hours ON doctors USING GIN (working_hours);
    `);
    console.error('='.repeat(70) + '\n');
    process.exit(1);
  }
}

// Run the migration
console.log('⚠️  DATABASE MIGRATION');
console.log('='.repeat(70));
console.log('This script will add the working_hours column to the doctors table.');
console.log('This is a safe operation and will not affect existing data.\n');

addWorkingHoursColumn();
