import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function check() {
  const { data, error } = await supabase.from('clauses').insert({
    title: 'Test',
    content: 'Test content',
    category: 'Test',
    user_id: '00000000-0000-0000-0000-000000000000'
  }).select();
  console.log('Insert clauses error:', error?.message || 'Success');

  const { data: d2, error: e2 } = await supabase.from('contract_templates').insert({
    name: 'Test',
    description: 'Test',
    category: 'Test',
    base_template: '[]',
    required_tier: 'free',
    user_id: '00000000-0000-0000-0000-000000000000'
  }).select();
  console.log('Insert template error:', e2?.message || 'Success');
}
check();
