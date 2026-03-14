import { useState } from 'react';
import {
  ArrowLeft,
  Sparkles,
  FileText,
  Building2,
  CheckCircle2,
  ChevronRight,
  Plus,
  Trash2,
  GripVertical,
  Eye,
  Save,
  Wand2,
  Info,
  Settings,
} from 'lucide-react';

interface Clause {
  id: string;
  title: string;
  content: string;
  category: string;
  required: boolean;
  aiSuggested?: boolean;
}

interface TemplateMetadata {
  name: string;
  description: string;
  category: string;
  jurisdiction: string;
  language: string;
  tags: string[];
}

type Step = 'basics' | 'type' | 'clauses' | 'structure' | 'review';

interface TemplateBuilderPageProps {
  onBack: () => void;
  onSave: (data: any) => void;
}

const templateTypes = [
  {
    id: 'nda',
    name: 'Non-Disclosure Agreement',
    icon: Building2,
    description: 'Protect confidential information between parties',
    category: 'Confidentiality',
    commonClauses: ['Definition of Confidential Information', 'Obligations', 'Term', 'Remedies'],
  },
  {
    id: 'employment',
    name: 'Employment Agreement',
    icon: Building2, // Changed from Users to Building2 to match icons used
    description: 'Define terms of employment relationship',
    category: 'Employment',
    commonClauses: ['Position & Duties', 'Compensation', 'Benefits', 'Termination'],
  },
  {
    id: 'service',
    name: 'Service Agreement',
    icon: Building2,
    description: 'Outline service delivery terms and conditions',
    category: 'Commercial',
    commonClauses: ['Scope of Services', 'Payment Terms', 'Deliverables', 'Warranties'],
  },
  {
    id: 'purchase',
    name: 'Purchase Agreement',
    icon: FileText,
    description: 'Terms for buying and selling goods or services',
    category: 'Commercial',
    commonClauses: ['Purchase Price', 'Delivery Terms', 'Warranties', 'Risk of Loss'],
  },
];

const aiSuggestedClauses = [
  {
    id: 'clause-1',
    title: 'Definition of Confidential Information',
    content: 'For purposes of this Agreement, "Confidential Information" means any information disclosed by one party to the other party, either directly or indirectly, in writing, orally, or by inspection of tangible objects...',
    category: 'Definitions',
    required: true,
    aiSuggested: true,
  },
  {
    id: 'clause-2',
    title: 'Non-Disclosure Obligations',
    content: 'The Receiving Party agrees to hold and maintain the Confidential Information in strict confidence and shall not disclose such information to any third parties without prior written consent...',
    category: 'Obligations',
    required: true,
    aiSuggested: true,
  },
  {
    id: 'clause-3',
    title: 'Term and Termination',
    content: 'This Agreement shall commence on the Effective Date and continue for a period of [X] years unless earlier terminated. Either party may terminate this Agreement upon [X] days written notice...',
    category: 'Term',
    required: true,
    aiSuggested: true,
  },
  {
    id: 'clause-4',
    title: 'Return of Materials',
    content: 'Upon termination or expiration of this Agreement, the Receiving Party shall promptly return all Confidential Information and any copies thereof to the Disclosing Party...',
    category: 'Termination',
    required: false,
    aiSuggested: true,
  },
  {
    id: 'clause-5',
    title: 'Remedies',
    content: 'The parties acknowledge that monetary damages may be insufficient to compensate for breach of this Agreement and that equitable relief, including injunction and specific performance, shall be available...',
    category: 'Remedies',
    required: false,
    aiSuggested: true,
  },
];

export default function TemplateBuilderPage({ onBack, onSave }: TemplateBuilderPageProps) {
  const [currentStep, setCurrentStep] = useState<Step>('basics');
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<TemplateMetadata>({
    name: '',
    description: '',
    category: '',
    jurisdiction: 'India',
    language: 'English',
    tags: [],
  });
  const [clauses, setClauses] = useState<Clause[]>([]);
  const [aiAssisting, setAiAssisting] = useState(false);

  const steps = [
    { id: 'basics' as Step, label: 'Basic Info', icon: FileText },
    { id: 'type' as Step, label: 'Template Type', icon: Building2 },
    { id: 'clauses' as Step, label: 'AI Clauses', icon: Sparkles },
    { id: 'structure' as Step, label: 'Structure', icon: Settings },
    { id: 'review' as Step, label: 'Review', icon: Eye },
  ];

  const getCurrentStepIndex = () => steps.findIndex((s) => s.id === currentStep);

  const handleNextStep = () => {
    const currentIndex = getCurrentStepIndex();
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1].id as Step);
    }
  };

  const handlePrevStep = () => {
    const currentIndex = getCurrentStepIndex();
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1].id as Step);
    }
  };

  const handleTypeSelect = (typeId: string) => {
    setSelectedType(typeId);
    const type = templateTypes.find((t) => t.id === typeId);
    if (type) {
      setMetadata({
        ...metadata,
        category: type.category,
      });
    }
  };

  const handleAiGenerate = () => {
    setAiAssisting(true);
    
    // Simulate AI generation
    setTimeout(() => {
      setClauses(aiSuggestedClauses);
      setAiAssisting(false);
    }, 2000);
  };

  const addClause = () => {
    const newClause: Clause = {
      id: `clause-${Date.now()}`,
      title: 'New Clause',
      content: '',
      category: 'General',
      required: false,
    };
    setClauses([...clauses, newClause]);
  };

  const removeClause = (id: string) => {
    setClauses(clauses.filter((c) => c.id !== id));
  };

  const updateClause = (id: string, updates: Partial<Clause>) => {
    setClauses(clauses.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const handlePublish = () => {
    onSave({ metadata, clauses });
  };

  return (
    <div className="h-full flex flex-col bg-sloth-bg">
      {/* Header */}
      <div className="border-b border-sloth-border-subtle bg-sloth-surface">
        <div className="px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={onBack}
              className="p-2 hover:bg-sloth-bg rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-sloth-text-secondary" />
            </button>
            <div>
              <h2 className="sloth-heading-md mb-0">Create New Template</h2>
              <p className="sloth-caption">AI-assisted template creation wizard</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="sloth-btn sloth-btn-secondary h-10">
              <Save className="w-4 h-4" />
              <span>Save Draft</span>
            </button>
            {currentStep === 'review' && (
              <button
                onClick={handlePublish}
                className="sloth-btn sloth-btn-primary h-10"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Publish</span>
              </button>
            )}
          </div>
        </div>

        {/* Progress Steps */}
        <div className="px-8 py-4 flex items-center">
          {steps.map((step, index) => {
            const StepIcon = step.icon;
            const isActive = step.id === currentStep;
            const isCompleted = getCurrentStepIndex() > index;

            return (
              <div key={step.id} className="flex items-center flex-1 last:flex-none">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      isActive
                        ? 'bg-sloth-primary text-white shadow-lg shadow-sloth-primary/20'
                        : isCompleted
                        ? 'bg-sloth-primary/10 text-sloth-primary'
                        : 'bg-sloth-bg text-sloth-text-muted'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <StepIcon className="w-5 h-5" />
                    )}
                  </div>
                  <p
                    className={`sloth-caption font-semibold ${isActive ? 'text-sloth-text' : 'text-sloth-text-muted'}`}
                  >
                    {step.label}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div className="flex-1 h-px bg-sloth-border-subtle mx-6" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-10">
        <div className="max-w-4xl mx-auto">
          {/* Step: Basic Info */}
          {currentStep === 'basics' && (
            <div className="space-y-8">
              <div className="sloth-card p-10 bg-sloth-surface">
                <div className="flex items-start gap-6 mb-10">
                  <div className="w-14 h-14 bg-sloth-primary/10 rounded-2xl flex items-center justify-center">
                    <FileText className="w-7 h-7 text-sloth-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="sloth-heading-md mb-2">Template Information</h3>
                    <p className="sloth-body-muted">Provide the core details for this new template</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="sloth-label block mb-2">Template Name *</label>
                    <input
                      type="text"
                      value={metadata.name}
                      onChange={(e) => setMetadata({ ...metadata, name: e.target.value })}
                      placeholder="e.g., Standard Non-Disclosure Agreement"
                      className="w-full sloth-input h-12"
                    />
                  </div>

                  <div>
                    <label className="sloth-label block mb-2">Description *</label>
                    <textarea
                      value={metadata.description}
                      onChange={(e) => setMetadata({ ...metadata, description: e.target.value })}
                      placeholder="Describe the purpose and use cases for this template..."
                      rows={4}
                      className="w-full sloth-input min-h-[120px] py-4 resize-none h-auto"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="sloth-label block mb-2">Jurisdiction *</label>
                      <select
                        value={metadata.jurisdiction}
                        onChange={(e) => setMetadata({ ...metadata, jurisdiction: e.target.value })}
                        className="w-full sloth-input h-12"
                      >
                        <option value="India">India</option>
                        <option value="United States">United States</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="Singapore">Singapore</option>
                      </select>
                    </div>

                    <div>
                      <label className="sloth-label block mb-2">Language *</label>
                      <select
                        value={metadata.language}
                        onChange={(e) => setMetadata({ ...metadata, language: e.target.value })}
                        className="w-full sloth-input h-12"
                      >
                        <option value="English">English</option>
                        <option value="Hindi">Hindi</option>
                        <option value="Spanish">Spanish</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="sloth-label block mb-2">Tags</label>
                    <input
                      type="text"
                      placeholder="Press enter to add tags..."
                      className="w-full sloth-input h-12"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const value = e.currentTarget.value.trim();
                          if (value && !metadata.tags.includes(value)) {
                            setMetadata({ ...metadata, tags: [...metadata.tags, value] });
                            e.currentTarget.value = '';
                          }
                        }
                      }}
                    />
                    {metadata.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-4">
                        {metadata.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center gap-2 px-3 py-1.5 bg-sloth-bg sloth-caption font-semibold rounded-lg"
                          >
                            {tag}
                            <button
                              onClick={() =>
                                setMetadata({ ...metadata, tags: metadata.tags.filter((_, i) => i !== index) })
                              }
                              className="text-sloth-text-muted hover:text-sloth-error transition-colors"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5 bg-sloth-primary/5 border border-sloth-primary/20 rounded-2xl">
                <Sparkles className="w-6 h-6 text-sloth-primary flex-shrink-0" />
                <div>
                  <p className="sloth-body font-bold text-sloth-primary mb-1">AI-Powered Creation</p>
                  <p className="sloth-caption text-sloth-text-secondary">
                    Your answers help our AI generate high-quality clause suggestions tailored to your needs.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step: Template Type */}
          {currentStep === 'type' && (
            <div className="grid grid-cols-2 gap-6">
              {templateTypes.map((type) => {
                const TypeIcon = type.icon;
                const isSelected = selectedType === type.id;

                return (
                  <div
                    key={type.id}
                    onClick={() => handleTypeSelect(type.id)}
                    className={`sloth-card p-8 cursor-pointer border-2 transition-all ${
                      isSelected
                        ? 'border-sloth-primary ring-4 ring-sloth-primary/10'
                        : 'border-transparent hover:border-sloth-primary/20'
                    }`}
                  >
                    <div className="w-14 h-14 bg-sloth-bg rounded-2xl flex items-center justify-center mb-6 group-hover:bg-sloth-primary/10 transition-colors">
                      <TypeIcon className={`w-7 h-7 ${isSelected ? 'text-sloth-primary' : 'text-sloth-text-muted'}`} />
                    </div>
                    <h3 className="sloth-heading-md mb-3">{type.name}</h3>
                    <p className="sloth-body-muted line-clamp-2 mb-6">{type.description}</p>
                    <div className="flex flex-wrap gap-2">
                       {type.commonClauses.slice(0, 3).map((clause) => (
                         <span key={clause} className="sloth-caption bg-sloth-bg px-2 py-1 rounded-md">
                           {clause}
                         </span>
                       ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Step: AI Clauses */}
          {currentStep === 'clauses' && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="sloth-heading-md mb-1">Clause Building</h3>
                  <p className="sloth-body-muted">Generate or manually add clauses for your template</p>
                </div>
                <button
                  onClick={handleAiGenerate}
                  disabled={aiAssisting}
                  className="sloth-btn sloth-btn-primary"
                >
                  <Wand2 className="w-5 h-5" />
                  <span>{aiAssisting ? 'Generating...' : clauses.length > 0 ? 'Regenerate' : 'AI Generate'}</span>
                </button>
              </div>

              {aiAssisting ? (
                <div className="py-20 flex flex-col items-center justify-center sloth-card">
                  <div className="w-12 h-12 border-4 border-sloth-primary/20 border-t-sloth-primary rounded-full animate-spin mb-6" />
                  <p className="font-bold text-lg mb-2">Analyzing Requirements</p>
                  <p className="sloth-body-muted">Our AI is drafting context-aware clauses...</p>
                </div>
              ) : clauses.length === 0 ? (
                <div className="py-20 flex flex-col items-center justify-center sloth-card border-dashed border-2 bg-transparent">
                  <Sparkles className="w-12 h-12 text-sloth-text-muted mb-6" />
                  <p className="font-bold mb-2">No Clauses Yet</p>
                  <p className="sloth-body-muted mb-8">Click AI Generate to see the magic happen</p>
                  <button onClick={addClause} className="sloth-btn sloth-btn-secondary">
                    <Plus className="w-5 h-5" />
                    <span>Add Custom Clause</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {clauses.map((clause) => (
                    <div key={clause.id} className="sloth-card p-8 group relative bg-sloth-surface">
                      <div className="flex items-start gap-4 mb-6">
                        <GripVertical className="w-5 h-5 text-sloth-text-muted mt-1 cursor-grab" />
                        <div className="flex-1 space-y-4">
                          <div className="flex items-center justify-between">
                            <input
                              value={clause.title}
                              onChange={(e) => updateClause(clause.id, { title: e.target.value })}
                              className="text-lg font-bold bg-transparent border-none outline-none focus:ring-2 focus:ring-sloth-primary/20 rounded px-2 -ml-2 w-full"
                            />
                            <div className="flex items-center gap-2">
                              {clause.aiSuggested && (
                                <span className="sloth-badge sloth-badge-primary">
                                  <Sparkles className="w-3 h-3" />
                                  AI
                                </span>
                              )}
                              <button
                                onClick={() => removeClause(clause.id)}
                                className="p-2 text-sloth-text-muted hover:text-sloth-error transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <textarea
                            value={clause.content}
                            onChange={(e) => updateClause(clause.id, { content: e.target.value })}
                            className="w-full sloth-input min-h-[100px] py-4 resize-none h-auto bg-sloth-bg/50 border-none"
                            placeholder="Clause content..."
                          />
                          <div className="flex items-center gap-6">
                             <div className="flex items-center gap-2">
                               <span className="sloth-caption">Category:</span>
                               <select 
                                 value={clause.category}
                                 onChange={(e) => updateClause(clause.id, { category: e.target.value })}
                                 className="bg-transparent sloth-caption font-bold outline-none"
                               >
                                  <option>Definitions</option>
                                  <option>Obligations</option>
                                  <option>Execution</option>
                                  <option>General</option>
                               </select>
                             </div>
                             <label className="flex items-center gap-2 cursor-pointer">
                               <input 
                                 type="checkbox" 
                                 checked={clause.required} 
                                 onChange={(e) => updateClause(clause.id, { required: e.target.checked })}
                                 className="w-4 h-4 rounded border-sloth-border text-sloth-primary"
                               />
                               <span className="sloth-caption">Required clause</span>
                             </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  <button onClick={addClause} className="w-full py-4 border-2 border-dashed border-sloth-border-subtle rounded-xl text-sloth-text-secondary hover:border-sloth-primary hover:text-sloth-primary hover:bg-sloth-primary/5 transition-all sloth-caption font-bold">
                    + Add More Clause
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Review step */}
          {currentStep === 'review' && (
            <div className="sloth-card p-10 bg-sloth-surface">
              <h3 className="sloth-heading-md mb-8">Review Final Template</h3>
              <div className="space-y-8">
                <div className="grid grid-cols-2 gap-6 bg-sloth-bg/50 p-6 rounded-2xl">
                   <div>
                     <p className="sloth-caption mb-1">Template Name</p>
                     <p className="font-bold">{metadata.name}</p>
                   </div>
                   <div>
                     <p className="sloth-caption mb-1">Jurisdiction</p>
                     <p className="font-bold">{metadata.jurisdiction}</p>
                   </div>
                </div>
                
                <div>
                   <h4 className="sloth-body font-bold mb-4">Contract Structure ({clauses.length} clauses)</h4>
                   <div className="space-y-3">
                     {clauses.map((c, i) => (
                       <div key={c.id} className="flex items-center justify-between p-4 bg-sloth-surface border border-sloth-border-subtle rounded-xl">
                         <div className="flex items-center gap-4">
                           <span className="w-6 h-6 rounded bg-sloth-bg flex items-center justify-center sloth-caption font-bold">
                             {i + 1}
                           </span>
                           <span className="font-semibold">{c.title}</span>
                         </div>
                         {c.required && <span className="sloth-badge sloth-badge-warning">Required</span>}
                       </div>
                     ))}
                   </div>
                </div>
                
                <div className="bg-sloth-primary/10 p-6 rounded-2xl border border-sloth-primary/20 flex gap-4">
                   <Info className="w-6 h-6 text-sloth-primary flex-shrink-0" />
                   <p className="sloth-caption text-sloth-primary leading-relaxed">
                     By publishing this template, it will become available for all users in your organization to use for drafting new contracts. You can edit this template later from the Library.
                   </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="border-t border-sloth-border-subtle bg-sloth-surface px-8 py-5 flex items-center justify-between">
        <button
          onClick={handlePrevStep}
          disabled={currentStep === 'basics'}
          className="sloth-btn sloth-btn-secondary h-12 w-32 disabled:opacity-50"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                getCurrentStepIndex() === i ? 'w-8 bg-sloth-primary' : 'w-1.5 bg-sloth-border'
              }`}
            />
          ))}
        </div>

        <button
          onClick={handleNextStep}
          disabled={currentStep === 'review'}
          className="sloth-btn sloth-btn-primary h-12 w-32 disabled:opacity-50"
        >
          <span>Next</span>
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
