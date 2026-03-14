/*
  # Seed Contract Templates

  ## Overview
  Insert initial contract templates for the LegalAI platform with form schemas
  and base templates for AI generation.

  ## Templates Included
  1. Employment Agreement
  2. Non-Disclosure Agreement (NDA)
  3. Founders Agreement
  4. Freelancer Agreement
  5. Vendor Agreement
  6. Service Agreement
  7. Partnership Deed
  8. Offer Letter
  9. Consulting Agreement
  10. Non-Compete Agreement

  Each template includes:
  - Name and description
  - Category classification
  - Dynamic form schema (JSONB)
  - Base template structure
  - Required subscription tier
*/

-- Insert Employment Agreement Template
INSERT INTO contract_templates (name, category, description, form_schema, base_template, required_tier, is_active)
VALUES (
  'Employment Agreement',
  'Employment',
  'Comprehensive employment contract for hiring full-time employees',
  '[
    {"name": "employee_name", "label": "Employee Full Name", "type": "text", "required": true},
    {"name": "employee_address", "label": "Employee Address", "type": "textarea", "required": true},
    {"name": "position", "label": "Job Position/Title", "type": "text", "required": true},
    {"name": "department", "label": "Department", "type": "text", "required": true},
    {"name": "start_date", "label": "Start Date", "type": "date", "required": true},
    {"name": "salary", "label": "Annual Salary (₹)", "type": "number", "required": true},
    {"name": "notice_period", "label": "Notice Period (days)", "type": "number", "required": true, "default": 30},
    {"name": "probation_period", "label": "Probation Period (months)", "type": "number", "required": true, "default": 3},
    {"name": "work_location", "label": "Work Location", "type": "text", "required": true},
    {"name": "working_hours", "label": "Working Hours per Week", "type": "number", "required": true, "default": 40}
  ]'::jsonb,
  'EMPLOYMENT_AGREEMENT_TEMPLATE',
  'free',
  true
) ON CONFLICT DO NOTHING;

-- Insert NDA Template
INSERT INTO contract_templates (name, category, description, form_schema, base_template, required_tier, is_active)
VALUES (
  'Non-Disclosure Agreement (NDA)',
  'Legal',
  'Mutual or one-way NDA to protect confidential information',
  '[
    {"name": "nda_type", "label": "NDA Type", "type": "select", "options": ["Mutual", "One-Way"], "required": true},
    {"name": "party_name", "label": "Other Party Name", "type": "text", "required": true},
    {"name": "party_address", "label": "Other Party Address", "type": "textarea", "required": true},
    {"name": "purpose", "label": "Purpose of Disclosure", "type": "textarea", "required": true},
    {"name": "effective_date", "label": "Effective Date", "type": "date", "required": true},
    {"name": "duration_years", "label": "Confidentiality Duration (years)", "type": "number", "required": true, "default": 2},
    {"name": "jurisdiction", "label": "Jurisdiction/State", "type": "text", "required": true}
  ]'::jsonb,
  'NDA_TEMPLATE',
  'free',
  true
) ON CONFLICT DO NOTHING;

-- Insert Founders Agreement Template
INSERT INTO contract_templates (name, category, description, form_schema, base_template, required_tier, is_active)
VALUES (
  'Founders Agreement',
  'Business',
  'Agreement between co-founders defining roles, equity, and responsibilities',
  '[
    {"name": "company_name", "label": "Company Name", "type": "text", "required": true},
    {"name": "founder1_name", "label": "Founder 1 Name", "type": "text", "required": true},
    {"name": "founder1_equity", "label": "Founder 1 Equity %", "type": "number", "required": true},
    {"name": "founder2_name", "label": "Founder 2 Name", "type": "text", "required": true},
    {"name": "founder2_equity", "label": "Founder 2 Equity %", "type": "number", "required": true},
    {"name": "vesting_period", "label": "Vesting Period (years)", "type": "number", "required": true, "default": 4},
    {"name": "cliff_period", "label": "Cliff Period (months)", "type": "number", "required": true, "default": 12},
    {"name": "business_purpose", "label": "Business Purpose", "type": "textarea", "required": true}
  ]'::jsonb,
  'FOUNDERS_AGREEMENT_TEMPLATE',
  'pro',
  true
) ON CONFLICT DO NOTHING;

-- Insert Freelancer Agreement Template
INSERT INTO contract_templates (name, category, description, form_schema, base_template, required_tier, is_active)
VALUES (
  'Freelancer Agreement',
  'Employment',
  'Contract for hiring freelancers and independent contractors',
  '[
    {"name": "freelancer_name", "label": "Freelancer Name", "type": "text", "required": true},
    {"name": "freelancer_address", "label": "Freelancer Address", "type": "textarea", "required": true},
    {"name": "scope_of_work", "label": "Scope of Work", "type": "textarea", "required": true},
    {"name": "project_duration", "label": "Project Duration (months)", "type": "number", "required": true},
    {"name": "payment_amount", "label": "Total Payment Amount (₹)", "type": "number", "required": true},
    {"name": "payment_schedule", "label": "Payment Schedule", "type": "select", "options": ["Milestone-based", "Monthly", "Upon Completion"], "required": true},
    {"name": "deliverables", "label": "Key Deliverables", "type": "textarea", "required": true}
  ]'::jsonb,
  'FREELANCER_AGREEMENT_TEMPLATE',
  'free',
  true
) ON CONFLICT DO NOTHING;

-- Insert Vendor Agreement Template
INSERT INTO contract_templates (name, category, description, form_schema, base_template, required_tier, is_active)
VALUES (
  'Vendor Agreement',
  'Business',
  'Agreement with vendors and suppliers for goods or services',
  '[
    {"name": "vendor_name", "label": "Vendor/Supplier Name", "type": "text", "required": true},
    {"name": "vendor_address", "label": "Vendor Address", "type": "textarea", "required": true},
    {"name": "goods_services", "label": "Goods/Services Provided", "type": "textarea", "required": true},
    {"name": "contract_term", "label": "Contract Term (months)", "type": "number", "required": true},
    {"name": "payment_terms", "label": "Payment Terms (days)", "type": "number", "required": true, "default": 30},
    {"name": "pricing", "label": "Pricing Details", "type": "textarea", "required": true},
    {"name": "termination_notice", "label": "Termination Notice (days)", "type": "number", "required": true, "default": 30}
  ]'::jsonb,
  'VENDOR_AGREEMENT_TEMPLATE',
  'free',
  true
) ON CONFLICT DO NOTHING;

-- Insert Service Agreement Template
INSERT INTO contract_templates (name, category, description, form_schema, base_template, required_tier, is_active)
VALUES (
  'Service Agreement',
  'Business',
  'General service agreement for B2B service providers',
  '[
    {"name": "client_name", "label": "Client Name", "type": "text", "required": true},
    {"name": "client_address", "label": "Client Address", "type": "textarea", "required": true},
    {"name": "services_description", "label": "Services Description", "type": "textarea", "required": true},
    {"name": "service_fee", "label": "Service Fee (₹)", "type": "number", "required": true},
    {"name": "billing_cycle", "label": "Billing Cycle", "type": "select", "options": ["Monthly", "Quarterly", "Annually", "One-time"], "required": true},
    {"name": "agreement_start", "label": "Agreement Start Date", "type": "date", "required": true},
    {"name": "agreement_duration", "label": "Initial Term (months)", "type": "number", "required": true}
  ]'::jsonb,
  'SERVICE_AGREEMENT_TEMPLATE',
  'free',
  true
) ON CONFLICT DO NOTHING;

-- Insert Partnership Deed Template
INSERT INTO contract_templates (name, category, description, form_schema, base_template, required_tier, is_active)
VALUES (
  'Partnership Deed',
  'Business',
  'Formal partnership agreement for business partnerships',
  '[
    {"name": "partnership_name", "label": "Partnership Firm Name", "type": "text", "required": true},
    {"name": "partner1_name", "label": "Partner 1 Name", "type": "text", "required": true},
    {"name": "partner1_contribution", "label": "Partner 1 Capital Contribution (₹)", "type": "number", "required": true},
    {"name": "partner2_name", "label": "Partner 2 Name", "type": "text", "required": true},
    {"name": "partner2_contribution", "label": "Partner 2 Capital Contribution (₹)", "type": "number", "required": true},
    {"name": "profit_sharing_ratio", "label": "Profit Sharing Ratio (Partner1:Partner2)", "type": "text", "required": true, "placeholder": "50:50"},
    {"name": "business_nature", "label": "Nature of Business", "type": "textarea", "required": true},
    {"name": "partnership_date", "label": "Partnership Commencement Date", "type": "date", "required": true}
  ]'::jsonb,
  'PARTNERSHIP_DEED_TEMPLATE',
  'pro',
  true
) ON CONFLICT DO NOTHING;

-- Insert Offer Letter Template
INSERT INTO contract_templates (name, category, description, form_schema, base_template, required_tier, is_active)
VALUES (
  'Offer Letter',
  'Employment',
  'Formal job offer letter for new hires',
  '[
    {"name": "candidate_name", "label": "Candidate Name", "type": "text", "required": true},
    {"name": "candidate_address", "label": "Candidate Address", "type": "textarea", "required": true},
    {"name": "position", "label": "Position Offered", "type": "text", "required": true},
    {"name": "joining_date", "label": "Expected Joining Date", "type": "date", "required": true},
    {"name": "annual_ctc", "label": "Annual CTC (₹)", "type": "number", "required": true},
    {"name": "reporting_to", "label": "Reporting Manager", "type": "text", "required": true},
    {"name": "work_location", "label": "Work Location", "type": "text", "required": true},
    {"name": "offer_valid_until", "label": "Offer Valid Until", "type": "date", "required": true}
  ]'::jsonb,
  'OFFER_LETTER_TEMPLATE',
  'free',
  true
) ON CONFLICT DO NOTHING;

-- Insert Consulting Agreement Template
INSERT INTO contract_templates (name, category, description, form_schema, base_template, required_tier, is_active)
VALUES (
  'Consulting Agreement',
  'Business',
  'Agreement for professional consulting services',
  '[
    {"name": "consultant_name", "label": "Consultant Name", "type": "text", "required": true},
    {"name": "consultant_expertise", "label": "Area of Expertise", "type": "text", "required": true},
    {"name": "consulting_scope", "label": "Consulting Scope", "type": "textarea", "required": true},
    {"name": "engagement_duration", "label": "Engagement Duration (months)", "type": "number", "required": true},
    {"name": "consulting_fee", "label": "Consulting Fee (₹)", "type": "number", "required": true},
    {"name": "fee_structure", "label": "Fee Structure", "type": "select", "options": ["Hourly", "Daily", "Monthly Retainer", "Project-based"], "required": true},
    {"name": "hours_per_week", "label": "Expected Hours per Week", "type": "number", "required": false}
  ]'::jsonb,
  'CONSULTING_AGREEMENT_TEMPLATE',
  'pro',
  true
) ON CONFLICT DO NOTHING;

-- Insert Non-Compete Agreement Template
INSERT INTO contract_templates (name, category, description, form_schema, base_template, required_tier, is_active)
VALUES (
  'Non-Compete Agreement',
  'Legal',
  'Agreement restricting competitive activities after employment',
  '[
    {"name": "party_name", "label": "Party Name (Employee/Contractor)", "type": "text", "required": true},
    {"name": "party_address", "label": "Party Address", "type": "textarea", "required": true},
    {"name": "restricted_activities", "label": "Restricted Activities", "type": "textarea", "required": true},
    {"name": "restricted_duration", "label": "Restriction Duration (months)", "type": "number", "required": true},
    {"name": "geographic_scope", "label": "Geographic Scope", "type": "text", "required": true},
    {"name": "effective_from", "label": "Effective From", "type": "date", "required": true},
    {"name": "consideration", "label": "Consideration/Compensation (₹)", "type": "number", "required": false}
  ]'::jsonb,
  'NON_COMPETE_AGREEMENT_TEMPLATE',
  'pro',
  true
) ON CONFLICT DO NOTHING;