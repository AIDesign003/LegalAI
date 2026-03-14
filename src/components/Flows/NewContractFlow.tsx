import { useState } from 'react';
import { ArrowLeft, User, FileText, CheckCircle2, ChevronRight, Building2, Sparkles, Plus } from 'lucide-react';
import TemplatesPage from '../Pages/TemplatesPage';
import ContractForm from '../Contracts/ContractForm';
import type { ContractTemplate, Contract } from '../../types/contract';

interface NewContractFlowProps {
  onBack: () => void;
  onComplete: (contract: Contract) => void;
}

type Step = 'template' | 'config' | 'generating';

export default function NewContractFlow({ onBack, onComplete }: NewContractFlowProps) {
  const [step, setStep] = useState<Step>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<ContractTemplate | null>(null);

  const handleSelectTemplate = (template: ContractTemplate) => {
    setSelectedTemplate(template);
    setStep('config');
  };

  const handleFormSubmit = (contract: Contract) => {
    onComplete(contract);
  };

  return (
    <div className="min-h-screen bg-sloth-bg flex flex-col">
      {/* Step Indicator */}
      <div className="bg-sloth-surface border-b border-sloth-border-subtle px-8 py-6 z-20 sticky top-0">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-6">
            <button
              onClick={() => step === 'template' ? onBack() : setStep('template')}
              className="p-2.5 hover:bg-sloth-bg rounded-xl transition-all group"
            >
              <ArrowLeft className="w-5 h-5 text-sloth-text-secondary group-hover:text-sloth-text" />
            </button>
            <div className="flex items-center gap-2">
               <div className="w-10 h-10 bg-sloth-primary/10 rounded-xl flex items-center justify-center">
                  <Plus className="w-5 h-5 text-sloth-primary" />
               </div>
               <div>
                 <h2 className="sloth-heading-md m-0">Create New Contract</h2>
                 <p className="sloth-caption">Step {step === 'template' ? '1' : step === 'config' ? '2' : '3'} of 3</p>
               </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-10">
            {[
              { id: 'template', label: 'Template selection', icon: FileText },
              { id: 'config', label: 'Configuration', icon: User },
              { id: 'generating', label: 'Finalizing', icon: CheckCircle2 },
            ].map((s, idx) => {
              const active = step === s.id;
              const completed = (step === 'config' && s.id === 'template') || (step === 'generating');
              const Icon = s.icon;
              
              return (
                <div key={s.id} className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    active ? 'bg-sloth-primary text-white shadow-lg shadow-sloth-primary/20 scale-110' : 
                    completed ? 'bg-sloth-success text-white' : 'bg-sloth-surface-subtle text-sloth-text-muted border border-sloth-border-subtle'
                  }`}>
                    {completed ? <CheckCircle2 className="w-6 h-6" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <span className={`text-sm font-bold transition-all ${active ? 'text-sloth-text' : 'text-sloth-text-muted'}`}>
                    {s.label}
                  </span>
                  {idx < 2 && <ChevronRight className="w-4 h-4 text-sloth-text-muted mx-2" />}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-8 md:p-12 relative">
        <div className="max-w-7xl mx-auto h-full">
          {step === 'template' && (
            <div className="space-y-12">
               <div className="text-center space-y-4 mb-8">
                  <h1 className="sloth-heading-xl">What are we building today?</h1>
                  <p className="sloth-body-muted text-lg">Select a specialized template to begin the legal synthesis process.</p>
               </div>
               <TemplatesPage 
                 onSelectTemplate={handleSelectTemplate} 
                 onCreateTemplate={() => {}} // Not needed in this flow
                 onViewTemplate={() => {}} // Optional
               />
            </div>
          )}

          {step === 'config' && selectedTemplate && (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-500">
               <div className="max-w-4xl mx-auto space-y-6">
                  <div className="flex items-center gap-4 text-sloth-primary mb-4">
                     <Building2 className="w-6 h-6" />
                     <span className="font-bold tracking-widest uppercase text-xs">Contract Configuration</span>
                  </div>
                  <ContractForm
                    template={selectedTemplate}
                    onSubmit={handleFormSubmit}
                    onCancel={() => setStep('template')}
                  />
               </div>
            </div>
          )}

          {step === 'generating' && (
            <div className="h-full flex flex-col items-center justify-center space-y-8 py-20">
               <div className="relative">
                  <div className="w-32 h-32 border-4 border-sloth-primary/10 rounded-full animate-pulse" />
                  <div className="absolute inset-0 flex items-center justify-center">
                     <Sparkles className="w-12 h-12 text-sloth-primary animate-bounce" />
                  </div>
               </div>
               <div className="text-center space-y-2">
                  <h2 className="sloth-heading-lg">AI Legal Engine Active</h2>
                  <p className="sloth-body-muted">Synthesizing document structure and applying jurisdiction logic...</p>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
