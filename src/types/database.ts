export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string
          user_id: string
          name: string
          cin: string | null
          gstin: string | null
          address: string
          city: string
          state: string
          pincode: string
          logo_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          cin?: string | null
          gstin?: string | null
          address?: string
          city?: string
          state?: string
          pincode?: string
          logo_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          cin?: string | null
          gstin?: string | null
          address?: string
          city?: string
          state?: string
          pincode?: string
          logo_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      user_profiles: {
        Row: {
          id: string
          subscription_tier: 'free' | 'pro' | 'enterprise'
          contracts_this_month: number
          billing_period_start: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          subscription_tier?: 'free' | 'pro' | 'enterprise'
          contracts_this_month?: number
          billing_period_start?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          subscription_tier?: 'free' | 'pro' | 'enterprise'
          contracts_this_month?: number
          billing_period_start?: string
          created_at?: string
          updated_at?: string
        }
      }
      contract_templates: {
        Row: {
          id: string
          name: string
          category: string
          description: string
          form_schema: Json
          base_template: string
          required_tier: 'free' | 'pro' | 'enterprise'
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          category: string
          description: string
          form_schema?: Json
          base_template: string
          required_tier?: 'free' | 'pro' | 'enterprise'
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          category?: string
          description?: string
          form_schema?: Json
          base_template?: string
          required_tier?: 'free' | 'pro' | 'enterprise'
          is_active?: boolean
          created_at?: string
        }
      }
      contracts: {
        Row: {
          id: string
          user_id: string
          company_id: string
          template_id: string
          title: string
          status: 'draft' | 'finalized'
          form_data: Json
          content: string
          version: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          company_id: string
          template_id: string
          title: string
          status?: 'draft' | 'finalized'
          form_data?: Json
          content?: string
          version?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          company_id?: string
          template_id?: string
          title?: string
          status?: 'draft' | 'finalized'
          form_data?: Json
          content?: string
          version?: number
          created_at?: string
          updated_at?: string
        }
      }
      contract_versions: {
        Row: {
          id: string
          contract_id: string
          version: number
          content: string
          changes_description: string
          created_at: string
        }
        Insert: {
          id?: string
          contract_id: string
          version: number
          content: string
          changes_description?: string
          created_at?: string
        }
        Update: {
          id?: string
          contract_id?: string
          version?: number
          content?: string
          changes_description?: string
          created_at?: string
        }
      }
      ai_interactions: {
        Row: {
          id: string
          contract_id: string | null
          user_id: string
          interaction_type: 'generate' | 'modify' | 'explain' | 'analyze'
          prompt: string
          response: string
          created_at: string
        }
        Insert: {
          id?: string
          contract_id?: string | null
          user_id: string
          interaction_type: 'generate' | 'modify' | 'explain' | 'analyze'
          prompt: string
          response: string
          created_at?: string
        }
        Update: {
          id?: string
          contract_id?: string | null
          user_id?: string
          interaction_type?: 'generate' | 'modify' | 'explain' | 'analyze'
          prompt?: string
          response?: string
          created_at?: string
        }
      }
    }
  }
}
