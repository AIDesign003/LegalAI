import { 
  Star, 
  Plus, 
  Eye, 
  FileText, 
  Clock, 
  Zap, 
  ShieldCheck 
} from 'lucide-react';

interface ClauseCardProps {
  clause: any;
  onClick: () => void;
  onFavorite: (id: string) => void;
  onAddToDraft: (id: string) => void;
  compact?: boolean;
}

export function ClauseCard({ clause, onClick, onFavorite, onAddToDraft, compact }: ClauseCardProps) {
  const riskColor = {
    low: 'text-sloth-success bg-sloth-success/10 border-sloth-success/20',
    medium: 'text-sloth-warning bg-sloth-warning/10 border-sloth-warning/20',
    high: 'text-sloth-error bg-sloth-error/10 border-sloth-error/20',
  }[clause.riskLevel as 'low' | 'medium' | 'high'] || 'text-sloth-text-muted bg-sloth-bg border-sloth-border-subtle';

  if (compact) {
    return (
      <div 
        onClick={onClick}
        className="group bg-sloth-surface border border-sloth-border-subtle rounded-2xl p-5 flex items-center justify-between hover:border-sloth-primary/40 hover:shadow-xl hover:shadow-sloth-bg/50 transition-all cursor-pointer animate-in fade-in zoom-in-95 duration-300"
      >
        <div className="flex items-center gap-5 flex-1 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-sloth-bg flex items-center justify-center flex-shrink-0 group-hover:bg-sloth-primary/10 transition-colors">
            <FileText className="w-6 h-6 text-sloth-icon group-hover:text-sloth-primary transition-colors" />
          </div>
          <div className="min-w-0">
            <h4 className="text-base font-bold text-sloth-text truncate mb-1 group-hover:text-sloth-primary transition-colors">{clause.title}</h4>
            <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-sloth-text-muted">
              <span>{clause.category}</span>
              <span className="w-1 h-1 rounded-full bg-sloth-border" />
              <span className="text-sloth-primary/70">Used {clause.usageCount} times</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 ml-6">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onFavorite(clause.id);
            }}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all ${clause.isFavorite ? 'text-orange-500 bg-orange-500/10' : 'text-sloth-text-muted hover:bg-sloth-bg'}`}
          >
            <Star className={`w-5 h-5 ${clause.isFavorite ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToDraft(clause.id);
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-sloth-primary text-white rounded-xl text-xs font-black uppercase tracking-widest hover:opacity-90 shadow-lg shadow-sloth-primary/20 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            Integrate
          </button>
        </div>
      </div>
    );
  }

  return (
    <div 
      onClick={onClick}
      className="group bg-sloth-surface border border-sloth-border-subtle rounded-[2rem] p-8 hover:border-sloth-primary/40 hover:shadow-2xl hover:shadow-sloth-bg/80 transition-all cursor-pointer flex flex-col h-full relative overflow-hidden"
    >
      {/* Decorative Gradient Background */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-sloth-primary/10 to-transparent rounded-bl-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={`px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest shadow-sm ${riskColor}`}>
            {clause.riskLevel} Assessment
          </div>
          {clause.isRequired && (
            <div className="px-3 py-1.5 rounded-xl bg-sloth-primary/10 border border-sloth-primary/20 text-sloth-primary text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5" />
              Core Clause
            </div>
          )}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onFavorite(clause.id);
          }}
          className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all ${clause.isFavorite ? 'text-orange-500 bg-orange-500/10 shadow-inner' : 'text-sloth-text-muted hover:bg-sloth-bg'}`}
        >
          <Star className={`w-5 h-5 ${clause.isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      <h3 className="text-xl font-black text-sloth-text mb-3 leading-tight line-clamp-2 group-hover:text-sloth-primary transition-colors">{clause.title}</h3>
      <p className="text-sloth-text-muted text-sm font-bold leading-relaxed line-clamp-3 mb-8 flex-grow">{clause.description}</p>

      <div className="grid grid-cols-2 gap-4 pt-6 border-t border-sloth-border-subtle/50 mb-8">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-tight text-sloth-text-muted">
          <Zap className="w-4 h-4 text-orange-400" />
          <span>{clause.usageCount} Deployments</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-tight text-sloth-text-muted justify-end">
          <Clock className="w-4 h-4 text-sloth-icon" />
          <span>Rev. {clause.lastUpdated}</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddToDraft(clause.id);
          }}
          className="flex-1 flex items-center justify-center gap-3 py-4 bg-sloth-primary text-white rounded-2xl text-xs font-black uppercase tracking-widest shadow-xl shadow-sloth-primary/30 hover:opacity-95 hover:translate-y-[-2px] transition-all active:translate-y-0"
        >
          <Plus className="w-4 h-4" />
          Deploy Clause
        </button>
        <button
          onClick={onClick}
          className="w-14 h-14 bg-sloth-bg flex items-center justify-center text-sloth-text rounded-2xl hover:bg-white hover:shadow-xl transition-all border border-transparent hover:border-sloth-border-subtle"
          title="Open Inspection"
        >
          <Eye className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
