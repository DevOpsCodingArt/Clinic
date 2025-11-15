-- Make email optional in staff table
-- This allows staff members to be created without an email address

ALTER TABLE staff ALTER COLUMN email DROP NOT NULL;
