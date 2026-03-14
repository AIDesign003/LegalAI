-- Migration: Add user_id to clauses to support single user architecture
-- 1. Add column to clauses
ALTER TABLE clauses
ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
-- 2. Drop existing restrictive read policy (if it exists)
DROP POLICY IF EXISTS "Anyone can view active clauses" ON clauses;
DROP POLICY IF EXISTS "Users can view active global and own clauses" ON clauses;
-- 3. Create comprehensive policies for custom clauses
-- Allow users to view active global clauses AND their own custom clauses
CREATE POLICY "Users can view active global and own clauses" ON clauses FOR
SELECT TO authenticated USING (
        is_active = true
        AND (
            user_id IS NULL
            OR user_id = auth.uid()
        )
    );
-- Allow users to create custom clauses
CREATE POLICY "Users can create custom clauses" ON clauses FOR
INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
-- Allow users to update their own clauses
CREATE POLICY "Users can update own clauses" ON clauses FOR
UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
-- Allow users to delete their own clauses
CREATE POLICY "Users can delete own clauses" ON clauses FOR DELETE TO authenticated USING (auth.uid() = user_id);