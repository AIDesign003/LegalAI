import { useState } from 'react';
import { Sparkles, X, Database, BookOpen, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';
import { generateCustomClause, generateCustomTemplate } from '../../lib/openai';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface AIGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void; // Optional callback to refresh data in parent
}

type GeneratorMode = 'clause' | 'template';

export function AIGeneratorModal({ isOpen, onClose, onSuccess }: AIGeneratorModalProps) {
  const { user } = useAuth();
  const [mode, setMode] = useState<GeneratorMode>('clause');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedData, setGeneratedData] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setGeneratedData(null);
    try {
      if (mode === 'clause') {
        const result = await generateCustomClause(prompt);
        setGeneratedData(result);
      } else {
        const result = await generateCustomTemplate(prompt);
        setGeneratedData(result);
      }
    } catch (error) {
      console.error('Failed to generate:', error);
      alert('AI Generation failed. Please check your API key and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!generatedData || !user) return;
    
    setIsSaving(true);
    try {
      if (mode === 'clause') {
        const { error } = await (supabase as any)
          .from('clauses')
          .insert({
            user_id: user.id,
            title: generatedData.title,
            content: generatedData.content,
            category: generatedData.category || 'General',
            is_active: true
          } as any);
        
        if (error) throw error;
      } else {
        // Save template
        const { error } = await (supabase as any)
          .from('contract_templates')
          .insert({
            user_id: user.id,
            name: generatedData.name,
            description: generatedData.description,
            category: generatedData.category || 'Custom',
            form_schema: [], // Empty schema for now, can be expanded later
            base_template: JSON.stringify(generatedData.clauses), // Store clauses in base_template
            required_tier: 'free',
            is_active: true
          } as any);
          
        if (error) throw error;
      }
      
      if (onSuccess) onSuccess();
      onClose(); // Close on success
      
      // Reset state for next open
      setPrompt('');
      setGeneratedData(null);
    } catch (error) {
      console.error('Failed to save:', error);
      alert('Failed to save to repository.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-sloth-text/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-sloth-surface w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-sloth-border-subtle relative">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-sloth-border-subtle bg-sloth-bg/50">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-sloth-primary/10 rounded-xl flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-sloth-primary" />
             </div>
             <div>
                <h3 className="font-bold text-sloth-text">LegalAI Studio</h3>
                <p className="text-[10px] uppercase font-black tracking-widest text-sloth-text-muted">On-Demand Generation</p>
             </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-sloth-text-muted hover:bg-sloth-border-subtle rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          
          {/* Mode Selector */}
          {!generatedData && !isGenerating && (
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setMode('clause')}
                className={`p-6 rounded-2xl border-2 text-left transition-all ${
                  mode === 'clause' 
                    ? 'border-sloth-primary bg-sloth-primary/5 shadow-lg shadow-sloth-primary/10' 
                    : 'border-sloth-border-subtle hover:border-sloth-primary/30'
                }`}
              >
                <Database className={`w-6 h-6 mb-3 ${mode === 'clause' ? 'text-sloth-primary' : 'text-sloth-text-muted'}`} />
                <h4 className="font-bold mb-1 text-sm">Clause Component</h4>
                <p className="text-xs text-sloth-text-muted leading-relaxed font-medium">Generate a specific, reusable legal clause (e.g., Liability Cap, Termination).</p>
              </button>

              <button
                onClick={() => setMode('template')}
                className={`p-6 rounded-2xl border-2 text-left transition-all ${
                  mode === 'template' 
                    ? 'border-sloth-primary bg-sloth-primary/5 shadow-lg shadow-sloth-primary/10' 
                    : 'border-sloth-border-subtle hover:border-sloth-primary/30'
                }`}
              >
                <BookOpen className={`w-6 h-6 mb-3 ${mode === 'template' ? 'text-sloth-primary' : 'text-sloth-text-muted'}`} />
                <h4 className="font-bold mb-1 text-sm">Full Template</h4>
                <p className="text-xs text-sloth-text-muted leading-relaxed font-medium">Generate a complete contract skeleton with multiple drafted clauses.</p>
              </button>
            </div>
          )}

          {/* Prompt Input */}
          {!generatedData && !isGenerating && (
            <div className="space-y-4">
              <label className="sloth-label text-xs uppercase tracking-widest font-black">Generation Prompt</label>
              <div className="relative">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={mode === 'clause' 
                    ? "E.g., Draft a mutual non-disclosure clause regarding proprietary software code..." 
                    : "E.g., Create a standard independent contractor agreement for a software developer in California..."}
                  className="w-full sloth-input min-h-[120px] py-4 pr-16 resize-none"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleGenerate();
                    }
                  }}
                />
                <button
                  onClick={handleGenerate}
                  disabled={!prompt.trim()}
                  className="absolute bottom-4 right-4 w-10 h-10 bg-sloth-primary text-white rounded-xl flex items-center justify-center shadow-lg hover:shadow-sloth-primary/30 transition-all disabled:opacity-50 disabled:hover:shadow-none"
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* Loading State */}
          {isGenerating && (
            <div className="py-20 flex flex-col items-center justify-center text-center">
              <div className="relative mb-6">
                <div className="w-20 h-20 border-4 border-sloth-primary/20 rounded-full animate-pulse"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="w-8 h-8 text-sloth-primary animate-bounce" />
                </div>
              </div>
              <h3 className="font-bold text-lg mb-2">Synthesizing {mode === 'clause' ? 'Clause' : 'Template'}</h3>
              <p className="text-sm text-sloth-text-muted">Applying legal logic and formatting structure...</p>
            </div>
          )}

          {/* Result Preview */}
          {generatedData && !isGenerating && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between border-b border-sloth-border-subtle pb-4">
                 <div>
                   <h4 className="sloth-heading-md mb-1">{mode === 'clause' ? generatedData.title : generatedData.name}</h4>
                   <p className="text-xs font-bold text-sloth-primary uppercase tracking-widest">{generatedData.category}</p>
                 </div>
                 <button 
                   onClick={() => setGeneratedData(null)}
                   className="text-xs font-bold text-sloth-text-muted hover:text-sloth-text underline underline-offset-4"
                 >
                   Discard & Retry
                 </button>
              </div>

              {mode === 'clause' ? (
                <div className="p-6 bg-sloth-bg/50 border border-sloth-border-subtle rounded-2xl">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{generatedData.content}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-sloth-text-muted">{generatedData.description}</p>
                  <div className="space-y-3">
                    <h5 className="text-xs font-black uppercase tracking-widest mt-6 mb-2">Included Clauses</h5>
                    {generatedData.clauses?.map((c: any, i: number) => (
                      <div key={i} className="p-4 bg-sloth-bg/50 border border-sloth-border-subtle rounded-xl flex items-center justify-between">
                         <span className="font-bold text-sm">{c.title}</span>
                         <span className="text-[10px] uppercase font-black text-sloth-text-muted">{c.category}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {generatedData && !isGenerating && (
          <div className="border-t border-sloth-border-subtle px-8 py-5 bg-sloth-surface-subtle flex justify-end gap-3">
            <button
              onClick={onClose}
              className="sloth-btn sloth-btn-secondary h-12"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="sloth-btn sloth-btn-primary h-12 px-6"
            >
              {isSaving ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
              <span>{mode === 'clause' ? 'Save to Clause Library' : 'Publish to Templates'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
