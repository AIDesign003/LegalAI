import { useState } from 'react';
import { Sparkles, AlertTriangle, FileText, ChevronRight, Wand2, ShieldAlert, FileClock, CheckCircle } from 'lucide-react';
import type { Clause } from '../../../types/contract';

interface LegalIntelligenceProps {
  selectedClause: Clause | null;
}

type TabType = 'ai' | 'risks' | 'meta';

export default function LegalIntelligence({ selectedClause }: LegalIntelligenceProps) {
  const [activeTab, setActiveTab] = useState<TabType>('ai');

  if (!selectedClause) {
    return (
      <div className="h-full flex flex-col bg-slate-50 border-l border-slate-200 items-center justify-center p-6 text-center">
        <Sparkles className="w-10 h-10 text-slate-300 mb-4" />
        <h3 className="text-slate-500 font-medium">No Clause Selected</h3>
        <p className="text-sm text-slate-400 mt-2">
          Select a clause from the canvas or map to view AI insights and risks.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white border-l border-slate-200">
      {/* Tabs Header */}
      <div className="flex items-center border-b border-slate-200 px-2 pt-2 bg-slate-50">
        <button
          onClick={() => setActiveTab('ai')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2
            ${activeTab === 'ai' ? 'border-blue-600 text-blue-700 bg-white rounded-t-lg' : 'border-transparent text-slate-600 hover:text-slate-900'}
          `}
        >
          <Wand2 className="w-4 h-4" />
          AI Actions
        </button>
        <button
          onClick={() => setActiveTab('risks')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2
            ${activeTab === 'risks' ? 'border-blue-600 text-blue-700 bg-white rounded-t-lg' : 'border-transparent text-slate-600 hover:text-slate-900'}
          `}
        >
          <ShieldAlert className="w-4 h-4" />
          Risks
          {selectedClause.risks && selectedClause.risks.length > 0 && (
            <span className="bg-red-100 text-red-700 text-[10px] px-1.5 py-0.5 rounded-full font-bold ml-1">
              {selectedClause.risks.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('meta')}
          className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2
            ${activeTab === 'meta' ? 'border-blue-600 text-blue-700 bg-white rounded-t-lg' : 'border-transparent text-slate-600 hover:text-slate-900'}
          `}
        >
          <FileClock className="w-4 h-4" />
          Details
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-4 bg-slate-50">
        
        {/* Selected Clause Context Header */}
        <div className="mb-6 pb-4 border-b border-slate-200">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Target Clause</h3>
          <p className="text-sm font-medium text-slate-900 truncate">{selectedClause.number} {selectedClause.title}</p>
        </div>

        {activeTab === 'ai' && (
          <div className="space-y-3">
            <button className="flex items-start gap-3 w-full p-3 bg-white border border-slate-200 hover:border-blue-300 hover:shadow-sm rounded-xl transition-all text-left">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg shrink-0">
                <Wand2 className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-slate-900">Rewrite Clause</div>
                <div className="text-xs text-slate-500 mt-0.5">Improve clarity and remove ambiguity</div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 mt-1" />
            </button>

            <button className="flex items-start gap-3 w-full p-3 bg-white border border-slate-200 hover:border-blue-300 hover:shadow-sm rounded-xl transition-all text-left">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-slate-900">Simplify Language</div>
                <div className="text-xs text-slate-500 mt-0.5">Convert complex legalese to plain English</div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 mt-1" />
            </button>

            <button className="flex items-start gap-3 w-full p-3 bg-white border border-slate-200 hover:border-blue-300 hover:shadow-sm rounded-xl transition-all text-left">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-slate-900">Expand Coverage</div>
                <div className="text-xs text-slate-500 mt-0.5">Add missing protections and edge cases</div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 mt-1" />
            </button>

             <button className="flex items-start gap-3 w-full p-3 bg-white border border-slate-200 hover:border-blue-300 hover:shadow-sm rounded-xl transition-all text-left">
              <div className="p-2 bg-purple-50 text-purple-600 rounded-lg shrink-0">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-slate-900">Legal Review</div>
                <div className="text-xs text-slate-500 mt-0.5">Run automated compliance check</div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 mt-1" />
            </button>
          </div>
        )}

        {activeTab === 'risks' && (
          <div className="space-y-4">
            {selectedClause.risks && selectedClause.risks.length > 0 ? (
              selectedClause.risks.map((risk, index) => (
                <div key={index} className="bg-white p-4 rounded-xl border border-red-200 shadow-sm relative overflow-hidden">
                  <div className={`absolute top-0 left-0 w-1 h-full ${risk.type === 'critical' ? 'bg-red-600' : 'bg-red-400'}`}></div>
                  <div className="flex gap-3">
                    <AlertTriangle className={`w-5 h-5 shrink-0 ${risk.type === 'critical' ? 'text-red-600' : 'text-red-400'}`} />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 mb-1 capitalize">{risk.type} Risk Detected</h4>
                      <p className="text-sm text-slate-700 mb-3">{risk.message}</p>
                      
                      {risk.suggestion && (
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                          <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Suggested Fix</p>
                          <p className="text-sm text-slate-700 mb-3">{risk.suggestion}</p>
                          <button className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-medium py-1.5 px-3 rounded-md transition-colors">
                            Apply Suggestion
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 text-green-600 mb-3">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-medium text-slate-900">No risks detected</h4>
                <p className="text-xs text-slate-500 mt-1">This clause appears standard.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'meta' && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">Metadata</h4>
              
              <div className="grid grid-cols-2 gap-y-4 gap-x-2">
                <div>
                  <div className="text-xs text-slate-400 mb-1">Status</div>
                  <div className="text-sm font-medium text-slate-900 capitalize flex items-center gap-1.5">
                    <div className={`w-2 h-2 rounded-full ${selectedClause.status === 'approved' ? 'bg-green-500' : selectedClause.status === 'review' ? 'bg-yellow-500' : 'bg-slate-300'}`}></div>
                    {selectedClause.status}
                  </div>
                </div>
                
                <div>
                  <div className="text-xs text-slate-400 mb-1">Clause ID</div>
                  <div className="text-sm font-mono text-slate-600 truncate">{selectedClause.id.slice(0, 8)}</div>
                </div>

                 <div>
                  <div className="text-xs text-slate-400 mb-1">Category</div>
                  <div className="text-sm font-medium text-slate-900">Standard Legalese</div>
                </div>
                
                 <div>
                  <div className="text-xs text-slate-400 mb-1">Jurisdiction</div>
                  <div className="text-sm font-medium text-slate-900">Global</div>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
               <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Firm Analytics</h4>
               <div className="text-sm text-slate-600 flex items-center justify-between py-2 border-b border-slate-100">
                 <span>Used in Contracts</span>
                 <span className="font-semibold text-slate-900">142</span>
               </div>
               <div className="text-sm text-slate-600 flex items-center justify-between py-2">
                 <span>Negotiation Success</span>
                 <span className="font-semibold text-green-600">92%</span>
               </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
