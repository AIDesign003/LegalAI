import { Target, AlertTriangle, Info, CheckCircle, GripVertical } from 'lucide-react';
import type { Clause } from '../../../types/contract';

interface ClauseMapProps {
  clauses: Clause[];
  selectedClauseId: string | null;
  onSelectClause: (id: string) => void;
}

export default function ClauseMap({ clauses, selectedClauseId, onSelectClause }: ClauseMapProps) {
  return (
    <div className="h-full flex flex-col bg-slate-50 border-r border-slate-200">
      <div className="p-4 border-b border-slate-200 bg-white">
        <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
          <Target className="w-4 h-4 text-blue-600" />
          Document Structure
        </h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {clauses.map((clause) => (
          <button
            key={clause.id}
            onClick={() => onSelectClause(clause.id)}
            className={`w-full text-left flex items-start gap-2 p-2 rounded-lg transition-colors text-sm
              ${
                selectedClauseId === clause.id
                  ? 'bg-blue-100 text-blue-900 font-medium border border-blue-200 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900 border border-transparent'
              }
            `}
          >
            <GripVertical className="w-4 h-4 text-slate-400 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
            
            <div className="flex-1 truncate">
              <span className="text-xs text-slate-400 font-mono mr-2">{clause.number}</span>
              {clause.title}
            </div>

            {clause.riskLevel === 'high' || clause.riskLevel === 'critical' ? (
              <AlertTriangle className="w-3.5 h-3.5 text-red-500 mt-0.5 flex-shrink-0" />
            ) : clause.riskLevel === 'medium' ? (
              <AlertTriangle className="w-3.5 h-3.5 text-yellow-500 mt-0.5 flex-shrink-0" />
            ) : clause.status === 'approved' ? (
              <CheckCircle className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
            ) : clause.riskLevel === 'info' ? (
              <Info className="w-3.5 h-3.5 text-blue-400 mt-0.5 flex-shrink-0" />
            ) : null}
          </button>
        ))}

        {clauses.length === 0 && (
          <div className="text-center p-4 text-sm text-slate-500">
            No clauses found
          </div>
        )}
      </div>
    </div>
  );
}
