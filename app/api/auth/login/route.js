import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { logger } from '@/lib/logger';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Require JWT_SECRET to be set - fail fast if missing
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('SECURITY ERROR: JWT_SECRET environment variable must be set. Please add JWT_SECRET to your .env.local file.');
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Simple in-memory rate limiter
const loginAttempts = new Map();

function isRateLimited(email) {
  const now = Date.now();
  const attempts = loginAttempts.get(email) || [];
  const recentAttempts = attempts.filter(time => now - time < 15 * 60 * 1000);

  if (recentAttempts.length >= 5) {
    return {
      limited: true,
      message: 'Too many failed login attempts. Please try again in 15 minutes.'
    };
  }

  return { limited: false };
}

function recordAttempt(email) {
  const attempts = loginAttempts.get(email) || [];
  attempts.push(Date.now());
  loginAttempts.set(email, attempts);
}

function clearAttempts(email) {
  loginAttempts.delete(email);
}

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Check rate limiting
    const rateLimitStatus = isRateLimited(email);
    if (rateLimitStatus.limited) {
      return NextResponse.json(
        { success: false, error: rateLimitStatus.message, rateLimited: true },
        { status: 429 }
      );
    }

    // Fetch user by email
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .eq('is_active', true)
      .single();

    if (error || !user) {
      recordAttempt(email);
      const remaining = 5 - (loginAttempts.get(email)?.length || 0);
      let errorMessage = 'Invalid email or password';
      if (remaining <= 2 && remaining > 0) {
        errorMessage += ` (${remaining} attempts remaining)`;
      }
      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: 401 }
      );
    }

    // Compare password with hashed password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      recordAttempt(email);
      const attempts = loginAttempts.get(email) || [];
      const remaining = Math.max(0, 5 - attempts.length);
      let errorMessage = 'Invalid email or password';
      if (remaining <= 2 && remaining > 0) {
        errorMessage += ` (${remaining} attempts remaining)`;
      }
      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: 401 }
      );
    }

    // Clear rate limit attempts on successful login
    clearAttempts(email);

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      JWT_SECRET,
      {
        expiresIn: '24h',
        issuer: 'clinical-management-system',
        audience: 'clinical-users'
      }
    );

    // Update last login time
    await supabase
      .from('users')
      .update({ last_login: new Date().toISOString() })
      .eq('id', user.id);

    // Return success with token and user data
    return NextResponse.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar_url: user.avatar_url
      }
    });

  } catch (error) {
    logger.error('Login error', error);
    return NextResponse.json(
      { success: false, error: 'An error occurred during login. Please try again.' },
      { status: 500 }
    );
  }
}
