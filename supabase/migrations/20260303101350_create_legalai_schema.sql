/*
  # LegalAI Platform Database Schema

  ## Overview
  Complete database schema for the AI-powered Legal Contract Maker platform.
  Implements user management, company profiles, contract templates, and contract generation.

  ## Tables Created

  1. **companies**
     - `id` (uuid, primary key)
     - `user_id` (uuid, foreign key to auth.users)
     - `name` (text) - Company name
     - `cin` (text, optional) - Corporate Identification Number
     - `gstin` (text, optional) - GST Identification Number
     - `address` (text)
     - `city` (text)
     - `state` (text)
     - `pincode` (text)
     - `logo_url` (text, optional)
     - `created_at` (timestamptz)
     - `updated_at` (timestamptz)

  2. **user_profiles**
     - `id` (uuid, primary key, references auth.users)
     - `subscription_tier` (text) - free, pro, enterprise
     - `contracts_this_month` (integer)
     - `billing_period_start` (timestamptz)
     - `created_at` (timestamptz)
     - `updated_at` (timestamptz)

  3. **contract_templates**
     - `id` (uuid, primary key)
     - `name` (text) - Template name
     - `category` (text) - Employment, Business, Legal
     - `description` (text)
     - `form_schema` (jsonb) - Dynamic form configuration
     - `base_template` (text) - Base contract template
     - `required_tier` (text) - Minimum subscription tier
     - `is_active` (boolean)
     - `created_at` (timestamptz)

  4. **contracts**
     - `id` (uuid, primary key)
     - `user_id` (uuid, foreign key to auth.users)
     - `company_id` (uuid, foreign key to companies)
     - `template_id` (uuid, foreign key to contract_templates)
     - `title` (text)
     - `status` (text) - draft, finalized
     - `form_data` (jsonb) - User input data
     - `content` (text) - Generated contract content
     - `version` (integer)
     - `created_at` (timestamptz)
     - `updated_at` (timestamptz)

  5. **contract_versions**
     - `id` (uuid, primary key)
     - `contract_id` (uuid, foreign key to contracts)
     - `version` (integer)
     - `content` (text)
     - `changes_description` (text)
     - `created_at` (timestamptz)

  6. **ai_interactions**
     - `id` (uuid, primary key)
     - `contract_id` (uuid, foreign key to contracts)
     - `user_id` (uuid, foreign key to auth.users)
     - `interaction_type` (text) - generate, modify, explain
     - `prompt` (text)
     - `response` (text)
     - `created_at` (timestamptz)

  ## Security

  All tables have Row Level Security (RLS) enabled with policies that:
  - Allow users to read only their own data
  - Allow users to create/update only their own data
  - Prevent unauthorized access to other users' contracts
  - Allow read access to contract templates for all authenticated users
*/

-- Create companies table
CREATE TABLE IF NOT EXISTS companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  cin text,
  gstin text,
  address text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  state text NOT NULL DEFAULT '',
  pincode text NOT NULL DEFAULT '',
  logo_url text,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  subscription_tier text NOT NULL DEFAULT 'free' CHECK (subscription_tier IN ('free', 'pro', 'enterprise')),
  contracts_this_month integer NOT NULL DEFAULT 0,
  billing_period_start timestamptz DEFAULT now() NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create contract_templates table
CREATE TABLE IF NOT EXISTS contract_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  form_schema jsonb NOT NULL DEFAULT '[]'::jsonb,
  base_template text NOT NULL,
  required_tier text NOT NULL DEFAULT 'free' CHECK (required_tier IN ('free', 'pro', 'enterprise')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create contracts table
CREATE TABLE IF NOT EXISTS contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE NOT NULL,
  template_id uuid REFERENCES contract_templates(id) ON DELETE RESTRICT NOT NULL,
  title text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'finalized')),
  form_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  content text NOT NULL DEFAULT '',
  version integer NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create contract_versions table
CREATE TABLE IF NOT EXISTS contract_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid REFERENCES contracts(id) ON DELETE CASCADE NOT NULL,
  version integer NOT NULL,
  content text NOT NULL,
  changes_description text DEFAULT '',
  created_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(contract_id, version)
);

-- Create ai_interactions table
CREATE TABLE IF NOT EXISTS ai_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid REFERENCES contracts(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  interaction_type text NOT NULL CHECK (interaction_type IN ('generate', 'modify', 'explain', 'analyze')),
  prompt text NOT NULL,
  response text NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_companies_user_id ON companies(user_id);
CREATE INDEX IF NOT EXISTS idx_contracts_user_id ON contracts(user_id);
CREATE INDEX IF NOT EXISTS idx_contracts_company_id ON contracts(company_id);
CREATE INDEX IF NOT EXISTS idx_contracts_template_id ON contracts(template_id);
CREATE INDEX IF NOT EXISTS idx_contracts_status ON contracts(status);
CREATE INDEX IF NOT EXISTS idx_contract_versions_contract_id ON contract_versions(contract_id);
CREATE INDEX IF NOT EXISTS idx_ai_interactions_contract_id ON ai_interactions(contract_id);
CREATE INDEX IF NOT EXISTS idx_ai_interactions_user_id ON ai_interactions(user_id);

-- Enable Row Level Security on all tables
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE contract_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contract_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_interactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for companies table
CREATE POLICY "Users can view own company"
  ON companies FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own company"
  ON companies FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own company"
  ON companies FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own company"
  ON companies FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for user_profiles table
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can create own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for contract_templates table
CREATE POLICY "Authenticated users can view active templates"
  ON contract_templates FOR SELECT
  TO authenticated
  USING (is_active = true);

-- RLS Policies for contracts table
CREATE POLICY "Users can view own contracts"
  ON contracts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own contracts"
  ON contracts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own contracts"
  ON contracts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own contracts"
  ON contracts FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for contract_versions table
CREATE POLICY "Users can view versions of own contracts"
  ON contract_versions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM contracts
      WHERE contracts.id = contract_versions.contract_id
      AND contracts.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create versions of own contracts"
  ON contract_versions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM contracts
      WHERE contracts.id = contract_versions.contract_id
      AND contracts.user_id = auth.uid()
    )
  );

-- RLS Policies for ai_interactions table
CREATE POLICY "Users can view own ai interactions"
  ON ai_interactions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own ai interactions"
  ON ai_interactions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at columns
DROP TRIGGER IF EXISTS update_companies_updated_at ON companies;
CREATE TRIGGER update_companies_updated_at
  BEFORE UPDATE ON companies
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_contracts_updated_at ON contracts;
CREATE TRIGGER update_contracts_updated_at
  BEFORE UPDATE ON contracts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to create user profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_profiles (id, subscription_tier, contracts_this_month, billing_period_start)
  VALUES (NEW.id, 'free', 0, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile when user signs up
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Function to reset monthly contract count
CREATE OR REPLACE FUNCTION reset_monthly_contract_count()
RETURNS void AS $$
BEGIN
  UPDATE user_profiles
  SET contracts_this_month = 0,
      billing_period_start = now()
  WHERE billing_period_start < now() - interval '1 month';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;