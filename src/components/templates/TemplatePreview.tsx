import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

export interface TemplateClause {
  id: string;
  title: string;
  content: string;
  order: number;
  required: boolean;
  description?: string;
  variables?: string[];
}

interface TemplatePreviewProps {
  clauses: TemplateClause[];
  templateName: string;
  mode?: 'outline' | 'full';
}

export function TemplatePreview({ clauses, templateName, mode = 'full' }: TemplatePreviewProps) {
  const [expandedClauses, setExpandedClauses] = useState<Record<string, boolean>>(
    clauses.reduce((acc, c) => ({ ...acc, [c.id]: mode === 'full' }), {})
  );

  const toggleClause = (id: string) => {
    setExpandedClauses((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="bg-sloth-surface rounded-2xl shadow-sm border border-sloth-border-subtle overflow-hidden">
      <div className="bg-sloth-bg/50 px-8 py-6 border-b border-sloth-border-subtle">
        <h3 className="sloth-heading-md">{templateName}</h3>
        <p className="sloth-caption">Document Preview</p>
      </div>
      
      <div className="p-8 space-y-6">
        {clauses.sort((a,b) => a.order - b.order).map((clause) => (
          <div key={clause.id} className="border border-sloth-border-subtle rounded-xl overflow-hidden">
            <button 
              onClick={() => toggleClause(clause.id)}
              className="w-full px-6 py-4 flex items-center justify-between bg-sloth-surface hover:bg-sloth-bg/30 transition-colors"
            >
              <div className="flex items-center gap-4 text-left">
                <span className="sloth-caption font-bold bg-sloth-bg w-8 h-8 rounded flex items-center justify-center">
                  {clause.order}
                </span>
                <div>
                  <h4 className="sloth-body font-bold">{clause.title}</h4>
                  {clause.required && <span className="sloth-caption text-sloth-primary">Required Clause</span>}
                </div>
              </div>
              {expandedClauses[clause.id] ? <ChevronUp className="w-5 h-5 text-sloth-text-muted" /> : <ChevronDown className="w-5 h-5 text-sloth-text-muted" />}
            </button>
            
            {expandedClauses[clause.id] && (
              <div className="px-6 py-5 bg-sloth-bg/10 border-t border-sloth-border-subtle">
                <p className="sloth-body text-sloth-text-secondary leading-relaxed whitespace-pre-wrap font-mono text-sm">
                  {clause.content}
                </p>
                {clause.variables && clause.variables.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-sloth-border-subtle flex flex-wrap gap-2">
                    <span className="sloth-caption font-semibold w-full mb-1">Variables:</span>
                    {clause.variables.map(v => (
                      <span key={v} className="bg-sloth-primary/10 text-sloth-primary px-2 py-0.5 rounded text-xs border border-sloth-primary/20">
                        {v}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
