import { Plus, Search, Filter, SlidersHorizontal, Grid3x3, List as ListIcon } from 'lucide-react';
import TemplateGrid from '../Dashboard/TemplateGrid';
import type { ContractTemplate } from '../../types/contract';
import { useState } from 'react';

interface TemplatesPageProps {
  onSelectTemplate: (template: ContractTemplate) => void;
  onCreateTemplate: () => void;
  onViewTemplate: (id: string) => void;
}

export default function TemplatesPage({ onSelectTemplate, onCreateTemplate, onViewTemplate }: TemplatesPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  return (
    <div className="h-full bg-sloth-bg">
      {/* Header */}
      <div className="border-b border-sloth-border-subtle bg-sloth-surface px-8 py-10">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="sloth-heading-xl mb-2">Template Library</h1>
            <p className="sloth-body-muted">
              Choose from our library of professionally crafted legal templates or create your own.
            </p>
          </div>
          <button
            onClick={onCreateTemplate}
            className="sloth-btn sloth-btn-primary"
          >
            <Plus className="w-5 h-5" />
            <span>Create Template</span>
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative flex-1 w-full max-w-lg">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-sloth-text-muted" />
            <input
              type="text"
              placeholder="Search templates by name, category, or jurisdiction..."
              className="w-full sloth-input h-12 pl-12"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <button className="sloth-btn sloth-btn-secondary h-12">
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </button>
            <button className="sloth-btn sloth-btn-secondary h-12 p-3">
              <SlidersHorizontal className="w-4 h-4" />
            </button>
            <div className="h-8 w-px bg-sloth-border-subtle mx-1" />
            <div className="flex bg-sloth-surface-subtle p-1 rounded-xl">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-sloth-surface shadow-sloth-shadow-sm text-sloth-primary' : 'text-sloth-text-muted hover:text-sloth-text'}`}
              >
                <Grid3x3 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-sloth-surface shadow-sloth-shadow-sm text-sloth-primary' : 'text-sloth-text-muted hover:text-sloth-text'}`}
              >
                <ListIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="p-8">
        <TemplateGrid 
          onSelectTemplate={onSelectTemplate} 
          onViewTemplate={onViewTemplate}
        />
      </div>
    </div>
  );
}