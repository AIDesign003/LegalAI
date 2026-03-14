-- Add contact details and notes to companies table
ALTER TABLE companies
ADD COLUMN IF NOT EXISTS contact_email text,
    ADD COLUMN IF NOT EXISTS contact_phone text,
    ADD COLUMN IF NOT EXISTS notes text;
-- Create clauses table
CREATE TABLE IF NOT EXISTS clauses (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    content text NOT NULL,
    category text NOT NULL,
    subcategory text,
    jurisdiction text DEFAULT 'India',
    description text,
    tags text [] DEFAULT '{}',
    version text DEFAULT '1.0',
    usage_count integer DEFAULT 0,
    rating numeric DEFAULT 0,
    is_required boolean DEFAULT false,
    risk_level text DEFAULT 'low' CHECK (
        risk_level IN ('low', 'medium', 'high', 'critical')
    ),
    variables text [] DEFAULT '{}',
    approved_by text,
    is_favorite boolean DEFAULT false,
    -- This might be per user, but for now we'll keep it simple
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);
-- Enable RLS
ALTER TABLE clauses ENABLE ROW LEVEL SECURITY;
-- Policies
CREATE POLICY "Anyone can view active clauses" ON clauses FOR
SELECT TO authenticated USING (is_active = true);
-- Seed initial clauses from sample data
INSERT INTO clauses (
        title,
        content,
        category,
        subcategory,
        jurisdiction,
        description,
        tags,
        version,
        usage_count,
        rating,
        is_required,
        risk_level,
        approved_by,
        is_favorite
    )
VALUES (
        'Confidentiality Obligations - Standard',
        'The Receiving Party agrees to hold and maintain the Confidential Information in strict confidence and shall not disclose such Confidential Information to any third parties without the prior written consent of the Disclosing Party.\n\nThe Receiving Party shall use the same degree of care to protect the Confidential Information as it uses to protect its own confidential information of a similar nature, but in no event less than reasonable care.\n\nThe Receiving Party may only use the Confidential Information for the Purpose and for no other purpose whatsoever.',
        'Confidentiality',
        'Non-Disclosure',
        'India',
        'Standard confidentiality obligations requiring the receiving party to maintain strict confidentiality of disclosed information.',
        ARRAY ['NDA', 'Confidentiality', 'Standard', 'India'],
        '1.5',
        247,
        4.8,
        true,
        'low',
        'Legal Team',
        true
    ),
    (
        'Limitation of Liability - Cap Based',
        'IN NO EVENT SHALL EITHER PARTY''S AGGREGATE LIABILITY ARISING OUT OF OR RELATED TO THIS AGREEMENT, WHETHER ARISING OUT OF OR RELATED TO BREACH OF CONTRACT, TORT (INCLUDING NEGLIGENCE) OR OTHERWISE, EXCEED THE TOTAL AMOUNTS PAID OR PAYABLE TO THE SERVICE PROVIDER UNDER THIS AGREEMENT IN THE TWELVE (12) MONTH PERIOD PRECEDING THE EVENT GIVING RISE TO THE CLAIM.\n\nThis limitation shall not apply to: (a) liability for fraud or willful misconduct; (b) death or bodily injury; (c) breach of confidentiality obligations; or (d) intellectual property infringement.',
        'Liability',
        'Limitation',
        'India',
        'Caps aggregate liability at amounts paid in the preceding 12 months, with standard exceptions for certain types of claims.',
        ARRAY ['Liability', 'Cap', 'Commercial', 'Standard'],
        '2.1',
        189,
        4.6,
        false,
        'medium',
        'Risk Management',
        false
    ),
    (
        'Termination for Convenience',
        'Either party may terminate this Agreement for convenience upon providing {notice_period} days'' prior written notice to the other party.\n\nUpon termination for convenience:\n(a) All outstanding payments for services rendered prior to the termination date shall become immediately due and payable;\n(b) Each party shall return or destroy all Confidential Information of the other party;\n(c) Sections {surviving_sections} shall survive termination.\n\nNo termination fee or penalty shall apply for termination for convenience, except as expressly stated in Schedule {schedule_reference}.',
        'Termination',
        'Convenience',
        'India',
        'Allows either party to terminate the agreement without cause by providing specified notice period.',
        ARRAY ['Termination', 'Convenience', 'Flexible', 'Commercial'],
        '1.3',
        156,
        4.7,
        false,
        'medium',
        'Legal Team',
        true
    ),
    (
        'Intellectual Property - Work for Hire',
        'All Work Product created by the Service Provider under this Agreement shall be deemed "work made for hire" as defined under the Indian Copyright Act, 1957, and all rights, title, and interest in and to such Work Product shall vest exclusively with the Client upon creation.\n\n"Work Product" means all deliverables, documents, materials, inventions, discoveries, improvements, ideas, know-how, and other intellectual property created, developed, or conceived by the Service Provider in the course of performing services under this Agreement.\n\nThe Service Provider hereby assigns, transfers, and conveys to the Client all right, title, and interest in and to the Work Product, including all intellectual property rights therein.',
        'Intellectual Property',
        'Ownership',
        'India',
        'Establishes that all work product created under the agreement is owned by the client as work for hire.',
        ARRAY ['IP', 'Ownership', 'Work for Hire', 'Copyright'],
        '2.0',
        203,
        4.9,
        true,
        'low',
        'IP Counsel',
        false
    ),
    (
        'Indemnification - Mutual',
        'Each party ("Indemnifying Party") shall indemnify, defend, and hold harmless the other party and its affiliates, officers, directors, employees, and agents ("Indemnified Parties") from and against any and all claims, damages, losses, liabilities, costs, and expenses (including reasonable attorneys'' fees) arising out of or relating to:\n\n(a) Any breach of this Agreement by the Indemnifying Party;\n(b) Any negligent or willful acts or omissions of the Indemnifying Party;\n(c) Any violation of applicable laws by the Indemnifying Party;\n(d) Any third-party claims related to the Indemnifying Party''s products, services, or intellectual property.\n\nThe Indemnified Party shall provide prompt written notice of any claim and reasonable cooperation in the defense thereof.',
        'Indemnification',
        'Mutual',
        'India',
        'Mutual indemnification obligations covering breaches, negligence, law violations, and third-party claims.',
        ARRAY ['Indemnification', 'Mutual', 'Protection', 'Commercial'],
        '1.8',
        178,
        4.5,
        false,
        'high',
        'Legal Team',
        false
    ),
    (
        'Governing Law and Jurisdiction - India',
        'This Agreement shall be governed by and construed in accordance with the laws of India, without regard to its conflict of laws principles.\n\nThe parties hereby submit to the exclusive jurisdiction of the courts of {jurisdiction_city}, India, for the resolution of any disputes arising out of or relating to this Agreement.\n\nEach party irrevocably waives any objection it may have to the venue of any such proceeding and any claim that such proceeding has been brought in an inconvenient forum.',
        'Governing Law',
        'Jurisdiction',
        'India',
        'Establishes Indian law as governing law and specifies exclusive jurisdiction for dispute resolution.',
        ARRAY ['Governing Law', 'Jurisdiction', 'India', 'Disputes'],
        '1.2',
        312,
        4.7,
        true,
        'low',
        'Legal Team',
        true
    ),
    (
        'Force Majeure',
        'Neither party shall be liable for any failure or delay in performing its obligations under this Agreement to the extent such failure or delay is caused by a Force Majeure Event.\n\n"Force Majeure Event" means any event beyond the reasonable control of a party, including but not limited to: acts of God, natural disasters, war, terrorism, civil unrest, government actions, epidemics, pandemics, strikes, lockouts, labor disputes, or failures of public utilities or common carriers.\n\nThe affected party shall promptly notify the other party of the Force Majeure Event and shall use commercially reasonable efforts to mitigate its effects. If a Force Majeure Event continues for more than {fm_termination_period} days, either party may terminate this Agreement upon written notice.',
        'Force Majeure',
        'Excusable Delay',
        'India',
        'Excuses performance obligations during events beyond reasonable control, with termination rights for extended events.',
        ARRAY ['Force Majeure', 'Excusable', 'Risk Allocation', 'Standard'],
        '1.4',
        134,
        4.4,
        false,
        'medium',
        null,
        false
    ),
    (
        'Data Protection and Privacy - GDPR Compliant',
        'The parties acknowledge that in connection with this Agreement, they may process Personal Data (as defined under applicable data protection laws, including the Information Technology Act, 2000 and GDPR).\n\nEach party agrees to:\n(a) Process Personal Data only for the purposes specified in this Agreement and in accordance with applicable data protection laws;\n(b) Implement appropriate technical and organizational measures to protect Personal Data;\n(c) Not transfer Personal Data outside India without prior written consent and adequate safeguards;\n(d) Notify the other party promptly of any data breaches;\n(e) Cooperate with data protection authorities as required by law.\n\nThe Service Provider shall maintain records of all processing activities and shall provide such records to the Client upon request.',
        'Data Protection',
        'Privacy',
        'India',
        'Comprehensive data protection obligations compliant with Indian IT Act and GDPR principles.',
        ARRAY ['Data Protection', 'Privacy', 'GDPR', 'Compliance'],
        '2.3',
        267,
        4.9,
        true,
        'high',
        'Privacy Officer',
        true
    ) ON CONFLICT DO NOTHING;