# LegalAI Platform - Product Architecture & Planning Document

## 1. Information Architecture

```
LegalAI Platform
│
├── Public Pages
│   ├── Landing Page
│   ├── Pricing Page
│   ├── Features Page
│   └── Login/Signup
│
├── Authenticated Area
│   ├── Dashboard (Home)
│   │   ├── Contract List
│   │   ├── Quick Actions
│   │   └── Usage Stats
│   │
│   ├── Contract Creation Flow
│   │   ├── Template Selection
│   │   ├── Smart Form Input
│   │   ├── AI Generation
│   │   ├── Contract Editor
│   │   └── Export Options
│   │
│   ├── Contract Management
│   │   ├── View Contract
│   │   ├── Edit Contract
│   │   ├── Version History
│   │   └── Download/Share
│   │
│   └── Settings
│       ├── Company Profile
│       ├── Subscription Management
│       └── Account Settings
```

## 2. Page Structure

### 2.1 Public Pages

#### Landing Page (/)
- Hero section with value proposition
- Key features showcase
- Template gallery preview
- Pricing tiers
- Trust signals
- CTA: "Start Creating Contracts"

#### Pricing (/pricing)
- Free tier (3 contracts/month, watermark)
- Pro tier (₹999/month)
- Enterprise tier (Custom)
- Feature comparison table

#### Login/Signup (/auth)
- Email + Password form
- Google OAuth button
- Toggle between login/signup

### 2.2 Authenticated Pages

#### Dashboard (/dashboard)
- Header: Company name, user menu
- Main CTA: "Create New Contract" button
- Contract list table:
  - Contract name
  - Template type
  - Status (Draft/Finalized)
  - Last modified
  - Actions (Edit, Download, Delete)
- Usage indicator (Free tier)
- Quick stats card

#### Template Selection (/create/select-template)
- Grid of template cards
- Categories: Employment, Business, Legal
- Search/filter functionality
- Template preview on hover

#### Contract Form (/create/form/:templateId)
- Step indicator
- Dynamic form fields based on template
- Field validation
- "Previous" / "Generate Contract" buttons
- Form auto-save

#### Contract Editor (/create/edit/:contractId)
- Split view: Editor + Preview
- Toolbar with:
  - AI clause suggestions
  - Clause tone modifiers
  - Risk highlights
  - Version history
- Section navigation
- Export options

#### Contract View (/contracts/:contractId)
- Read-only formatted view
- Download buttons (PDF, DOC)
- Edit button
- Share options
- Version history sidebar

#### Company Profile (/settings/company)
- Company details form
- Logo upload
- Default signing authority
- Save button

## 3. Component Structure

```
src/
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── SignupForm.tsx
│   │   ├── GoogleAuthButton.tsx
│   │   └── ProtectedRoute.tsx
│   │
│   ├── dashboard/
│   │   ├── DashboardHeader.tsx
│   │   ├── ContractList.tsx
│   │   ├── ContractCard.tsx
│   │   ├── UsageIndicator.tsx
│   │   └── QuickStats.tsx
│   │
│   ├── contracts/
│   │   ├── TemplateGrid.tsx
│   │   ├── TemplateCard.tsx
│   │   ├── ContractForm.tsx
│   │   ├── DynamicFormField.tsx
│   │   ├── ContractEditor.tsx
│   │   ├── ClauseEditor.tsx
│   │   ├── AIAssistant.tsx
│   │   ├── ContractPreview.tsx
│   │   └── ExportMenu.tsx
│   │
│   ├── settings/
│   │   ├── CompanyProfileForm.tsx
│   │   └── SubscriptionCard.tsx
│   │
│   └── common/
│       ├── Navbar.tsx
│       ├── Sidebar.tsx
│       ├── Button.tsx
│       ├── Modal.tsx
│       ├── Toast.tsx
│       └── Loading.tsx
│
├── lib/
│   ├── supabase.ts
│   ├── ai/
│   │   ├── openai.ts
│   │   ├── contractGenerator.ts
│   │   └── clauseModifier.ts
│   ├── contracts/
│   │   ├── templates.ts
│   │   ├── parser.ts
│   │   └── validator.ts
│   └── export/
│       ├── pdfGenerator.ts
│       └── docGenerator.ts
│
├── types/
│   ├── contract.ts
│   ├── template.ts
│   └── user.ts
│
└── utils/
    ├── formatting.ts
    └── validation.ts
```

## 4. Database Schema

### Tables

#### users
- id (uuid, PK)
- email (text, unique)
- created_at (timestamp)
- subscription_tier (enum: free, pro, enterprise)
- contracts_this_month (integer)

#### companies
- id (uuid, PK)
- user_id (uuid, FK → users)
- name (text)
- cin (text, optional)
- gstin (text, optional)
- address (text)
- city (text)
- state (text)
- pincode (text)
- logo_url (text, optional)
- created_at (timestamp)
- updated_at (timestamp)

#### contract_templates
- id (uuid, PK)
- name (text)
- category (text)
- description (text)
- form_schema (jsonb)
- base_template (text)
- required_tier (enum)
- created_at (timestamp)

#### contracts
- id (uuid, PK)
- user_id (uuid, FK → users)
- company_id (uuid, FK → companies)
- template_id (uuid, FK → contract_templates)
- title (text)
- status (enum: draft, finalized)
- form_data (jsonb)
- content (text)
- version (integer)
- created_at (timestamp)
- updated_at (timestamp)

#### contract_versions
- id (uuid, PK)
- contract_id (uuid, FK → contracts)
- version (integer)
- content (text)
- changes_description (text)
- created_at (timestamp)

#### ai_interactions
- id (uuid, PK)
- contract_id (uuid, FK → contracts)
- user_id (uuid, FK → users)
- interaction_type (text)
- prompt (text)
- response (text)
- created_at (timestamp)

## 5. AI Prompt Architecture

### 5.1 Contract Generation Prompt

```
System Role: You are an expert legal contract drafting AI specializing in Indian
contract law. Generate legally structured, professional contracts.

User Prompt Template:
---
Generate a {template_name} contract with the following details:

**Parties:**
- Party A: {party_a_details}
- Party B: {party_b_details}

**Key Terms:**
{dynamic_terms_based_on_template}

**Jurisdiction:** {state}, India

**Requirements:**
- Use formal legal language
- Include standard clauses for {contract_type}
- Ensure compliance with Indian Contract Act, 1872
- Add appropriate dispute resolution clause
- Include notice period and termination clauses
- Format with proper section numbering

**Output Format:**
- Legal contract structure
- Clear section headings
- Numbered clauses
- Professional formatting
```

### 5.2 Clause Modification Prompts

**Make More Strict:**
```
Modify the following clause to be more strict and protective of {party_name}:
{clause_text}

Make it legally stronger with stricter obligations and clearer consequences.
```

**Make Founder Friendly:**
```
Revise this clause to be more favorable to founders while maintaining legal validity:
{clause_text}

Add flexibility and reduce onerous obligations where legally appropriate.
```

**Explain This Clause:**
```
Explain the following legal clause in simple, plain English:
{clause_text}

Break down:
1. What it means
2. Key obligations
3. Potential risks
4. Common scenarios
```

**Risk Analysis:**
```
Analyze the following contract clause for potential risks:
{clause_text}

Identify:
1. Legal risks
2. Financial exposure
3. Compliance issues
4. Ambiguities
5. Suggested improvements
```

## 6. MVP Feature Priority Roadmap

### Phase 1: Foundation (Week 1-2)
- ✓ Database schema design
- ✓ Authentication (Email + Password)
- ✓ Company profile setup
- ✓ Basic dashboard layout

### Phase 2: Core Features (Week 3-4)
- ✓ Template system (5 core templates)
- ✓ Contract generation flow
- ✓ Basic AI integration
- ✓ Simple contract editor

### Phase 3: Enhancement (Week 5-6)
- ✓ All 10+ templates
- ✓ Advanced AI features
- ✓ PDF export
- ✓ Version history

### Phase 4: Polish (Week 7-8)
- ✓ Google OAuth
- ✓ DOC export
- ✓ Tier management
- ✓ UI refinement
- ✓ Testing & bug fixes

### Post-MVP
- Team collaboration
- Custom template builder
- E-signature integration
- Contract analytics
- API access

## 7. API Structure

### Supabase Edge Functions

#### `/functions/generate-contract`
- Input: template_id, form_data
- Process: OpenAI API call
- Output: Generated contract content

#### `/functions/modify-clause`
- Input: clause_text, modification_type
- Process: AI clause modification
- Output: Modified clause

#### `/functions/explain-clause`
- Input: clause_text
- Process: AI explanation
- Output: Plain English explanation

#### `/functions/export-pdf`
- Input: contract_id
- Process: HTML to PDF conversion
- Output: PDF file URL

#### `/functions/export-doc`
- Input: contract_id
- Process: HTML to DOCX conversion
- Output: DOC file URL

### Database API Patterns

```typescript
// Create contract
const { data, error } = await supabase
  .from('contracts')
  .insert({
    user_id,
    company_id,
    template_id,
    title,
    form_data,
    status: 'draft'
  })
  .select()
  .single()

// Get user contracts
const { data, error } = await supabase
  .from('contracts')
  .select(`
    *,
    contract_templates(name, category),
    companies(name)
  `)
  .eq('user_id', userId)
  .order('updated_at', { ascending: false })

// Update contract
const { data, error } = await supabase
  .from('contracts')
  .update({ content, version, updated_at: new Date() })
  .eq('id', contractId)
  .eq('user_id', userId)
```

## 8. User Journey Map

### Journey 1: New User - First Contract

1. **Discovery** → Lands on homepage
2. **Signup** → Creates account with email/Google
3. **Onboarding** → Sets up company profile
4. **Dashboard** → Sees empty state with "Create Contract" CTA
5. **Template Selection** → Browses templates, selects "Employment Agreement"
6. **Form Filling** → Fills guided form (employee details, salary, role, etc.)
7. **AI Generation** → Clicks "Generate" → AI creates contract
8. **Review** → Reviews contract in editor
9. **Customization** → Uses AI to modify notice period clause
10. **Export** → Downloads as PDF
11. **Success** → Contract saved to dashboard

### Journey 2: Returning User - Multiple Contracts

1. **Login** → Quick login
2. **Dashboard** → Sees previous contracts
3. **Create New** → "Create New Contract" button
4. **Quick Selection** → Selects "NDA"
5. **Auto-fill** → Company details pre-filled
6. **Generate** → Fast generation
7. **Export** → Immediate download
8. **Done** → Returns to dashboard

### Journey 3: Pro User - Advanced Features

1. **Dashboard** → Sees unlimited badge
2. **Create** → Complex contract (Partnership Deed)
3. **Advanced Editing** → Uses multiple AI modifications
4. **Version History** → Compares 3 versions
5. **Finalize** → Marks as finalized
6. **Share** → Emails to partners
7. **Track** → Monitors contract status

## 9. Risk Considerations

### Legal Risks
- **Disclaimer Required:** "AI-generated contracts are not legal advice. Consult a lawyer."
- **Liability Limitation:** Clear ToS limiting platform liability
- **Jurisdiction Compliance:** Templates must comply with Indian laws
- **Data Privacy:** Contracts contain sensitive business data
- **Professional Indemnity:** Consider insurance for legal claims

### Technical Risks
- **AI Hallucination:** OpenAI may generate incorrect legal terms
  - *Mitigation:* Template-based generation, human review prompts
- **Data Security:** Contract data is highly sensitive
  - *Mitigation:* Encryption at rest, RLS policies, audit logs
- **API Costs:** OpenAI API costs can escalate
  - *Mitigation:* Rate limiting, caching, tier-based limits
- **Export Quality:** PDF/DOC formatting issues
  - *Mitigation:* Robust testing, fallback formats

### Business Risks
- **Legal Challenge:** Platform used for illegal contracts
  - *Mitigation:* Usage monitoring, ToS enforcement
- **Market Competition:** Established legal-tech players
  - *Mitigation:* Focus on India market, AI differentiation
- **Pricing Pressure:** Race to bottom on pricing
  - *Mitigation:* Value-add features, enterprise focus

### Compliance Risks
- **DPDP Act 2023:** Indian data protection compliance
- **GST Registration:** May be required based on revenue
- **Professional Services Regulation:** Not practicing law without license
- **Export Control:** For international expansion

## 10. Wireframe Outline

### Dashboard Wireframe
```
+----------------------------------------------------------+
|  [LegalAI Logo]              [Usage: 1/3]  [UserProfile]|
+----------------------------------------------------------+
|                                                          |
|  Welcome back, [Company Name]                           |
|                                                          |
|  [+ Create New Contract]                                |
|                                                          |
|  +--------------------------------------------------+   |
|  | Your Contracts                    [Search] [Filter]   |
|  +--------------------------------------------------+   |
|  |                                                  |   |
|  | [Icon] Employment Agreement    Draft   2d ago   |   |
|  |        John Doe - Software Engineer              |   |
|  |        [Edit] [Download] [...]                   |   |
|  +--------------------------------------------------+   |
|  |                                                  |   |
|  | [Icon] NDA Agreement        Finalized  5d ago   |   |
|  |        Vendor - TechCorp Ltd                     |   |
|  |        [View] [Download] [...]                   |   |
|  +--------------------------------------------------+   |
|                                                          |
+----------------------------------------------------------+
```

### Contract Editor Wireframe
```
+----------------------------------------------------------+
| [Back] Employment Agreement - Draft          [Save] [⚙]  |
+----------------------------------------------------------+
| [Toolbar]                                                |
| [AI Assistant] [Format] [Add Clause] [Export]           |
+----------------------------------------------------------+
|                          |                               |
| SECTIONS                 | CONTRACT PREVIEW              |
|                          |                               |
| 1. Parties          ✓    | EMPLOYMENT AGREEMENT          |
| 2. Term                  |                               |
| 3. Compensation     ✓    | This Agreement is made on...  |
| 4. Duties                |                               |
| 5. Termination           | 1. PARTIES                    |
| 6. Confidentiality       |   Employer: [Company]         |
|                          |   Employee: [Name]            |
| [+ Add Section]          |                               |
|                          | 2. TERM OF EMPLOYMENT         |
|                          |   The employment shall...     |
|                          |   [AI: Suggest improvement]   |
|                          |                               |
+----------------------------------------------------------+
|                    [Finalize Contract]                   |
+----------------------------------------------------------+
```

## Technology Stack Summary

- **Frontend:** React + TypeScript + Vite
- **Styling:** Tailwind CSS (Navy/White theme)
- **Backend:** Supabase (Auth, Database, Edge Functions)
- **AI:** OpenAI GPT-4
- **Export:** jsPDF, html-docx-js
- **Icons:** Lucide React
- **Deployment:** Vercel/Netlify

## Success Metrics

### Product Metrics
- Contracts generated per month
- User activation rate (% who create first contract)
- Template popularity
- AI feature usage
- Export format preference

### Business Metrics
- Free to Pro conversion rate
- Monthly recurring revenue (MRR)
- Churn rate
- Customer acquisition cost (CAC)
- Lifetime value (LTV)

### Technical Metrics
- API response time
- Contract generation success rate
- Error rates
- Export success rate
- Uptime percentage

---

**Last Updated:** 2026-03-03
**Version:** 1.0
**Status:** MVP Planning Phase
