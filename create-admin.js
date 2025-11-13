// Script to create admin user with proper bcrypt hash
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function createAdmin() {
  const email = 'admin@clinical.com';
  const password = 'admin123';
  const name = 'System Administrator';
  const role = 'admin';
  const phone = '03001234500';

  console.log('Creating admin user...');
  console.log('Email:', email);
  console.log('Password:', password);

  // Hash the password
  const hashedPassword = await bcrypt.hash(password, 10);
  console.log('\nGenerated bcrypt hash:', hashedPassword.substring(0, 20) + '...');

  // Check if user already exists
  const { data: existingUser } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single();

  if (existingUser) {
    console.log('\nUser already exists. Updating password...');

    // Update the password
    const { error: updateError } = await supabase
      .from('users')
      .update({ password: hashedPassword })
      .eq('email', email);

    if (updateError) {
      console.error('Error updating user:', updateError);
      return;
    }

    console.log('✓ Password updated successfully!');
  } else {
    console.log('\nUser does not exist. Creating new user...');

    // Insert new user
    const { data, error } = await supabase
      .from('users')
      .insert([
        {
          email,
          password: hashedPassword,
          name,
          role,
          phone,
          is_active: true
        }
      ])
      .select();

    if (error) {
      console.error('Error creating user:', error);
      return;
    }

    console.log('✓ User created successfully!');
    console.log('User data:', data);
  }

  console.log('\n✓ Admin user is ready!');
  console.log('You can now login with:');
  console.log('Email: admin@clinical.com');
  console.log('Password: admin123');
}

createAdmin().catch(console.error);
