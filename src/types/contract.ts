export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'date' | 'select';
  options?: string[];
  required: boolean;
  default?: string | number;
  placeholder?: string;
}

export interface ContractTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  form_schema: FormField[];
  base_template: string;
  required_tier: 'free' | 'pro' | 'enterprise';
  is_active: boolean;
  user_id?: string;
  company_id?: string;
  created_at: string;
}

export interface Contract {
  id: string;
  user_id: string;
  company_id: string;
  template_id: string;
  title: string;
  status: 'draft' | 'finalized';
  form_data: Record<string, any>;
  content: string;
  version: number;
  created_at: string;
  updated_at: string;
  template?: ContractTemplate;
  company?: Company;
}

export interface Company {
  id: string;
  user_id: string;
  name: string;
  cin?: string;
  gstin?: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  logo_url?: string;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  subscription_tier: 'free' | 'pro' | 'enterprise';
  contracts_this_month: number;
  billing_period_start: string;
  created_at: string;
  updated_at: string;
}

export interface ContractVersion {
  id: string;
  contract_id: string;
  version: number;
  content: string;
  changes_description: string;
  created_at: string;
}

export interface RiskIndicator {
  type: 'critical' | 'high' | 'medium' | 'info';
  message: string;
  suggestion?: string;
}

export interface AIAction {
  id: string;
  label: string;
  description: string;
  icon: string;
}

export interface Clause {
  id: string;
  title: string;
  content: string;
  category: string;
  subcategory?: string;
  jurisdiction?: string;
  description?: string;
  tags?: string[];
  version?: string;
  usage_count?: number;
  rating?: number;
  is_required?: boolean;
  variables?: string[];
  approved_by?: string;
  is_favorite?: boolean;
  is_active?: boolean;
  user_id?: string;
  number?: string; // Optional mapping for UI display
  status?: 'draft' | 'review' | 'approved'; // From earlier interface
  riskLevel?: 'none' | 'info' | 'medium' | 'high' | 'critical'; // Combined with new DB schema constraint ('low', 'medium', 'high', 'critical')
  risks?: RiskIndicator[];
  created_at?: string;
  updated_at?: string;
}
