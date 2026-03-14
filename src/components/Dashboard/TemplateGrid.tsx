import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { FileText, Lock, Plus, Eye, Star, Info } from 'lucide-react';
import type { ContractTemplate } from '../../types/contract';

interface TemplateGridProps {
  onSelectTemplate: (template: ContractTemplate) => void;
  onViewTemplate?: (id: string) => void;
}

export default function TemplateGrid({ onSelectTemplate, onViewTemplate }: TemplateGridProps) {
  const { userProfile } = useAuth();
  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    const { data, error } = await supabase
      .from('contract_templates')
      .select('*')
      .eq('is_active', true)
      .order('name');

    if (!error && data) {
      setTemplates(data as ContractTemplate[]);
    } else {
      setTemplates([]);
    }

    setLoading(false);
  };

  const categories = ['All', 'Employment', 'Business', 'Legal', 'Investment'];

  const filteredTemplates = selectedCategory === 'All'
    ? templates
    : templates.filter(t => t.category === selectedCategory);

  const canAccessTemplate = (template: ContractTemplate) => {
    if (!userProfile) return true; // Default to true for demo if no profile

    const tierOrder = { free: 0, pro: 1, enterprise: 2 };
    const userTier = userProfile.subscription_tier || 'free';
    const reqTier = template.required_tier || 'free';
    return (tierOrder as any)[userTier] >= (tierOrder as any)[reqTier];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-sloth-primary/20 border-t-sloth-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Category Pills */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-5 py-2 rounded-full font-bold whitespace-nowrap transition-all text-sm ${
              selectedCategory === category
                ? 'bg-sloth-primary text-white shadow-lg shadow-sloth-primary/20'
                : 'bg-sloth-surface text-sloth-text-secondary hover:bg-sloth-bg-subtle border border-sloth-border-subtle'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredTemplates.map((template) => {
          const hasAccess = canAccessTemplate(template);

          return (
            <div
              key={template.id}
              className={`group sloth-card p-0 overflow-hidden flex flex-col transition-all duration-300 hover:shadow-sloth-shadow-card-hover ${
                !hasAccess ? 'opacity-75 grayscale-[0.5]' : ''
              }`}
            >
              <div className="p-6 flex-1">
                <div className="flex items-start justify-between mb-6">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${hasAccess ? 'bg-sloth-primary/10 text-sloth-primary' : 'bg-sloth-bg text-sloth-text-muted'}`}>
                    <FileText className="w-6 h-6" />
                  </div>
                  {!hasAccess && (
                    <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center" title="Requires upgrade">
                      <Lock className="w-4 h-4 text-orange-600" />
                    </div>
                  )}
                  {hasAccess && (
                    <button className="text-sloth-text-muted hover:text-orange-400 transition-colors">
                      <Star className="w-5 h-5" />
                    </button>
                  )}
                </div>

                <div className="space-y-2 mb-6">
                  <h3 className="font-bold text-lg text-sloth-text leading-tight group-hover:text-sloth-primary transition-colors line-clamp-1">
                    {template.name}
                  </h3>
                  <p className="text-sm text-sloth-text-secondary line-clamp-2 h-10">
                    {template.description}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="sloth-caption bg-sloth-bg px-2 py-1 rounded font-bold">
                    {template.category}
                  </span>
                  {!hasAccess && (
                    <span className="sloth-caption text-orange-600 font-bold uppercase tracking-wider">
                      {template.required_tier}+
                    </span>
                  )}
                </div>
              </div>

              <div className="bg-sloth-surface-subtle p-3 flex divide-x border-t border-sloth-border-subtle">
                <button
                  onClick={() => onViewTemplate && onViewTemplate(template.id)}
                  className="flex-1 py-2 flex items-center justify-center gap-2 text-sloth-text-secondary hover:text-sloth-text transition-colors sloth-caption font-bold"
                >
                  <Eye className="w-4 h-4" />
                  Details
                </button>
                <button
                  onClick={() => hasAccess && onSelectTemplate(template)}
                  disabled={!hasAccess}
                  className={`flex-1 py-2 flex items-center justify-center gap-2 font-bold sloth-caption transition-colors ${
                    hasAccess ? 'text-sloth-primary hover:text-sloth-primary-vibrant' : 'text-sloth-text-muted cursor-not-allowed'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  Use This
                </button>
              </div>
            </div>
          );
        })}
      </div>
      
      {filteredTemplates.length === 0 && (
        <div className="py-20 flex flex-col items-center justify-center sloth-card bg-transparent border-dashed border-2">
           <Info className="w-12 h-12 text-sloth-text-muted mb-4" />
           <p className="font-bold text-lg">No templates found</p>
           <p className="sloth-body-muted">Try a different category or clear filters</p>
        </div>
      )}
    </div>
  );
}
