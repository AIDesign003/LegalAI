-- Add unique constraint to contract_templates name for upserting
ALTER TABLE contract_templates
ADD CONSTRAINT contract_templates_name_key UNIQUE (name);