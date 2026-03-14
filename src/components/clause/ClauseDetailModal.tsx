import React from 'react';
import { 
  X, 
  Star, 
  Plus, 
  Copy, 
  CheckCircle2, 
  History, 
  FileText, 
  Scale, 
  Eye, 
  ShieldCheck, 
  Download, 
  Users 
} from 'lucide-react';

interface ClauseDetailModalProps {
  clause: any;
  onClose: () => void;
  onFavorite: (id: string) => void;
  onAddToDraft: (id: string) => void;
}

export function ClauseDetailModal({ clause, onClose, onFavorite, onAddToDraft }: ClauseDetailModalProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(clause.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const riskColor = {
    low: 'text-sloth-success bg-sloth-success/10 border-sloth-success/20',
    medium: 'text-sloth-warning bg-sloth-warning/10 border-sloth-warning/20',
    high: 'text-sloth-error bg-sloth-error/10 border-sloth-error/20',
  }[clause.riskLevel as 'low' | 'medium' | 'high'] || 'text-sloth-text-muted bg-sloth-bg border-sloth-border-subtle';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 lg:p-8">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-sloth-bg/80 backdrop-blur-xl transition-opacity animate-in fade-in duration-500" 
        onClick={onClose} 
      />

      {/* Modal Container */}
      <div 
        className="relative w-full max-w-5xl bg-sloth-surface border border-sloth-border-subtle rounded-[2.5rem] shadow-[0_32px_128px_-16px_rgba(0,0,0,0.3)] overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 slide-in-from-bottom-8 duration-500"
      >
        {/* Header */}
        <div className="px-10 py-8 border-b border-sloth-border-subtle bg-gradient-to-br from-white to-sloth-bg/30 flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-4">
              <span className={`px-4 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest shadow-sm ${riskColor}`}>
                {clause.riskLevel} Assessment
              </span>
              <span className="px-4 py-1.5 rounded-xl bg-sloth-primary/10 border border-sloth-primary/20 text-sloth-primary text-[10px] font-black uppercase tracking-widest shadow-sm">
                Rev. {clause.version}
              </span>
              {clause.isRequired && (
                <span className="px-4 py-1.5 rounded-xl bg-sloth-success/10 border border-sloth-success/20 text-sloth-success text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-sm">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Privileged
                </span>
              )}
            </div>
            <h2 className="text-3xl font-black text-sloth-text tracking-tight mb-3 leading-tight">{clause.title}</h2>
            <div className="flex items-center gap-6 text-sloth-text-muted text-xs font-black uppercase tracking-widest">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-sloth-icon" />
                <span>{clause.category}</span>
              </div>
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-sloth-icon" />
                <span>{clause.jurisdiction} Entity</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-sloth-icon" />
                <span>By {clause.approvedBy}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onFavorite(clause.id)}
              className={`w-12 h-12 flex items-center justify-center rounded-2xl transition-all ${clause.isFavorite ? 'text-orange-500 bg-orange-500/10 shadow-inner' : 'text-sloth-text-muted hover:bg-sloth-bg'}`}
            >
              <Star className={`w-6 h-6 ${clause.isFavorite ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="w-12 h-12 flex items-center justify-center bg-sloth-bg hover:bg-sloth-error/10 hover:text-sloth-error rounded-2xl text-sloth-text-muted transition-all"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-auto p-10 grid grid-cols-1 lg:grid-cols-4 gap-12">
          {/* Main Clause Area */}
          <div className="lg:col-span-3 space-y-12">
            <section>
              <div className="flex items-center justify-between mb-6">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-sloth-text-muted">Structured Intelligence Content</h4>
                <button
                  onClick={handleCopy}
                  className={`flex items-center gap-3 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${copied ? 'bg-sloth-success text-white shadow-xl shadow-sloth-success/30' : 'bg-sloth-primary text-white shadow-xl shadow-sloth-primary/20 hover:opacity-90'}`}
                >
                  {copied ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Captured!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy Fragment
                    </>
                  )}
                </button>
              </div>
              <div className="relative group">
                <div className="bg-sloth-bg/40 border border-sloth-border-subtle rounded-3xl p-8 font-mono text-base leading-relaxed text-sloth-text-secondary whitespace-pre-wrap select-all shadow-inner">
                  {clause.content}
                </div>
              </div>
            </section>

            <section className="bg-white p-8 rounded-[2rem] border border-sloth-border-subtle shadow-sm">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-sloth-text-muted mb-6">Strategic Context</h4>
              <p className="text-sloth-text-secondary leading-relaxed font-bold text-lg">
                {clause.description}
              </p>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {clause.variables && clause.variables.length > 0 && (
                <section>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-sloth-text-muted mb-6">Required Parameters</h4>
                  <div className="flex flex-wrap gap-3">
                    {clause.variables.map((v: string) => (
                      <span key={v} className="px-4 py-2 bg-sloth-primary/5 border border-sloth-primary/20 text-sloth-primary rounded-xl text-xs font-black font-mono tracking-tighter shadow-sm">
                        {"{"}{v}{"}"}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              <section>
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-sloth-text-muted mb-6">Discovery Tags</h4>
                <div className="flex flex-wrap gap-3">
                  {clause.tags.map((tag: string) => (
                    <span key={tag} className="px-4 py-2 bg-sloth-bg border border-sloth-border-subtle rounded-xl text-[10px] font-black uppercase tracking-widest text-sloth-text-muted hover:bg-white hover:text-sloth-primary hover:border-sloth-primary/30 transition-all cursor-default">
                      #{tag}
                    </span>
                  ))}
                </div>
              </section>
            </div>
          </div>

          {/* Sidebar Area */}
          <div className="space-y-8">
            <div className="bg-sloth-primary shadow-2xl shadow-sloth-primary/30 rounded-[2rem] p-8 text-white relative overflow-hidden group">
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000" />
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] mb-8 opacity-60">Deployment Matrix</h4>
              <div className="space-y-4 relative z-10">
                <button 
                  onClick={() => onAddToDraft(clause.id)}
                  className="w-full flex items-center justify-center gap-3 py-4 bg-white text-sloth-primary rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-sloth-bg hover:scale-[1.02] transition-all active:scale-98 shadow-xl"
                >
                  <Plus className="w-5 h-5" />
                  Inject into Draft
                </button>
                <button className="w-full flex items-center justify-center gap-3 py-4 bg-white/10 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-white/20 transition-all border border-white/20">
                  <Download className="w-5 h-5" />
                  Export .docx
                </button>
              </div>
            </div>

            <div className="sloth-card bg-sloth-bg/20 p-8 rounded-[2rem]">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-sloth-text-muted mb-8">Performance Analytics</h4>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <History className="w-5 h-5 text-sloth-primary" />
                    <span className="text-[10px] font-black uppercase tracking-wider text-sloth-text-muted">Last Revision</span>
                  </div>
                  <span className="text-xs font-black text-sloth-text">{clause.lastUpdated}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Users className="w-5 h-5 text-indigo-500" />
                    <span className="text-[10px] font-black uppercase tracking-wider text-sloth-text-muted">Implementation</span>
                  </div>
                  <span className="text-xs font-black text-sloth-text">{clause.usageCount} times</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Star className="w-5 h-5 text-orange-400" />
                    <span className="text-[10px] font-black uppercase tracking-wider text-sloth-text-muted">Integrity Score</span>
                  </div>
                  <span className="text-xs font-black text-sloth-text">{clause.rating} / 5.0</span>
                </div>
              </div>
            </div>

            <button className="w-full flex items-center justify-center gap-3 py-5 text-sloth-primary text-[10px] font-black uppercase tracking-[0.2em] hover:bg-sloth-primary/5 rounded-2xl transition-all group">
              <Eye className="w-5 h-5 transition-transform group-hover:scale-125" />
              Audit log history
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
