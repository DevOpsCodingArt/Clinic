/**
 * Password Migration Script
 *
 * This script migrates existing plain-text passwords to bcrypt hashed passwords.
 * Run this ONCE after implementing the new authentication system.
 *
 * Usage: node scripts/migrate-passwords.js
 *
 * IMPORTANT:
 * - Backup your database before running this script
 * - This will hash all existing passwords in the users table
 * - Users will need to use their original passwords to login (they won't change)
 */

const bcrypt = require('bcryptjs');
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

async function migratePasswords() {
  try {
    console.log('🔄 Starting password migration...\n');

    // Fetch all users
    const { data: users, error: fetchError } = await supabase
      .from('users')
      .select('id, email, password');

    if (fetchError) {
      throw new Error(`Failed to fetch users: ${fetchError.message}`);
    }

    if (!users || users.length === 0) {
      console.log('ℹ️  No users found in database');
      return;
    }

    console.log(`📋 Found ${users.length} user(s) to migrate\n`);

    let migratedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;

    for (const user of users) {
      try {
        // Check if password is already hashed (bcrypt hashes start with $2a$, $2b$, or $2y$)
        if (user.password && user.password.match(/^\$2[aby]\$/)) {
          console.log(`⏭️  Skipping ${user.email} - already hashed`);
          skippedCount++;
          continue;
        }

        // Hash the password
        console.log(`🔐 Hashing password for ${user.email}...`);
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(user.password, salt);

        // Update the user's password
        const { error: updateError } = await supabase
          .from('users')
          .update({ password: hashedPassword })
          .eq('id', user.id);

        if (updateError) {
          throw new Error(`Failed to update: ${updateError.message}`);
        }

        console.log(`✅ Successfully migrated ${user.email}\n`);
        migratedCount++;

      } catch (error) {
        console.error(`❌ Error migrating ${user.email}: ${error.message}\n`);
        errorCount++;
      }
    }

    // Summary
    console.log('\n' + '='.repeat(50));
    console.log('📊 Migration Summary');
    console.log('='.repeat(50));
    console.log(`✅ Successfully migrated: ${migratedCount}`);
    console.log(`⏭️  Skipped (already hashed): ${skippedCount}`);
    console.log(`❌ Failed: ${errorCount}`);
    console.log(`📋 Total users: ${users.length}`);
    console.log('='.repeat(50) + '\n');

    if (migratedCount > 0) {
      console.log('🎉 Password migration completed successfully!');
      console.log('ℹ️  Users can now login with their original passwords.');
      console.log('⚠️  The new secure authentication system is now active.\n');
    } else if (skippedCount === users.length) {
      console.log('ℹ️  All passwords are already hashed. No migration needed.\n');
    }

  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    console.error('\n⚠️  Please check your database connection and try again.');
    process.exit(1);
  }
}

// Add a confirmation prompt
console.log('⚠️  PASSWORD MIGRATION SCRIPT');
console.log('='.repeat(50));
console.log('This script will hash all plain-text passwords in your database.');
console.log('Make sure you have backed up your database before proceeding.\n');

// Check if running in non-interactive mode
if (process.argv.includes('--yes') || process.argv.includes('-y')) {
  migratePasswords();
} else {
  const readline = require('readline').createInterface({
    input: process.stdin,
    output: process.stdout
  });

  readline.question('Do you want to continue? (yes/no): ', (answer) => {
    readline.close();
    if (answer.toLowerCase() === 'yes' || answer.toLowerCase() === 'y') {
      migratePasswords();
    } else {
      console.log('\n❌ Migration cancelled.');
      process.exit(0);
    }
  });
}
