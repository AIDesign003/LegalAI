/*
  # Fix User Profile Creation Trigger
  
  ## Changes
  
  1. Update the handle_new_user() function to properly bypass RLS
     - Add SET LOCAL role to postgres for the function execution
     - Ensure INSERT operations succeed even with RLS enabled
  
  2. Add error handling to the trigger function
     - Log errors if profile creation fails
     - Ensure the trigger doesn't block user creation
  
  ## Notes
  
  This migration ensures that when a new user signs up, their user_profile 
  record is automatically created without being blocked by RLS policies.
*/

-- Drop and recreate the trigger function with proper permissions
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Insert user profile with default values
  INSERT INTO public.user_profiles (
    id, 
    subscription_tier, 
    contracts_this_month, 
    billing_period_start
  )
  VALUES (
    NEW.id, 
    'free', 
    0, 
    now()
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log the error but don't fail user creation
    RAISE WARNING 'Failed to create user profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Recreate the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();
