-- Add working_hours column to doctors table
-- This will store the working hours schedule as JSONB

ALTER TABLE doctors ADD COLUMN IF NOT EXISTS working_hours JSONB DEFAULT '[]'::jsonb;

-- Add a comment to explain the structure
COMMENT ON COLUMN doctors.working_hours IS 'Array of working hour objects with day, start_time, and end_time. Example: [{"day": "Monday", "start_time": "09:00", "end_time": "17:00"}]';

-- Create an index for better query performance
CREATE INDEX IF NOT EXISTS idx_doctors_working_hours ON doctors USING GIN (working_hours);
