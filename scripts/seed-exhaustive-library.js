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

const clauses = [
  {
    title: 'Confidentiality Obligations - Standard',
    content: 'The Receiving Party agrees to hold and maintain the Confidential Information in strict confidence and shall not disclose such Confidential Information to any third parties without the prior written consent of the Disclosing Party.\n\nThe Receiving Party shall use the same degree of care to protect the Confidential Information as it uses to protect its own confidential information of a similar nature, but in no event less than reasonable care.\n\nThe Receiving Party may only use the Confidential Information for the Purpose and for no other purpose whatsoever.',
    category: 'Confidentiality',
    subcategory: 'Non-Disclosure',
    jurisdiction: 'India',
    description: 'Standard confidentiality obligations requiring the receiving party to maintain strict confidentiality of disclosed information.',
    tags: ['NDA', 'Confidentiality', 'Standard', 'India'],
    version: '1.5',
    usage_count: 247,
    rating: 4.8,
    is_required: true,
    risk_level: 'low',
    approved_by: 'Legal Team',
    is_favorite: true
  },
  {
    title: 'Mutual Non-Disclosure Agreement (MNDA) Core',
    content: 'Both parties agree to treat all information obtained from the other party as strictly confidential. Neither party shall disclose the other\'s confidential information to any third party without express written consent. Confidential information remains the sole property of the disclosing party.',
    category: 'Confidentiality',
    subcategory: 'Mutual NDA',
    jurisdiction: 'India',
    description: 'Core mutual non-disclosure clause for two-way information sharing.',
    tags: ['MNDA', 'Confidentiality', 'Mutual'],
    version: '2.0',
    usage_count: 412,
    rating: 4.9,
    is_required: true,
    risk_level: 'low',
    approved_by: 'Legal Department',
    is_favorite: false
  },
  {
    title: 'Exceptions to Confidential Information',
    content: 'Confidential Information shall not include information that: (a) is or becomes publicly known through no wrongful act of the Receiving Party; (b) was already known to the Receiving Party prior to disclosure without an obligation of confidentiality; (c) is independently developed by the Receiving Party without reference to or reliance upon the Disclosing Party\'s Confidential Information; or (d) is rightfully received by the Receiving Party from a third party without restriction on disclosure.',
    category: 'Confidentiality',
    subcategory: 'Exceptions',
    jurisdiction: 'Global',
    description: 'Standard carve-outs defining what is not considered confidential information.',
    tags: ['Exceptions', 'Confidentiality', 'Carve-Outs'],
    version: '1.2',
    usage_count: 380,
    rating: 4.7,
    is_required: false,
    risk_level: 'low',
    approved_by: 'Corporate Counsel',
    is_favorite: true
  },
  {
    title: 'Limitation of Liability - Cap Based',
    content: 'IN NO EVENT SHALL EITHER PARTY\'S AGGREGATE LIABILITY ARISING OUT OF OR RELATED TO THIS AGREEMENT, WHETHER ARISING OUT OF OR RELATED TO BREACH OF CONTRACT, TORT (INCLUDING NEGLIGENCE) OR OTHERWISE, EXCEED THE TOTAL AMOUNTS PAID OR PAYABLE TO THE SERVICE PROVIDER UNDER THIS AGREEMENT IN THE TWELVE (12) MONTH PERIOD PRECEDING THE EVENT GIVING RISE TO THE CLAIM.\n\nThis limitation shall not apply to: (a) liability for fraud or willful misconduct; (b) death or bodily injury; (c) breach of confidentiality obligations; or (d) intellectual property infringement.',
    category: 'Liability',
    subcategory: 'Limitation',
    jurisdiction: 'India',
    description: 'Caps aggregate liability at amounts paid in the preceding 12 months, with standard exceptions for certain types of claims.',
    tags: ['Liability', 'Cap', 'Commercial', 'Standard'],
    version: '2.1',
    usage_count: 512,
    rating: 4.6,
    is_required: false,
    risk_level: 'medium',
    approved_by: 'Risk Management',
    is_favorite: true
  },
  {
    title: 'Exclusion of Indirect Damages',
    content: 'Neither party shall be liable to the other for any indirect, incidental, consequential, special, reliance, or punitive damages or lost or imputed profits or royalties, lost data, or cost of procurement of substitute goods or services, whether liability is asserted in contract, tort (including negligence and strict product liability), indemnity, or contribution, and irrespective of whether that party has been advised of the possibility of any such loss or damage.',
    category: 'Liability',
    subcategory: 'Exclusions',
    jurisdiction: 'India',
    description: 'Mutual exclusion of indirect, consequential, and special damages.',
    tags: ['Damages', 'Liability', 'Indirect'],
    version: '1.4',
    usage_count: 450,
    rating: 4.8,
    is_required: false,
    risk_level: 'medium',
    approved_by: 'Legal Department',
    is_favorite: false
  },
  {
    title: 'Termination for Convenience',
    content: 'Either party may terminate this Agreement for convenience upon providing thirty (30) days\' prior written notice to the other party.\n\nUpon termination for convenience:\n(a) All outstanding payments for services rendered prior to the termination date shall become immediately due and payable;\n(b) Each party shall return or destroy all Confidential Information of the other party;\n(c) The Surviving Sections shall survive termination.\n\nNo termination fee or penalty shall apply for termination for convenience.',
    category: 'Termination',
    subcategory: 'Convenience',
    jurisdiction: 'India',
    description: 'Allows either party to terminate the agreement without cause by providing a specified notice period.',
    tags: ['Termination', 'Convenience', 'Flexible', 'Commercial'],
    version: '1.5',
    usage_count: 320,
    rating: 4.5,
    is_required: false,
    risk_level: 'medium',
    approved_by: 'Commercial Counsel',
    is_favorite: true
  },
  {
    title: 'Termination for Cause (Material Breach)',
    content: 'Either party may terminate this Agreement immediately upon written notice if the other party materially breaches any of its obligations hereunder and fails to cure such breach within thirty (30) days following receipt of written notice describing the breach in reasonable detail.',
    category: 'Termination',
    subcategory: 'Cause',
    jurisdiction: 'India',
    description: 'Standard termination for cause provision with a 30-day cure period.',
    tags: ['Termination', 'Breach', 'Cure Period'],
    version: '1.1',
    usage_count: 580,
    rating: 4.9,
    is_required: true,
    risk_level: 'low',
    approved_by: 'Litigation Team',
    is_favorite: false
  },
  {
    title: 'Intellectual Property - Work for Hire',
    content: 'All Work Product created by the Service Provider under this Agreement shall be deemed "work made for hire" as defined under the Indian Copyright Act, 1957, and all rights, title, and interest in and to such Work Product shall vest exclusively with the Client upon creation.\n\n"Work Product" means all deliverables, documents, materials, inventions, discoveries, improvements, ideas, know-how, and other intellectual property created, developed, or conceived by the Service Provider in the course of performing services under this Agreement.\n\nThe Service Provider hereby assigns, transfers, and conveys to the Client all right, title, and interest in and to the Work Product, including all intellectual property rights therein.',
    category: 'Intellectual Property',
    subcategory: 'Ownership',
    jurisdiction: 'India',
    description: 'Establishes that all work product created under the agreement is owned by the client as work for hire.',
    tags: ['IP', 'Ownership', 'Work for Hire', 'Copyright'],
    version: '2.0',
    usage_count: 410,
    rating: 4.9,
    is_required: true,
    risk_level: 'low',
    approved_by: 'IP Counsel',
    is_favorite: true
  },
  {
    title: 'License to Pre-Existing IP',
    content: 'The Service Provider retains all right, title, and interest in its pre-existing intellectual property ("Background IP"). To the extent any Background IP is embedded or incorporated into the Work Product, the Service Provider grants the Client a non-exclusive, worldwide, royalty-free, perpetual, and irrevocable license to use, reproduce, modify, and distribute such Background IP solely in connection with the Client\'s use of the Work Product.',
    category: 'Intellectual Property',
    subcategory: 'License',
    jurisdiction: 'India',
    description: 'Grants client a license to use service provider\'s background IP embedded in deliverables.',
    tags: ['IP', 'License', 'Background IP'],
    version: '1.3',
    usage_count: 275,
    rating: 4.7,
    is_required: false,
    risk_level: 'medium',
    approved_by: 'IP Counsel',
    is_favorite: false
  },
  {
    title: 'Indemnification - Mutual',
    content: 'Each party ("Indemnifying Party") shall indemnify, defend, and hold harmless the other party and its affiliates, officers, directors, employees, and agents ("Indemnified Parties") from and against any and all claims, damages, losses, liabilities, costs, and expenses (including reasonable attorneys\' fees) arising out of or relating to:\n\n(a) Any material breach of this Agreement by the Indemnifying Party;\n(b) Any gross negligence or willful misconduct of the Indemnifying Party;\n(c) Any violation of applicable laws by the Indemnifying Party;\n(d) Any third-party claims alleging that the Indemnifying Party\'s products, services, or intellectual property infringe upon a third party\'s rights.',
    category: 'Indemnification',
    subcategory: 'Mutual',
    jurisdiction: 'India',
    description: 'Mutual indemnification obligations covering material breaches, gross negligence, law violations, and IP claims.',
    tags: ['Indemnification', 'Mutual', 'Protection', 'Commercial'],
    version: '2.2',
    usage_count: 360,
    rating: 4.6,
    is_required: false,
    risk_level: 'high',
    approved_by: 'Legal Department',
    is_favorite: true
  },
  {
    title: 'Governing Law and Jurisdiction - Delhi',
    content: 'This Agreement shall be governed by and construed in accordance with the laws of India, without regard to its conflict of laws principles.\n\nThe parties hereby submit to the exclusive jurisdiction of the courts of New Delhi, India, for the resolution of any disputes arising out of or relating to this Agreement.\n\nEach party irrevocably waives any objection it may have to the venue of any such proceeding and any claim that such proceeding has been brought in an inconvenient forum.',
    category: 'Governing Law',
    subcategory: 'Jurisdiction',
    jurisdiction: 'India',
    description: 'Establishes Indian law as governing law and specifies New Delhi for exclusive jurisdiction.',
    tags: ['Governing Law', 'Jurisdiction', 'India', 'Delhi'],
    version: '1.6',
    usage_count: 650,
    rating: 4.8,
    is_required: true,
    risk_level: 'low',
    approved_by: 'Litigation Team',
    is_favorite: true
  },
  {
    title: 'Dispute Resolution - Arbitration',
    content: 'Any dispute, controversy, or claim arising out of or relating to this Agreement, or the breach, termination, or invalidity thereof, shall be settled by arbitration in accordance with the Arbitration and Conciliation Act, 1996. The arbitration shall be conducted by a sole arbitrator appointed mutually by the Parties. The seat and venue of the arbitration shall be Mumbai, India. The language of the arbitration shall be English. The award of the arbitrator shall be final and binding upon the Parties.',
    category: 'Dispute Resolution',
    subcategory: 'Arbitration',
    jurisdiction: 'India',
    description: 'Standard arbitration clause under the Arbitration and Conciliation Act, seating in Mumbai.',
    tags: ['Arbitration', 'Dispute Resolution', 'Mumbai'],
    version: '1.4',
    usage_count: 310,
    rating: 4.7,
    is_required: false,
    risk_level: 'low',
    approved_by: 'Litigation Team',
    is_favorite: false
  },
  {
    title: 'Force Majeure',
    content: 'Neither party shall be liable for any failure or delay in performing its obligations under this Agreement to the extent such failure or delay is caused by a Force Majeure Event.\n\n"Force Majeure Event" means any event beyond the reasonable control of a party, including but not limited to: acts of God, natural disasters, war, terrorism, civil unrest, government actions, epidemics, pandemics, strikes, lockouts, labor disputes, or failures of public utilities or common carriers.\n\nThe affected party shall promptly notify the other party of the Force Majeure Event and shall use commercially reasonable efforts to mitigate its effects. If a Force Majeure Event continues for more than thirty (30) days, either party may terminate this Agreement upon written notice.',
    category: 'General',
    subcategory: 'Force Majeure',
    jurisdiction: 'Global',
    description: 'Excuses performance obligations during events beyond reasonable control, with termination rights for extended events.',
    tags: ['Force Majeure', 'Excusable Delay', 'Risk Allocation'],
    version: '1.7',
    usage_count: 480,
    rating: 4.4,
    is_required: false,
    risk_level: 'medium',
    approved_by: 'Contract Operations',
    is_favorite: false
  },
  {
    title: 'Data Protection and Privacy - DPDP Act Compliant',
    content: 'The parties acknowledge that in connection with this Agreement, they may process Personal Data. Each party agrees to comply fully with the Digital Personal Data Protection Act, 2023 (DPDP Act) and any other applicable data protection laws. Each party shall:\n(a) Process Personal Data only for the purposes specified in this Agreement and lawful purposes;\n(b) Implement appropriate technical and organizational measures to protect Personal Data against unauthorized or unlawful processing and accidental loss, destruction, or damage;\n(c) Ensure any data processors engaged comply with similar obligations;\n(d) Notify the other party without undue delay in the event of a personal data breach.',
    category: 'Data Protection',
    subcategory: 'Privacy',
    jurisdiction: 'India',
    description: 'Comprehensive data protection obligations compliant with the Indian DPDP Act 2023.',
    tags: ['Data Protection', 'Privacy', 'DPDP', 'Compliance'],
    version: '3.0',
    usage_count: 220,
    rating: 4.9,
    is_required: true,
    risk_level: 'high',
    approved_by: 'Privacy Officer',
    is_favorite: true
  },
  {
    title: 'Severability',
    content: 'If any provision of this Agreement is held to be invalid, illegal, or unenforceable by any court of competent jurisdiction, such provision shall be severed from the Agreement, and the remaining provisions shall remain in full force and effect to the maximum extent permitted by law. The parties agree to negotiate in good faith a valid and enforceable substitute provision that most closely reflects the original intent of the severed provision.',
    category: 'General',
    subcategory: 'Severability',
    jurisdiction: 'Global',
    description: 'Standard severability clause preserving the rest of the contract if one part is deemed invalid.',
    tags: ['Severability', 'Boilerplate', 'Standard'],
    version: '1.1',
    usage_count: 850,
    rating: 4.5,
    is_required: true,
    risk_level: 'low',
    approved_by: 'Legal Department',
    is_favorite: false
  },
  {
    title: 'Entire Agreement',
    content: 'This Agreement, together with any Exhibits and Schedules attached hereto, constitutes the entire agreement between the parties with respect to the subject matter hereof and supersedes all prior and contemporaneous agreements, understandings, negotiations, and discussions, whether oral or written, of the parties with respect to such subject matter.',
    category: 'General',
    subcategory: 'Entire Agreement',
    jurisdiction: 'Global',
    description: 'Integration clause making this the exhaustively complete agreement between parties.',
    tags: ['Entire Agreement', 'Boilerplate', 'Integration'],
    version: '1.1',
    usage_count: 810,
    rating: 4.6,
    is_required: true,
    risk_level: 'low',
    approved_by: 'Legal Department',
    is_favorite: false
  },
  {
    title: 'Assignment',
    content: 'Neither party may assign, delegate, or otherwise transfer this Agreement or any of its rights or obligations hereunder, in whole or in part, without the prior written consent of the other party; provided, however, that either party may assign this Agreement without such consent to a successor in interest in connection with a merger, acquisition, corporate reorganization, or sale of all or substantially all of its assets. Any attempted assignment, delegation, or transfer in violation of this section shall be null and void.',
    category: 'General',
    subcategory: 'Assignment',
    jurisdiction: 'Global',
    description: 'Prevents assignment without consent, with a standard carve-out for M&A activities.',
    tags: ['Assignment', 'Transfer', 'M&A'],
    version: '1.3',
    usage_count: 420,
    rating: 4.7,
    is_required: true,
    risk_level: 'medium',
    approved_by: 'Corporate Counsel',
    is_favorite: false
  },
  {
    title: 'Payment Terms - 30 Days',
    content: 'The Client shall pay undisputed undisputed invoices within thirty (30) days of receipt of a valid and accurate invoice from the Service Provider. Payments shall be made via electronic funds transfer to the bank account designated by the Service Provider. Any undisputed amounts not paid when due shall accrue interest at a rate of 1.5% per month or the highest rate permitted by applicable law, whichever is less.',
    category: 'Payment',
    subcategory: 'Terms',
    jurisdiction: 'Global',
    description: 'Standard NET 30 payment terms with late fee penalty.',
    tags: ['Payment', 'Invoicing', 'Net 30', 'Commercial'],
    version: '1.2',
    usage_count: 550,
    rating: 4.4,
    is_required: true,
    risk_level: 'low',
    approved_by: 'Finance',
    is_favorite: true
  },
  {
    title: 'Non-Solicitation of Employees',
    content: 'During the term of this Agreement and for a period of twelve (12) months thereafter, neither party shall, directly or indirectly, solicit for employment, hire, or engage as an independent contractor any employee or contractor of the other party who was materially involved in the performance or receipt of services under this Agreement, without the prior written consent of the other party.',
    category: 'Restrictions',
    subcategory: 'Non-Solicitation',
    jurisdiction: 'India',
    description: 'Mutual 12-month non-solicitation of employees involved in the agreement.',
    tags: ['Non-Solicit', 'Employment', 'Restrictions'],
    version: '1.4',
    usage_count: 390,
    rating: 4.6,
    is_required: false,
    risk_level: 'medium',
    approved_by: 'HR & Legal',
    is_favorite: false
  },
  {
    title: 'Waiver',
    content: 'No waiver of any term, provision, or condition of this Agreement, whether by conduct or otherwise, in any one or more instances, shall be deemed to be, or shall constitute, a waiver of any other term, provision, or condition hereof, whether or not similar, nor shall such waiver constitute a continuing waiver of any such term, provision, or condition. No waiver shall be binding unless executed in writing by the party making the waiver.',
    category: 'General',
    subcategory: 'Waiver',
    jurisdiction: 'Global',
    description: 'Standard boilerplate stating that failure to enforce a right does not waive that right.',
    tags: ['Waiver', 'Boilerplate', 'Standard'],
    version: '1.0',
    usage_count: 730,
    rating: 4.3,
    is_required: true,
    risk_level: 'low',
    approved_by: 'Legal Department',
    is_favorite: false
  }
];

const templateSchemas = {
  nda: [
    { id: 'party1_name', label: 'Disclosing Party Name', type: 'text', required: true, placeholder: 'e.g., Acme Corp' },
    { id: 'party2_name', label: 'Receiving Party Name', type: 'text', required: true, placeholder: 'e.g., Globex Inc' },
    { id: 'effective_date', label: 'Effective Date', type: 'date', required: true },
    { id: 'purpose', label: 'Purpose of Disclosure', type: 'text', required: true, placeholder: 'e.g., Evaluating a potential business relationship' },
    { id: 'duration', label: 'Duration of Confidentiality (Years)', type: 'number', required: true, placeholder: 'e.g., 3' }
  ],
  employment: [
    { id: 'company_name', label: 'Company Name', type: 'text', required: true },
    { id: 'employee_name', label: 'Employee Name', type: 'text', required: true },
    { id: 'job_title', label: 'Job Title', type: 'text', required: true },
    { id: 'start_date', label: 'Start Date', type: 'date', required: true },
    { id: 'salary', label: 'Annual Salary (INR)', type: 'number', required: true },
    { id: 'reporting_manager', label: 'Reporting Manager Title', type: 'text', required: true }
  ],
  services: [
    { id: 'client_name', label: 'Client Name', type: 'text', required: true },
    { id: 'provider_name', label: 'Service Provider Name', type: 'text', required: true },
    { id: 'services_desc', label: 'Description of Services', type: 'text', required: true, placeholder: 'Brief description of services to be provided' },
    { id: 'fee_amount', label: 'Total Fee Amount', type: 'number', required: true },
    { id: 'payment_terms', label: 'Payment Terms', type: 'select', required: true, options: ['Net 15', 'Net 30', 'Net 45', 'Net 60'] }
  ],
  lease: [
    { id: 'landlord_name', label: 'Landlord Name', type: 'text', required: true },
    { id: 'tenant_name', label: 'Tenant Name', type: 'text', required: true },
    { id: 'property_address', label: 'Property Address', type: 'text', required: true },
    { id: 'lease_start', label: 'Lease Start Date', type: 'date', required: true },
    { id: 'lease_end', label: 'Lease End Date', type: 'date', required: true },
    { id: 'monthly_rent', label: 'Monthly Rent Amount', type: 'number', required: true }
  ],
  saas: [
    { id: 'provider_name', label: 'SaaS Provider', type: 'text', required: true },
    { id: 'customer_name', label: 'Customer Name', type: 'text', required: true },
    { id: 'software_name', label: 'Software Name', type: 'text', required: true },
    { id: 'user_limit', label: 'Maximum Authorized Users', type: 'number', required: true },
    { id: 'subscription_fee', label: 'Annual Subscription Fee', type: 'number', required: true },
    { id: 'sla_uptime', label: 'SLA Uptime Percentage', type: 'text', required: true, placeholder: 'e.g., 99.9%' }
  ]
};

const templates = [
  {
    name: 'Standard Mutual Non-Disclosure Agreement',
    category: 'Confidentiality',
    description: 'A balanced, mutual NDA protecting the confidential information of both parties during discussions of a potential business relationship.',
    required_tier: 'free',
    form_schema: templateSchemas.nda,
    base_template: 'This Mutual Non-Disclosure Agreement is entered into on the {{effective_date}} between {{party1_name}} and {{party2_name}} for the purpose of {{purpose}}.\n\n[Mutual NDA Clause]\n[Exceptions Clause]\n[Term Clause: {{duration}} years]\n[Governing Law]',
    is_active: true
  },
  {
    name: 'Employment Agreement (Full-Time)',
    category: 'Employment',
    description: 'Comprehensive employment agreement for full-time hires in India, including standard probation, non-compete, and confidentiality clauses.',
    required_tier: 'free',
    form_schema: templateSchemas.employment,
    base_template: 'Employment Agreement between {{company_name}} and {{employee_name}}.\nPosition: {{job_title}} reporting to {{reporting_manager}}.\nStart Date: {{start_date}}\nCompensation: INR {{salary}} per annum.\n\n[Duties Clause]\n[Confidentiality Clause]\n[Termination Clause]\n[Governing Law]',
    is_active: true
  },
  {
    name: 'Master Service Agreement (MSA)',
    category: 'Commercial',
    description: 'A comprehensive Master Service Agreement for B2B consulting or professional services. Outlines broad terms covering multiple future Statements of Work (SOWs).',
    required_tier: 'pro',
    form_schema: templateSchemas.services,
    base_template: 'Master Service Agreement between {{client_name}} and {{provider_name}}.\n\n[Services Scope]\n[Payment Terms: {{payment_terms}}]\n[Liability and Indemnification]\n[Intellectual Property Ownership]\n[Termination]',
    is_active: true
  },
  {
    name: 'Commercial Lease Agreement',
    category: 'Real Estate',
    description: 'Standard lease agreement for commercial office space. Includes terms on rent, maintenance, deposit, and permissible property use.',
    required_tier: 'free',
    form_schema: templateSchemas.lease,
    base_template: 'Commercial Lease between {{landlord_name}} and {{tenant_name}} for the property located at {{property_address}}.\nTerm: {{lease_start}} to {{lease_end}}.\nRent: {{monthly_rent}} per month.\n\n[Maintenance Clause]\n[Default Clause]\n[Insurance Clause]',
    is_active: true
  },
  {
    name: 'Software as a Service (SaaS) Agreement',
    category: 'Technology',
    description: 'B2B subscription agreement for accessing cloud-based software. Includes Service Level Agreements (SLAs), data security, and acceptable use policies.',
    required_tier: 'pro',
    form_schema: templateSchemas.saas,
    base_template: 'SaaS Agreement for {{software_name}} between {{provider_name}} and {{customer_name}}.\nFee: {{subscription_fee}} annually for up to {{user_limit}} users.\nSLA: {{sla_uptime}} uptime guarantee.\n\n[License Grant]\n[Data Privacy (DPDP)]\n[Limitations of Liability]\n[Support & Maintenance]',
    is_active: true
  },
  {
    name: 'Freelance Independent Contractor Agreement',
    category: 'Employment',
    description: 'Agreement for hiring individual freelancers. Clearly establishes independent contractor status and assigns IP rights to the client.',
    required_tier: 'free',
    form_schema: templateSchemas.services,
    base_template: 'Independent Contractor Agreement between {{client_name}} and {{provider_name}}.\n\n[Scope of Work: {{services_desc}}]\n[Compensation: {{fee_amount}}]\n[Independent Contractor Status Clause]\n[Work for Hire IP Clause]',
    is_active: true
  },
  {
    name: 'Software Development Agreement',
    category: 'Technology',
    description: 'Contract for custom software development. Details milestones, acceptance testing, IP transfer, and bug-fixing periods.',
    required_tier: 'enterprise',
    form_schema: templateSchemas.services,
    base_template: 'Software Development Agreement between {{client_name}} and {{provider_name}}.\nProject: {{services_desc}}.\n\n[Milestones & Acceptance]\n[IP Transfer - Work for Hire]\n[Warranty & Support]\n[Limitation of Liability]',
    is_active: true
  },
  {
    name: 'One-Way Non-Disclosure Agreement',
    category: 'Confidentiality',
    description: 'Pro-discloser NDA used when only one party is sharing confidential information (e.g., pitching an idea to an investor).',
    required_tier: 'free',
    form_schema: templateSchemas.nda,
    base_template: 'Unilateral NDA. {{party1_name}} (Discloser) and {{party2_name}} (Recipient).\n\n[Strict Confidentiality Clause]\n[No License Granted]\n[Return of Materials]\n[Governing Law]',
    is_active: true
  },
  {
    name: 'Website Terms of Service & Privacy Policy Bundle',
    category: 'Technology',
    description: 'Standard, DPDP-compliant legal bundle for SaaS websites or e-commerce platforms. Covers user conduct, account termination, and data handling.',
    required_tier: 'pro',
    form_schema: templateSchemas.saas,
    base_template: 'Terms of Service for {{software_name}} provided by {{provider_name}}.\n\n[Acceptable Use Policy]\n[Account Termination]\n[Privacy Notice (DPDP Compliant)]\n[Disclaimers]',
    is_active: true
  },
  {
    name: 'Joint Venture/Partnership Agreement',
    category: 'Corporate',
    description: 'Complex agreement detailing profit sharing, decision making, capital contributions, and exit strategies for a joint business venture.',
    required_tier: 'enterprise',
    form_schema: templateSchemas.services,
    base_template: 'Joint Venture Agreement between {{client_name}} and {{provider_name}}.\n\n[Capital Contributions]\n[Profit Sharing]\n[Management & Voting]\n[Exit / Buy-Sell Provisions]\n[Dispute Resolution (Arbitration)]',
    is_active: true
  }
];

async function seedDatabase() {
  console.log('Starting exhaustive database seed...');

  try {
    // 1. Seed Clauses
    console.log('Seeding clauses...');
    const { data: dbClauses, error: clausesError } = await supabase
      .from('clauses')
      .upsert(
        clauses.map(c => ({ ...c, created_at: new Date().toISOString() })),
        { onConflict: 'title' }
      );
    
    if (clausesError) {
      console.error('Error inserting clauses:', clausesError.message);
    } else {
      console.log(`Successfully seeded ${clauses.length} clauses.`);
    }

    // 2. Seed Templates
    console.log('\nSeeding contract templates...');
    const { data: dbTemplates, error: templatesError } = await supabase
      .from('contract_templates')
      .upsert(
        templates.map(t => ({ ...t, created_at: new Date().toISOString() })),
        { onConflict: 'name' }
      );

    if (templatesError) {
      console.error('Error inserting templates:', templatesError.message);
    } else {
      console.log(`Successfully seeded ${templates.length} contract templates.`);
    }

    console.log('\n✅ Database seeding completed successfully!');
  } catch (error) {
    console.error('\n❌ Unexpected error during seeding:', error);
  }
}

seedDatabase();
