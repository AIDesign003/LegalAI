import OpenAI from 'openai';

const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

if (!apiKey) {
  console.warn('VITE_OPENAI_API_KEY is not set. AI features will not work.');
}

export const openai = new OpenAI({
  apiKey: apiKey || '',
  dangerouslyAllowBrowser: true // Since we are calling from frontend for this demo
});

export async function generateContract(templateName: string, formData: Record<string, any>) {
  if (!apiKey) throw new Error('OpenAI API Key not configured');

  const prompt = `
    You are a professional legal drafting assistant.
    Create a detailed ${templateName} based on the following data:
    ${JSON.stringify(formData, null, 2)}
    
    The contract should be professional, follow Indian legal standards where applicable (as the company is based in India), and include all necessary clauses like Definitions, Scope, Payment, Confidentiality, Termination, and Dispute Resolution.
    Format the output in clean Markdown.
  `;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: 'You are an expert legal counsel specializing in Indian law.' },
      { role: 'user', content: prompt }
    ],
    temperature: 0.7,
  });

  return response.choices[0].message.content || 'Failed to generate content';
}

export async function analyzeContract(content: string) {
  if (!apiKey) throw new Error('OpenAI API Key not configured');

  const prompt = `
    Analyze the following legal contract and identify:
    1. Complete Clauses (that are well-drafted)
    2. Incomplete Clauses (that need more detail or refinement)
    3. Missing Clauses (essential clauses that are absent)
    4. Risk Assessment (High, Medium, Low for the overall document)
    
    Contract Content:
    ${content}
    
    Return the analysis in the following JSON format:
    {
      "completeClauses": [{ "id": "uuid", "title": "Clause Title", "status": "complete" }],
      "incompleteClauses": [{ "id": "uuid", "title": "Clause Title", "status": "review", "riskLevel": "medium/high", "issue": "Description of issue" }],
      "missingClauses": [{ "id": "uuid", "title": "Clause Title", "status": "missing", "riskLevel": "high", "description": "Why it is missing" }],
      "riskSummary": { "high": number, "medium": number, "low": number }
    }
  `;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: 'You are a legal auditor. Return only valid JSON.' },
      { role: 'user', content: prompt }
    ],
    response_format: { type: 'json_object' },
  });

  return JSON.parse(response.choices[0].message.content || '{}');
}

export async function rewriteText(text: string, instruction: string) {
  if (!apiKey) throw new Error('OpenAI API Key not configured');

  const prompt = `
    You are a legal editor. ${instruction}.
    Original Text:
    "${text}"
    
    Return only the rewritten text without any additional commentary.
  `;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.3,
  });

  return response.choices[0].message.content || text;
}

export async function expandClause(title: string, context: string = '') {
  if (!apiKey) throw new Error('OpenAI API Key not configured');

  const prompt = `
    Draft a comprehensive legal clause for "${title}".
    Context: ${context}
    The clause should be professional, standard-compliant, and protective.
    Return only the clause text.
  `;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.5,
  });

  return response.choices[0].message.content || '';
}

export async function getSafeAlternatives(text: string) {
  if (!apiKey) throw new Error('OpenAI API Key not configured');

  const prompt = `
    Identify ambiguous or risky language in this legal text and suggest 3 safer, more precise alternatives.
    Text: "${text}"
    
    Return exactly 3 alternatives in a JSON array: ["alt1", "alt2", "alt3"]
  `;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: 'Return only a JSON array of strings.' },
      { role: 'user', content: prompt }
    ],
    response_format: { type: 'json_object' },
  });

  const parsed = JSON.parse(response.choices[0].message.content || '{"alternatives": []}');
  return Array.isArray(parsed) ? parsed : (parsed.alternatives || []);
}

export async function generateCustomClause(prompt: string) {
  if (!apiKey) throw new Error('OpenAI API Key not configured');

  const systemPrompt = `
    You are an expert legal counsel. The user wants to write a specific contract clause.
    Draft a professional, highly protective legal clause based on their request.
    Return ONLY a JSON object with the following structure:
    {
      "title": "A short, professional title for the clause",
      "content": "The actual legal text of the clause. Use clear, formal legal language.",
      "category": "One of: Definitions, Obligations, Term, Termination, Confidentiality, IP, Liability, Indemnification, General"
    }
  `;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ],
    response_format: { type: 'json_object' },
    temperature: 0.5,
  });

  return JSON.parse(response.choices[0].message.content || '{}');
}

export async function generateCustomTemplate(prompt: string) {
  if (!apiKey) throw new Error('OpenAI API Key not configured');

  const systemPrompt = `
    You are an expert legal counsel. The user wants to create a new contract template.
    Create a complete contract template based on their request, broken down into logically ordered clauses.
    Return ONLY a JSON object with the following structure:
    {
      "name": "Professional title of the template (e.g., Software Licensing Agreement)",
      "description": "A 1-2 sentence description of what this contract is for",
      "category": "One of: Commercial, Employment, NDAs, Real Estate, Corporate",
      "clauses": [
        {
          "title": "Clause Title",
          "content": "Full legal text of the clause",
          "category": "Category of this specific clause",
          "required": true or false
        }
      ]
    }
    Include at least 5 standard clauses appropriate for the contract type, plus any specifics they asked for.
  `;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ],
    response_format: { type: 'json_object' },
    temperature: 0.7,
  });

  return JSON.parse(response.choices[0].message.content || '{}');
}
