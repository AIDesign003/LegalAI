import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables from .env
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function applyMigrations() {
  console.log('Applying direct data updates...');

  try {
    // Note: We cannot run DDL (CREATE TABLE) directly via supabase-js anon key via standard REST API
    // However, the user's issue says "Could not find the table 'public.clauses'".
    // Supabase has REST endpoints but they only do DML.
    console.log('NOTE: Cannot use anon key to create tables via supabase-js.');
    console.log('Please copy-paste the SQL from supabase/migrations/20260305225100_add_clients_and_clauses.sql into your Supabase SQL Editor manually.');
    console.log('Also copy-paste: ALTER TABLE contract_templates ADD CONSTRAINT contract_templates_name_key UNIQUE (name);');
  } catch (error) {
    console.error('Error:', error);
  }
}

applyMigrations();
