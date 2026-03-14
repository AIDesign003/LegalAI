import { Plus } from 'lucide-react';
import type { Clause } from '../../../types/contract';

interface DraftCanvasProps {
  clauses: Clause[];
  selectedClauseId: string | null;
  onUpdateClause: (id: string, newContent: string) => void;
  onAddClause: (afterId?: string) => void;
  onSelectClause: (id: string) => void;
}

export default function DraftCanvas({
  clauses,
  selectedClauseId,
  onUpdateClause,
  onAddClause,
  onSelectClause
}: DraftCanvasProps) {
  
  return (
    <div className="h-full flex flex-col bg-white overflow-y-auto focus:outline-none" tabIndex={0}>
      <div className="flex-1 max-w-3xl mx-auto w-full py-12 px-8 sm:px-12">
        {clauses.length === 0 ? (
          <div className="text-center py-20">
            <button
              onClick={() => onAddClause()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition-colors font-medium text-sm border border-blue-200"
            >
              <Plus className="w-4 h-4" />
              Start Drafting
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {clauses.map((clause) => (
              <div key={clause.id} className="group relative">
                {/* Clause Content Area */}
                <div 
                  onClick={() => onSelectClause(clause.id)}
                  className={`relative p-6 rounded-xl border transition-all duration-200 cursor-text
                    ${selectedClauseId === clause.id 
                      ? 'border-blue-300 bg-blue-50/30 shadow-[0_0_0_4px_rgba(59,130,246,0.1)]' 
                      : 'border-transparent hover:border-slate-200 hover:bg-slate-50'
                    }
                  `}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-mono text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                      {clause.number}
                    </span>
                    <h3 className="font-semibold text-slate-900">{clause.title}</h3>
                  </div>
                  
                  <textarea
                    value={clause.content}
                    onChange={(e) => onUpdateClause(clause.id, e.target.value)}
                    className={`w-full bg-transparent resize-none outline-none font-serif text-[15px] leading-relaxed text-slate-800 focus:ring-0 p-0 overflow-hidden break-words`}
                    style={{ minHeight: '80px' }}
                    onInput={(e) => {
                      const target = e.target as HTMLTextAreaElement;
                      target.style.height = 'auto';
                      target.style.height = `${target.scrollHeight}px`;
                    }}
                  />
                </div>

                {/* Add Clause Button (Between clauses) */}
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddClause(clause.id);
                    }}
                    className="flex items-center justify-center w-6 h-6 bg-white border border-blue-200 text-blue-600 hover:bg-blue-50 hover:text-blue-700 rounded-full shadow-sm"
                    title="Add clause below"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
