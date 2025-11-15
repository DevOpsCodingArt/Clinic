/**
 * Database Migration Script - Update Staff Table Schema
 *
 * Changes:
 * 1. Make email optional (nullable)
 * 2. Make gender required (NOT NULL)
 *
 * Usage: node scripts/update-staff-schema.js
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

async function updateStaffSchema() {
  try {
    console.log('🔄 Starting staff table schema update...\n');

    console.log('⚠️  This migration cannot be run directly through the Supabase client.');
    console.log('⚠️  Please run the following SQL in your Supabase SQL Editor:\n');
    console.log('='.repeat(70));
    console.log(`
-- Make email optional in staff table
ALTER TABLE staff ALTER COLUMN email DROP NOT NULL;

-- Make gender required in staff table
-- Note: This will fail if there are existing records with NULL gender
-- Update those records first if needed:
-- UPDATE staff SET gender = 'Male' WHERE gender IS NULL;
ALTER TABLE staff ALTER COLUMN gender SET NOT NULL;
    `);
    console.log('='.repeat(70) + '\n');

    console.log('ℹ️  After running the SQL, your staff table will have:');
    console.log('   - email: OPTIONAL (can be NULL)');
    console.log('   - gender: REQUIRED (NOT NULL)\n');

  } catch (error) {
    console.error('\n❌ Script execution failed:', error.message);
    process.exit(1);
  }
}

// Run the migration info
console.log('⚠️  STAFF TABLE SCHEMA UPDATE');
console.log('='.repeat(70));
console.log('This script will update the staff table schema.');
console.log('Changes:');
console.log('  1. Make email optional (nullable)');
console.log('  2. Make gender required (NOT NULL)\n');

updateStaffSchema();
