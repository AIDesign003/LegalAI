import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import type { ContractTemplate, Contract, FormField } from '../../types/contract';
import { Loader2, Plus, ArrowRight, User, FileText, Calendar, Building2 } from 'lucide-react';
import { generateContract } from '../../lib/openai';

interface ContractFormProps {
  template: ContractTemplate;
  onSubmit: (contract: Contract) => void;
  onCancel: () => void;
}

export default function ContractForm({ template, onSubmit, onCancel }: ContractFormProps) {
  const { user, company, userProfile, refreshProfile } = useAuth();
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFieldChange = (fieldName: string, value: any) => {
    setFormData(prev => ({ ...prev, [fieldName]: value }));
  };

  const canCreateContract = () => {
    if (!userProfile) return false;
    if (userProfile.subscription_tier !== 'free') return true;
    return userProfile.contracts_this_month < 3;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!canCreateContract()) {
      setError('You have reached your monthly contract limit. Upgrade to Pro for unlimited contracts.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const contractTitle = title || `${template.name} - ${new Date().toLocaleDateString()}`;

      const { data: contract, error: contractError } = await (supabase as any)
        .from('contracts')
        .insert({
          user_id: user!.id,
          company_id: company!.id,
          template_id: template.id,
          title: contractTitle,
          status: 'draft',
          form_data: formData as any,
          content: 'Generating contract...',
        } as any)
        .select(`
          *,
          contract_templates(*),
          companies(*)
        `)
        .single();

      if (contractError) throw contractError;

      if (userProfile?.subscription_tier === 'free') {
        await (supabase as any)
          .from('user_profiles')
          .update({ contracts_this_month: userProfile.contracts_this_month + 1 } as any)
          .eq('id', user!.id);

        await refreshProfile();
      }

      let generatedContent = '';
      try {
        generatedContent = await generateContract(template.name, formData);
      } catch (aiErr) {
        console.warn('AI Generation failed, falling back to template:', aiErr);
        generatedContent = await generateContractContentMock(template, formData, company!);
      }

      const { data: updatedContract, error: updateError } = await (supabase as any)
        .from('contracts')
        .update({ content: generatedContent } as any)
        .eq('id', contract.id)
        .select(`
          *,
          contract_templates(*),
          companies(*)
        `)
        .single();

      if (updateError) throw updateError;

      onSubmit(updatedContract as Contract);
    } catch (err: any) {
      setError(err.message || 'Failed to create contract');
    } finally {
      setLoading(false);
    }
  };

  const generateContractContentMock = async (template: ContractTemplate, data: Record<string, any>, company: any): Promise<string> => {
    return `
# ${template.name.toUpperCase()}

**Date:** ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}

## 1. PARTIES

This Agreement is entered into between:

**Party A (Company):**
${company.name}
${company.address}, ${company.city}, ${company.state} - ${company.pincode}
${company.cin ? `CIN: ${company.cin}` : ''}
${company.gstin ? `GSTIN: ${company.gstin}` : ''}

**Party B:**
${data.employee_name || data.freelancer_name || data.consultant_name || data.candidate_name || data.party_name || 'Other Party'}
${data.employee_address || data.freelancer_address || data.party_address || 'Address'}

## 2. DEFINITIONS

In this Agreement, unless the context otherwise requires:
- "Company" refers to ${company.name}
- "Effective Date" means the date of execution of this Agreement
- "Agreement" means this ${template.name} and all schedules attached hereto

## 3. SCOPE AND TERMS

${generateTemplateSpecificContent(template.name, data)}

## 4. PAYMENT TERMS

${generatePaymentTerms(template.name, data)}

## 5. CONFIDENTIALITY

Both parties agree to maintain strict confidentiality regarding all proprietary information, trade secrets, and confidential data exchanged during the term of this Agreement.

## 6. TERMINATION

${generateTerminationClause(template.name, data)}

## 7. DISPUTE RESOLUTION

Any disputes arising out of or in connection with this Agreement shall be resolved through:
1. Mutual discussion and negotiation
2. Mediation by a mutually appointed mediator
3. Arbitration in accordance with the Arbitration and Conciliation Act, 1996

**Jurisdiction:** The courts of ${company.state}, India shall have exclusive jurisdiction over any matters arising from this Agreement.

## 8. GOVERNING LAW

This Agreement shall be governed by and construed in accordance with the laws of India and subject to the exclusive jurisdiction of courts in ${company.state}.

## 9. ENTIRE AGREEMENT

This Agreement constitutes the entire agreement between the parties and supersedes all prior discussions, negotiations, and agreements.

## 10. SIGNATURES

**For ${company.name}:**

Name: ___________________
Title: ___________________
Date: ___________________
Signature: ___________________

**For Party B:**

Name: ___________________
Date: ___________________
Signature: ___________________

---

*This contract was generated using LegalAI. This is not legal advice. Please consult with a qualified attorney before executing this agreement.*
    `.trim();
  };

  const generateTemplateSpecificContent = (templateName: string, data: Record<string, any>): string => {
    switch (templateName) {
      case 'Employment Agreement':
        return `
The Company hereby employs ${data.employee_name} as ${data.position} in the ${data.department} department, commencing from ${data.start_date}.

**Position:** ${data.position}
**Department:** ${data.department}
**Work Location:** ${data.work_location}
**Start Date:** ${data.start_date}
**Working Hours:** ${data.working_hours} hours per week
**Probation Period:** ${data.probation_period} months

**Duties and Responsibilities:**
The Employee shall perform all duties as assigned by the Company and as are customary for the position of ${data.position}.
        `;

      case 'Non-Disclosure Agreement (NDA)':
        return `
**Type:** ${data.nda_type} NDA
**Purpose:** ${data.purpose}
**Effective Date:** ${data.effective_date}
**Duration:** ${data.duration_years} years from the Effective Date

The parties agree not to disclose confidential information shared in connection with ${data.purpose}.
        `;

      case 'Freelancer Agreement':
        return `
The Company engages ${data.freelancer_name} as an independent contractor to provide the following services:

**Scope of Work:**
${data.scope_of_work}

**Key Deliverables:**
${data.deliverables}

**Project Duration:** ${data.project_duration} months
**Payment Schedule:** ${data.payment_schedule}
        `;

      default:
        return 'The parties agree to the terms and conditions as outlined in this Agreement.';
    }
  };

  const generatePaymentTerms = (_templateName: string, data: Record<string, any>): string => {
    if (data.salary) {
      return `The Company shall pay the Employee an annual salary of ₹${data.salary.toLocaleString('en-IN')}, payable in monthly installments.`;
    }
    if (data.payment_amount) {
      return `Total payment of ₹${data.payment_amount.toLocaleString('en-IN')} shall be made as per the agreed ${data.payment_schedule || 'payment schedule'}.`;
    }
    if (data.service_fee) {
      return `Service fee of ₹${data.service_fee.toLocaleString('en-IN')} shall be billed ${data.billing_cycle || 'as agreed'}.`;
    }
    return 'Payment terms as mutually agreed between the parties.';
  };

  const generateTerminationClause = (_templateName: string, data: Record<string, any>): string => {
    const noticePeriod = data.notice_period || data.termination_notice || 30;
    return `Either party may terminate this Agreement by providing ${noticePeriod} days written notice to the other party. Upon termination, all obligations shall cease except those that expressly survive termination.`;
  };

  const renderFormField = (field: FormField) => {
    const value = formData[field.name] || field.default || '';

    switch (field.type) {
      case 'textarea':
        return (
          <textarea
            id={field.name}
            value={value}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            required={field.required}
            className="w-full sloth-input min-h-[120px] py-4"
            placeholder={field.placeholder}
          />
        );

      case 'select':
        return (
          <select
            id={field.name}
            value={value}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            required={field.required}
            className="w-full sloth-input appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236B7280%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-[length:20px_20px] bg-no-repeat bg-[right_16px_center]"
          >
            <option value="">Select {field.label}</option>
            {field.options?.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        );

      case 'number':
        return (
          <input
            id={field.name}
            type="number"
            value={value}
            onChange={(e) => handleFieldChange(field.name, Number(e.target.value))}
            required={field.required}
            className="w-full sloth-input"
            placeholder={field.placeholder}
          />
        );

      case 'date':
        return (
          <input
            id={field.name}
            type="date"
            value={value}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            required={field.required}
            className="w-full sloth-input"
          />
        );

      default:
        return (
          <input
            id={field.name}
            type="text"
            value={value}
            onChange={(e) => handleFieldChange(field.name, e.target.value)}
            required={field.required}
            className="w-full sloth-input"
            placeholder={field.placeholder}
          />
        );
    }
  };

  return (
    <div className="sloth-card max-w-4xl mx-auto p-12 bg-sloth-surface border-none shadow-2xl relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-sloth-primary/5 rounded-full -mr-32 -mt-32 blur-3xl" />
      
      <div className="relative z-10 mb-12">
        <div className="w-16 h-16 bg-sloth-primary/10 rounded-2xl flex items-center justify-center mb-6">
           <FileText className="w-8 h-8 text-sloth-primary" />
        </div>
        <h2 className="sloth-heading-xl mb-3">{template.name}</h2>
        <p className="sloth-body-muted text-lg max-w-2xl">{template.description}</p>
      </div>

      {!canCreateContract() && (
        <div className="mb-8 p-4 bg-orange-50 border border-orange-200 rounded-2xl flex items-center gap-4">
          <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
             <Plus className="w-5 h-5 text-orange-600 rotate-45" />
          </div>
          <p className="text-orange-800 font-bold">
            You've reached your free tier limit. Upgrade to Pro for unlimited contracts.
          </p>
        </div>
      )}

      {error && (
        <div className="mb-8 p-4 bg-red-50 border border-red-100 text-red-700 rounded-2xl font-bold flex items-center gap-3">
          <FileText className="w-5 h-5" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-10 relative z-10">
        <div className="space-y-4">
          <label htmlFor="title" className="sloth-label flex items-center gap-2">
            <Plus className="w-4 h-4 text-sloth-primary" />
            Contract Title
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full sloth-input h-14"
            placeholder={`${template.name} - ${new Date().toLocaleDateString()}`}
          />
          <p className="sloth-caption">A descriptive title helps you find this draft later.</p>
        </div>

        <div className="pt-6 border-t border-sloth-border-subtle">
          <div className="flex items-center gap-3 mb-8">
             <div className="w-8 h-8 rounded-full bg-sloth-bg flex items-center justify-center text-sloth-primary font-bold text-sm">2</div>
             <h3 className="sloth-heading-md m-0">Dynamic Parameters</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {template.form_schema.map((field) => (
              <div key={field.name} className={field.type === 'textarea' ? 'md:col-span-2 space-y-3' : 'space-y-3'}>
                <label htmlFor={field.name} className="sloth-label flex items-center gap-2 text-sloth-text-secondary">
                  {field.name.includes('name') ? <User className="w-4 h-4" /> : 
                   field.name.includes('date') ? <Calendar className="w-4 h-4" /> :
                   field.name.includes('company') ? <Building2 className="w-4 h-4" /> :
                   <Plus className="w-4 h-4 text-sloth-primary/50" />}
                  {field.label} {field.required && <span className="text-sloth-error">*</span>}
                </label>
                {renderFormField(field)}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-10 border-t border-sloth-border-subtle">
          <button
            type="button"
            onClick={onCancel}
            className="sloth-btn sloth-btn-secondary h-14 px-8 flex-1"
          >
            Cancel Drafting
          </button>
          <button
            type="submit"
            disabled={loading || !canCreateContract()}
            className="sloth-btn sloth-btn-primary h-14 px-10 flex-[2] relative overflow-hidden group"
          >
            {loading ? (
              <Loader2 className="w-6 h-6 animate-spin text-white" />
            ) : (
              <>
                <span className="relative z-10 flex items-center gap-2">
                  Initialize AI Drafting <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
