-- Migration: Add user_id and company_id to contract_templates to support custom AI-generated templates
-- 1. Add columns to contract_templates
ALTER TABLE contract_templates
ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS company_id uuid REFERENCES companies(id) ON DELETE CASCADE;
-- 2. Drop existing restrictive read policy (if it exists)
DROP POLICY IF EXISTS "Authenticated users can view active templates" ON contract_templates;
-- 3. Create comprehensive policies for custom templates
-- Allow users to view active global templates AND their own custom templates
CREATE POLICY "Users can view active global and own templates" ON contract_templates FOR
SELECT TO authenticated USING (
        is_active = true
        AND (
            user_id IS NULL
            OR user_id = auth.uid()
        )
    );
-- Allow users to create custom templates
CREATE POLICY "Users can create custom templates" ON contract_templates FOR
INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
-- Allow users to update their own templates
CREATE POLICY "Users can update own templates" ON contract_templates FOR
UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
-- Allow users to delete their own templates
CREATE POLICY "Users can delete own templates" ON contract_templates FOR DELETE TO authenticated USING (auth.uid() = user_id);