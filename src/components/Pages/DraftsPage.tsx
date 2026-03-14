import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import type { Contract } from '../../types/contract';
import { StatusBadge } from '../ui/StatusBadge';
import {
  Search,
  User,
  Clock,
  FileText,
  Plus,
  LayoutGrid,
  LayoutList,
  Trash2,
  Download,
  ChevronRight
} from 'lucide-react';

interface DraftsPageProps {
  onEditContract: (contract: Contract) => void;
  onExportContract?: (id: string) => void;
  onNewContract?: () => void;
}

interface DraftItem extends Contract {
  uiType: string;
  uiPartyA: string;
  uiPartyB: string;
  uiStatus: string;
  uiProgress: number;
  uiClausesCount: number;
  assignee?: string;
}

export default function DraftsPage({ onEditContract, onExportContract, onNewContract }: DraftsPageProps) {
  const { user } = useAuth();
  const [drafts, setDrafts] = useState<DraftItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'drafting' | 'review' | 'completed'>('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  useEffect(() => {
    fetchDrafts();
  }, [user]);

  const fetchDrafts = async () => {
    setLoading(true);
    try {
      if (user) {
        const { data, error } = await supabase
          .from('contracts')
          .select(`
            *,
            contract_templates(name, category),
            companies(name)
          `)
          .eq('user_id', user.id)
          .order('updated_at', { ascending: false });

        if (!error && data && data.length > 0) {
          setDrafts(data.map((d: any) => ({
            ...d,
            uiType: d.contract_templates?.name || 'Custom Agreement',
            uiPartyA: d.companies?.name || 'My Company',
            uiPartyB: d.form_data?.party_b_name || d.form_data?.counterparty_name || 'Counterparty',
            uiStatus: d.status === 'draft' ? 'drafting' : 'completed',
            uiProgress: 65,
            uiClausesCount: 12,
            user_id: d.user_id || user.id,
            company_id: d.company_id || 'mock-company',
            template_id: d.template_id || 'mock-template',
            form_data: d.form_data || {},
            content: d.content || '',
            version: d.version || 1,
          })));
        } else {
          throw new Error('No data or error');
        }
      } else {
        throw new Error('No user');
      }
    } catch (err) {
      console.error('Error fetching drafts:', err);
      setDrafts([]);
    }

    setLoading(false);
  };

  const deleteDraft = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this draft?')) return;
    
    if (user) {
      await supabase.from('contracts').delete().eq('id', id);
    }
    setDrafts(drafts.filter(d => d.id !== id));
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const filteredDrafts = drafts.filter((draft) => {
    const term = searchQuery.toLowerCase();
    const matchesSearch =
      draft.title.toLowerCase().includes(term) ||
      draft.uiType.toLowerCase().includes(term) ||
      draft.uiPartyA.toLowerCase().includes(term) ||
      draft.uiPartyB.toLowerCase().includes(term);

    const matchesFilter = filterStatus === 'all' || draft.uiStatus === filterStatus;

    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-sloth-bg">
        <div className="w-10 h-10 border-4 border-sloth-primary/20 border-t-sloth-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-sloth-bg">
      {/* Header */}
      <div className="border-b border-sloth-border-subtle bg-sloth-surface px-8 py-10">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="sloth-heading-xl mb-2">My Drafts</h1>
            <p className="sloth-body-muted">
              Manage and continue working on your contract drafts
            </p>
          </div>
          <button
            onClick={onNewContract}
            className="sloth-btn sloth-btn-primary"
          >
            <Plus className="w-5 h-5" />
            <span>New Contract</span>
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative flex-1 w-full max-w-lg">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-sloth-text-muted" />
            <input
              type="text"
              placeholder="Search drafts by title or party..."
              className="w-full sloth-input h-12 pl-12"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="flex bg-sloth-surface-subtle p-1 rounded-xl">
              {['all', 'drafting', 'review', 'completed'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status as any)}
                  className={`px-4 py-2 rounded-lg text-sm font-bold capitalize transition-all ${
                    filterStatus === status 
                      ? 'bg-sloth-surface shadow-sloth-shadow-sm text-sloth-primary' 
                      : 'text-sloth-text-muted hover:text-sloth-text'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
            <div className="h-8 w-px bg-sloth-border-subtle mx-1" />
            <div className="flex bg-sloth-surface-subtle p-1 rounded-xl">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-sloth-surface shadow-sloth-shadow-sm text-sloth-primary' : 'text-sloth-text-muted hover:text-sloth-text'}`}
              >
                <LayoutGrid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-sloth-surface shadow-sloth-shadow-sm text-sloth-primary' : 'text-sloth-text-muted hover:text-sloth-text'}`}
              >
                <LayoutList className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-8">
        {viewMode === 'list' ? (
          <div className="space-y-4 max-w-6xl mx-auto">
            {filteredDrafts.map((draft) => (
              <div
                key={draft.id}
                onClick={() => onEditContract(draft)}
                className="sloth-card p-6 flex items-center gap-6 cursor-pointer hover:shadow-sloth-shadow-card-hover group"
              >
                <div className="w-12 h-12 rounded-xl bg-sloth-bg flex items-center justify-center flex-shrink-0 group-hover:bg-sloth-primary/10 transition-colors">
                  <FileText className="w-6 h-6 text-sloth-text-muted group-hover:text-sloth-primary" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-bold text-lg truncate">{draft.title}</h3>
                    <StatusBadge status={draft.uiStatus as any} />
                  </div>
                  <div className="flex items-center gap-4 text-sm text-sloth-text-secondary">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      {formatDate(draft.updated_at)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <User className="w-4 h-4" />
                      {draft.assignee || 'Me'}
                    </span>
                  </div>
                </div>

                <div className="hidden lg:flex items-center gap-8 px-8 border-x border-sloth-border-subtle">
                  <div className="w-32">
                    <p className="sloth-caption mb-1">Party A</p>
                    <p className="font-bold truncate text-sm">{draft.uiPartyA}</p>
                  </div>
                  <div className="w-32">
                    <p className="sloth-caption mb-1">Party B</p>
                    <p className="font-bold truncate text-sm">{draft.uiPartyB}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onExportContract && onExportContract(draft.id);
                    }}
                    className="p-2 text-sloth-text-secondary hover:text-sloth-primary hover:bg-sloth-primary/10 rounded-lg transition-all"
                    title="Export"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                  <button
                    onClick={(e) => deleteDraft(draft.id, e)}
                    className="p-2 text-sloth-text-secondary hover:text-sloth-error hover:bg-sloth-error/10 rounded-lg transition-all"
                    title="Delete"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                  <ChevronRight className="w-5 h-5 text-sloth-text-muted group-hover:text-sloth-text group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredDrafts.map((draft) => (
              <div
                key={draft.id}
                onClick={() => onEditContract(draft)}
                className="sloth-card p-0 flex flex-col cursor-pointer hover:shadow-sloth-shadow-card-hover group"
              >
                <div className="p-6 flex-1">
                  <div className="flex items-start justify-between mb-6">
                    <div className="w-12 h-12 rounded-xl bg-sloth-bg flex items-center justify-center group-hover:bg-sloth-primary/10 transition-colors">
                      <FileText className="w-6 h-6 text-sloth-text-muted group-hover:text-sloth-primary" />
                    </div>
                    <StatusBadge status={draft.uiStatus as any} />
                  </div>
                  <h3 className="font-bold text-lg mb-4 line-clamp-2 h-14 group-hover:text-sloth-primary transition-colors">
                    {draft.title}
                  </h3>
                  <div className="space-y-4">
                     <div className="flex justify-between items-center text-sm">
                        <span className="text-sloth-text-secondary">Type</span>
                        <span className="font-bold">{draft.uiType}</span>
                     </div>
                     <div className="flex justify-between items-center text-sm">
                        <span className="text-sloth-text-secondary">Last Modified</span>
                        <span className="font-bold">{formatDate(draft.updated_at)}</span>
                     </div>
                  </div>
                </div>
                
                <div className="bg-sloth-surface-subtle p-3 flex divide-x border-t border-sloth-border-subtle">
                   <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onExportContract && onExportContract(draft.id);
                    }}
                    className="flex-1 py-2 flex items-center justify-center gap-2 text-sloth-text-secondary hover:text-sloth-primary transition-colors sloth-caption font-bold"
                   >
                     <Download className="w-4 h-4" />
                     Export
                   </button>
                   <button
                    onClick={(e) => deleteDraft(draft.id, e)}
                    className="flex-1 py-2 flex items-center justify-center gap-2 text-sloth-text-secondary hover:text-sloth-error transition-colors sloth-caption font-bold"
                   >
                     <Trash2 className="w-4 h-4" />
                     Delete
                   </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredDrafts.length === 0 && (
          <div className="py-24 text-center">
            <div className="w-20 h-20 bg-sloth-bg rounded-3xl flex items-center justify-center mx-auto mb-6">
              <FileText className="w-10 h-10 text-sloth-text-muted" />
            </div>
            <h3 className="sloth-heading-md mb-2">No drafts found</h3>
            <p className="sloth-body-muted mb-8">
              {searchQuery ? 'Try matching another title or party' : 'Get started by creating your first contract draft'}
            </p>
            {!searchQuery && (
              <button
                onClick={onNewContract}
                className="sloth-btn sloth-btn-primary"
              >
                <Plus className="w-5 h-5" />
                <span>Create New Contract</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}