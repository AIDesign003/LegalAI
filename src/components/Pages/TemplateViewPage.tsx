import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import {
  ArrowLeft,
  FileText,
  Download,
  Copy,
  Star,
  Edit,
  MoreVertical,
  Clock,
  TrendingUp,
  Eye,
  Scale,
  BookOpen,
  History,
} from 'lucide-react';
import { TemplatePreview } from '../templates/TemplatePreview';

interface TemplateViewPageProps {
  templateId: string;
  onBack: () => void;
  onUseTemplate: (id: string) => void;
  onEditTemplate: (id: string) => void;
}

export default function TemplateViewPage({ templateId, onBack, onUseTemplate, onEditTemplate }: TemplateViewPageProps) {
  const [template, setTemplate] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'preview' | 'details' | 'usage' | 'versions'>('preview');
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    fetchTemplate();
  }, [templateId]);

  const fetchTemplate = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('contract_templates')
      .select('*')
      .eq('id', templateId)
      .single();

    if (!error && data) {
      const templateData = data as any;
      setTemplate({
        ...templateData,
        jurisdiction: 'India',
        version: '1.0',
        status: 'active',
        lastUpdated: new Date(templateData.created_at).toLocaleDateString(),
        createdBy: 'System Architect',
        createdAt: new Date(templateData.created_at).toLocaleDateString(),
        clauseCount: (templateData.form_schema as any[] || []).length,
        usageCount: 247,
        rating: 4.8,
        ratingCount: 32,
        isFavorite: false,
        tags: [templateData.category, 'Legal', 'Standard'],
        clauses: [], 
        versions: [
          { version: '1.0', date: new Date(templateData.created_at).toLocaleDateString(), changes: 'Initial release' }
        ],
        usageStats: {
          last30Days: 47,
          last7Days: 12,
          peakUsageDay: 'Monday',
          topUsers: ['Priya Sharma', 'Rahul Verma', 'Anjali Patel'],
        }
      });
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-sloth-bg">
        <div className="w-12 h-12 border-4 border-sloth-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-sloth-bg p-8 text-center">
        <div className="w-20 h-20 bg-sloth-surface rounded-3xl flex items-center justify-center mb-6 shadow-xl">
           <FileText className="w-10 h-10 text-sloth-text-muted" />
        </div>
        <h2 className="sloth-heading-md mb-2">Template not found</h2>
        <p className="sloth-body-muted mb-8">The template you are looking for does not exist or has been removed.</p>
        <button onClick={onBack} className="sloth-btn sloth-btn-primary px-8">Return to Library</button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-sloth-bg">
      {/* Header */}
      <div className="border-b border-sloth-border-subtle bg-sloth-surface flex-shrink-0">
        <div className="px-8 py-8">
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={onBack}
              className="p-2 hover:bg-sloth-bg rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-sloth-text-secondary" />
            </button>
          </div>

          <div className="flex items-start justify-between">
            <div className="flex items-start gap-6">
              <div className="w-16 h-16 bg-sloth-primary/10 rounded-2xl flex items-center justify-center flex-shrink-0">
                <FileText className="w-8 h-8 text-sloth-primary" />
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <h1 className="sloth-heading-xl mb-0">{template.name}</h1>
                  <span className="sloth-badge sloth-badge-success">Active</span>
                  <span className="sloth-badge bg-sloth-bg">v{template.version}</span>
                </div>
                <p className="sloth-body-muted max-w-3xl">{template.description}</p>
                <div className="flex flex-wrap gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <Scale className="w-4 h-4 text-sloth-icon" />
                    <span className="sloth-body-muted">{template.jurisdiction}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-sloth-icon" />
                    <span className="sloth-body-muted">{template.category}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-sloth-success" />
                    <span className="font-bold">{template.usageCount} uses</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-orange-400 fill-orange-400" />
                    <span className="font-bold">{template.rating} ({template.ratingCount})</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button className="sloth-btn sloth-btn-secondary h-11">
                <Star className={`w-4 h-4 ${template.isFavorite ? 'fill-orange-400 text-orange-400' : ''}`} />
                <span>{template.isFavorite ? 'Favorited' : 'Favorite'}</span>
              </button>
              <button
                onClick={() => onUseTemplate(templateId)}
                className="sloth-btn sloth-btn-primary h-11"
              >
                <FileText className="w-4 h-4" />
                <span>Use Template</span>
              </button>
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="w-11 h-11 sloth-btn sloth-btn-secondary p-0 flex items-center justify-center"
                >
                  <MoreVertical className="w-5 h-5" />
                </button>
                {showMenu && (
                  <div className="absolute right-0 top-14 w-48 bg-sloth-surface border border-sloth-border shadow-xl rounded-xl py-2 z-10 transition-all">
                    <button
                      onClick={() => onEditTemplate(templateId)}
                      className="w-full px-4 py-2 text-left hover:bg-sloth-bg flex items-center gap-3 sloth-body"
                    >
                      <Edit className="w-4 h-4" />
                      Edit Template
                    </button>
                    <button className="w-full px-4 py-2 text-left hover:bg-sloth-bg flex items-center gap-3 sloth-body">
                      <Copy className="w-4 h-4" />
                      Duplicate
                    </button>
                    <button className="w-full px-4 py-2 text-left hover:bg-sloth-bg flex items-center gap-3 sloth-body">
                      <Download className="w-4 h-4" />
                      Export JSON
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-8 flex items-center gap-2">
          {[
            { id: 'preview', label: 'Preview', icon: Eye },
            { id: 'details', label: 'Details', icon: FileText },
            { id: 'usage', label: 'Usage', icon: TrendingUp },
            { id: 'versions', label: 'Versions', icon: History },
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-6 py-4 border-b-2 transition-all flex items-center gap-2 sloth-caption font-bold ${
                  activeTab === tab.id
                    ? 'border-sloth-primary text-sloth-primary'
                    : 'border-transparent text-sloth-text-muted hover:text-sloth-text'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-10">
        <div className="max-w-6xl mx-auto">
          {activeTab === 'preview' && (
            <TemplatePreview
              clauses={template.clauses}
              templateName={template.name}
              mode="outline"
            />
          )}

          {activeTab === 'details' && (
            <div className="grid grid-cols-3 gap-8">
              <div className="col-span-2 space-y-8">
                <div className="sloth-card p-8 bg-sloth-surface">
                   <h3 className="sloth-heading-md mb-6">Clause Structure</h3>
                   <div className="space-y-4">
                     {template.clauses.map((clause: any) => (
                       <div key={clause.id} className="flex items-center justify-between p-4 bg-sloth-bg/30 rounded-xl">
                          <div className="flex items-center gap-4">
                            <span className="font-bold sloth-text-muted">{clause.order}</span>
                            <div>
                               <p className="font-bold">{clause.title}</p>
                               <p className="sloth-caption">{clause.description}</p>
                            </div>
                          </div>
                          {clause.required ? <span className="sloth-badge sloth-badge-primary">Required</span> : <span className="sloth-badge bg-sloth-bg">Optional</span>}
                       </div>
                     ))}
                   </div>
                </div>
              </div>
              
              <div className="space-y-8">
                <div className="sloth-card p-6 bg-sloth-surface">
                   <h4 className="sloth-body font-bold mb-4">Metadata</h4>
                   <dl className="space-y-4">
                      <div>
                        <dt className="sloth-caption mb-1">Created By</dt>
                        <dd className="font-semibold">{template.createdBy}</dd>
                      </div>
                      <div>
                        <dt className="sloth-caption mb-1">Created Date</dt>
                        <dd className="font-semibold">{template.createdAt}</dd>
                      </div>
                      <div className="pt-4 border-t border-sloth-border-subtle">
                         <div className="flex flex-wrap gap-2">
                           {template.tags.map((tag: any) => (
                             <span key={tag} className="sloth-caption font-bold bg-sloth-bg px-2 py-1 rounded">
                               #{tag}
                             </span>
                           ))}
                         </div>
                      </div>
                   </dl>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'usage' && (
             <div className="space-y-8">
                <div className="grid grid-cols-4 gap-6">
                  <div className="sloth-card p-6 text-center bg-sloth-surface">
                    <p className="sloth-caption mb-2">Total Uses</p>
                    <p className="text-4xl font-bold">{template.usageCount}</p>
                  </div>
                  <div className="sloth-card p-6 text-center bg-sloth-surface">
                    <p className="sloth-caption mb-2">Last 30 Days</p>
                    <p className="text-4xl font-bold">{template.usageStats.last30Days}</p>
                  </div>
                  <div className="sloth-card p-6 text-center bg-sloth-surface">
                    <p className="sloth-caption mb-2">Last 7 Days</p>
                    <p className="text-4xl font-bold">{template.usageStats.last7Days}</p>
                  </div>
                  <div className="sloth-card p-6 text-center bg-sloth-surface">
                    <p className="sloth-caption mb-2">Reputation</p>
                    <p className="text-4xl font-bold">{template.rating}</p>
                  </div>
                </div>
                
                <div className="sloth-card p-8 bg-sloth-surface">
                   <h3 className="sloth-heading-md mb-6">Top Drafts by Power Users</h3>
                   <div className="space-y-4">
                      {template.usageStats.topUsers.map((user: any, i: number) => (
                        <div key={user} className="flex items-center justify-between p-4 border border-sloth-border-subtle rounded-xl">
                           <div className="flex items-center gap-4">
                             <div className="w-10 h-10 rounded-full bg-sloth-primary/10 flex items-center justify-center font-bold text-sloth-primary">
                                {user.charAt(0)}
                             </div>
                             <span className="font-bold">{user}</span>
                           </div>
                           <span className="sloth-caption font-bold">{25 - i*7} implementations</span>
                        </div>
                      ))}
                   </div>
                </div>
             </div>
          )}

          {activeTab === 'versions' && (
             <div className="sloth-card border-none bg-sloth-surface overflow-hidden">
                <div className="bg-sloth-bg/50 px-8 py-6 border-b border-sloth-border-subtle">
                   <h3 className="sloth-heading-md mb-1">Version Timeline</h3>
                   <p className="sloth-caption text-sloth-text-muted">Track iterative improvements to this template</p>
                </div>
                <div className="p-8">
                   <div className="space-y-8 relative before:absolute before:left-4 before:top-2 before:bottom-0 before:w-0.5 before:bg-sloth-border-subtle">
                      {template.versions.map((v: any, i: number) => (
                        <div key={v.version} className="relative pl-12">
                           <div className={`absolute left-0 top-1 w-8 h-8 rounded-full border-4 border-sloth-surface flex items-center justify-center z-10 ${i === 0 ? 'bg-sloth-primary' : 'bg-sloth-border'}`}>
                              <Clock className={`w-3 h-3 ${i === 0 ? 'text-white' : 'text-white'}`} />
                           </div>
                           <div className="space-y-1">
                              <div className="flex items-center gap-3">
                                <p className="font-bold text-lg">v{v.version}</p>
                                <span className="sloth-caption font-bold text-sloth-text-muted">{v.date}</span>
                                {i === 0 && <span className="sloth-badge sloth-badge-primary">Current</span>}
                              </div>
                              <p className="sloth-body-muted">{v.changes}</p>
                              <button className="sloth-link sloth-caption font-bold mt-2">View version diff</button>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
