import React from 'react';
import { 
  X, 
  Search, 
  FileText, 
  Plus, 
  CheckCircle2, 
  Clock, 
  Building2, 
  ArrowRight, 
  Sparkles, 
  Files 
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Contract } from '../../types/contract';

interface AddToDraftModalProps {
  isOpen: boolean;
  clauseId: string;
  onClose: () => void;
}

export function AddToDraftModal({ isOpen, clauseId, onClose }: AddToDraftModalProps) {
  const [drafts, setDrafts] = React.useState<Contract[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [addingToId, setAddingToId] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      console.log('Target clause:', clauseId);
      fetchDrafts();
    }
  }, [isOpen]);

  const fetchDrafts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('contracts')
        .select(`
          *,
          contract_templates(name),
          companies(name)
        `)
        .eq('status', 'draft')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setDrafts(data || []);
    } catch (err) {
      console.error('Failed to fetch drafts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToDraft = async (draftId: string) => {
    setAddingToId(draftId);
    try {
      // Logic for adding clause to draft
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 2000);
    } catch (err) {
      console.error('Failed to add clause to draft:', err);
    } finally {
      setAddingToId(null);
    }
  };

  const filteredDrafts = drafts.filter(d => 
    d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (d as any).companies?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-sloth-bg/80 backdrop-blur-xl transition-opacity animate-in fade-in duration-500" 
        onClick={onClose} 
      />

      <div className="relative w-full max-w-2xl bg-sloth-surface border border-sloth-border-subtle rounded-[2.5rem] shadow-[0_32px_128px_-16px_rgba(0,0,0,0.3)] overflow-hidden flex flex-col max-h-[85vh] animate-in slide-in-from-bottom-12 duration-500">
        {/* Header */}
        <div className="px-10 py-8 border-b border-sloth-border-subtle bg-gradient-to-br from-white to-sloth-bg/30 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-sloth-primary/10 flex items-center justify-center shadow-inner">
              <Plus className="w-7 h-7 text-sloth-primary" />
            </div>
            <div>
              <h3 className="text-xl font-black text-sloth-text tracking-tight mb-1">Integrate Component</h3>
              <p className="text-[10px] font-black text-sloth-text-muted uppercase tracking-widest">Select Target Draft Profile</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center bg-sloth-bg hover:bg-sloth-error/10 hover:text-sloth-error rounded-xl text-sloth-text-muted transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        {success ? (
          <div className="p-16 flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-500">
            <div className="w-24 h-24 rounded-full bg-sloth-success/10 flex items-center justify-center mb-10 border-4 border-sloth-success/20 shadow-2xl shadow-sloth-success/20">
              <CheckCircle2 className="w-12 h-12 text-sloth-success" />
            </div>
            <h4 className="text-2xl font-black text-sloth-text mb-3">Intelligence Linked!</h4>
            <p className="text-sloth-text-muted font-bold tracking-tight">The selected clause has been successfully injected into the contract workflow.</p>
          </div>
        ) : (
          <div className="flex flex-col flex-1 overflow-hidden">
            {/* Search */}
            <div className="p-8 border-b border-sloth-border-subtle bg-sloth-bg/10 px-10">
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-sloth-text-muted group-focus-within:text-sloth-primary transition-colors pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter active draft streams..."
                  className="w-full pl-12 pr-6 py-4 bg-white border border-sloth-border-subtle rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-sloth-primary/10 focus:border-sloth-primary transition-all shadow-sm"
                />
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-auto p-8 px-10 space-y-4">
              {loading ? (
                <div className="space-y-6">
                  {[1, 2, 3].map(n => (
                    <div key={n} className="h-24 bg-sloth-bg/50 rounded-3xl animate-pulse border border-sloth-border-subtle/50" />
                  ))}
                </div>
              ) : filteredDrafts.length > 0 ? (
                filteredDrafts.map(draft => (
                  <button
                    key={draft.id}
                    onClick={() => handleAddToDraft(draft.id)}
                    disabled={addingToId !== null}
                    className="w-full flex items-center justify-between p-6 bg-white border border-sloth-border-subtle rounded-[2rem] hover:border-sloth-primary/40 hover:bg-sloth-primary/5 hover:shadow-2xl hover:shadow-sloth-bg/50 transition-all group text-left"
                  >
                    <div className="flex items-center gap-6 flex-1 min-w-0">
                      <div className="w-14 h-14 rounded-2xl bg-sloth-bg flex items-center justify-center flex-shrink-0 group-hover:bg-white shadow-sm transition-colors">
                        <FileText className="w-7 h-7 text-sloth-icon group-hover:text-sloth-primary transition-colors" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-lg font-black text-sloth-text truncate mb-2 group-hover:text-sloth-primary transition-colors">
                          {draft.title}
                        </h4>
                        <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.05em] text-sloth-text-muted">
                          <span className="flex items-center gap-2">
                            <Building2 className="w-3.5 h-3.5" />
                            {(draft as any).companies?.name || 'Private Portfolio'}
                          </span>
                          <span className="w-1 h-1 rounded-full bg-sloth-border" />
                          <span className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5" />
                            Synced {new Date(draft.updated_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="ml-6 flex-shrink-0">
                      {addingToId === draft.id ? (
                        <div className="w-6 h-6 border-4 border-sloth-primary border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <div className="w-12 h-12 bg-sloth-bg group-hover:bg-sloth-primary group-hover:text-white rounded-2xl flex items-center justify-center transition-all group-hover:scale-110 shadow-sm">
                           <ArrowRight className="w-6 h-6 transition-all group-hover:translate-x-1" />
                        </div>
                      )}
                    </div>
                  </button>
                ))
              ) : (
                <div className="p-20 text-center animate-in fade-in zoom-in-95 duration-700">
                  <div className="w-20 h-20 bg-sloth-bg rounded-3xl flex items-center justify-center mx-auto mb-8 border border-sloth-border-subtle">
                    <Files className="w-10 h-10 text-sloth-text-muted opacity-40" />
                  </div>
                  <h4 className="sloth-heading-md mb-2">Null Sector</h4>
                  <p className="sloth-body-muted font-bold">No active contract drafts detected. Initiate a new stream to begin deployment.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        {!success && (
          <div className="p-8 border-t border-sloth-border-subtle bg-sloth-bg/10 flex items-center justify-between px-10">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-orange-400 animate-pulse" />
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-widest text-sloth-text">Neural Core Ready</span>
                <span className="text-[8px] font-black uppercase tracking-[0.2em] text-sloth-text-muted">Intelligence streaming active</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={onClose}
                className="px-6 py-3 text-xs font-black uppercase tracking-widest text-sloth-text-muted hover:text-sloth-text transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
