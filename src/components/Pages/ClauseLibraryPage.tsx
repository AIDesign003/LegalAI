import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import {
  Search,
  Grid3x3,
  List,
  Star,
  BookOpen,
  Scale,
  Shield,
  X,
  FileText,
  CheckCircle2,
  Users,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';
import { ClauseCard } from '../clause/ClauseCard';
import { ClauseDetailModal } from '../clause/ClauseDetailModal';
import { AddToDraftModal } from '../clause/AddToDraftModal';

const categories = [
  { id: 'all', name: 'All Clusters', icon: BookOpen, count: 856 },
  { id: 'confidentiality', name: 'Confidentiality', icon: FileText, count: 142 },
  { id: 'liability', name: 'Liability', icon: Scale, count: 98 },
  { id: 'termination', name: 'Termination', icon: X, count: 76 },
  { id: 'ip', name: 'Intellectual Property', icon: Shield, count: 112 },
  { id: 'indemnification', name: 'Indemnification', icon: CheckCircle2, count: 84 },
  { id: 'governing-law', name: 'Governing Law', icon: Scale, count: 54 },
  { id: 'data-protection', name: 'Data Protection', icon: Users, count: 67 },
];

const riskLevels = ['All Risk Levels', 'Low Risk', 'Medium Risk', 'High Risk'];

export default function ClauseLibraryPage() {
  const [clauses, setClauses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedClause, setSelectedClause] = useState<any>(null);
  const [showAddToDraftModal, setShowAddToDraftModal] = useState(false);
  const [clauseToAdd, setClauseToAdd] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [selectedRiskLevel, setSelectedRiskLevel] = useState('All Risk Levels');
  const [sortBy, setSortBy] = useState<'relevance' | 'usage' | 'rating' | 'updated'>('relevance');

  useEffect(() => {
    fetchClauses();
  }, []);

  const fetchClauses = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('clauses')
      .select('*')
      .eq('is_active', true);

    if (!error && data) {
      const clausesData = data as any[];
      setClauses(clausesData);
      // Initialize favorites based on data (if we have a favorites system, but for now we'll just use what's in the DB)
      const initialFavorites = new Set(clausesData.filter(c => c.is_favorite).map(c => c.id));
      setFavorites(initialFavorites);
    }
    setLoading(false);
  };

  const toggleFavorite = async (id: string) => {
    const isFavorite = !favorites.has(id);
    
    // Optimistically update UI
    setFavorites((prev) => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(id)) {
        newFavorites.delete(id);
      } else {
        newFavorites.add(id);
      }
      return newFavorites;
    });

    // Update DB
    await (supabase as any)
      .from('clauses')
      .update({ is_favorite: isFavorite })
      .eq('id', id);
  };

  const handleAddToDraft = (id: string) => {
    console.log('Adding clause to draft:', id);
    setClauseToAdd(id);
    setShowAddToDraftModal(true);
  };

  // Filter clauses
  let filteredClauses = clauses.map((clause) => ({
    ...clause,
    isFavorite: favorites.has(clause.id),
  }));

  if (searchQuery) {
    filteredClauses = filteredClauses.filter(
      (clause) =>
        clause.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        clause.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        clause.tags.some((tag: string) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }

  if (selectedCategory !== 'all') {
    filteredClauses = filteredClauses.filter(
      (clause) => clause.category.toLowerCase().replace(' ', '-') === selectedCategory
    );
  }

  if (showFavoritesOnly) {
    filteredClauses = filteredClauses.filter((clause) => clause.isFavorite);
  }

  // Risk Level Filter
  if (selectedRiskLevel !== 'All Risk Levels') {
    filteredClauses = filteredClauses.filter(
      (clause) => `${clause.riskLevel} risk`.toLowerCase() === selectedRiskLevel.toLowerCase()
    );
  }

  // Sort clauses
  const sortedClauses = [...filteredClauses].sort((a, b) => {
    switch (sortBy) {
      case 'usage':
        return b.usageCount - a.usageCount;
      case 'rating':
        return (b.rating || 0) - (a.rating || 0);
      case 'updated':
        // Simple string comparison for demo
        return a.lastUpdated.localeCompare(b.lastUpdated);
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-sloth-bg">
        <div className="w-12 h-12 border-4 border-sloth-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex bg-sloth-bg overflow-hidden animate-in fade-in duration-500">
      {/* Sidebar - Categories */}
      <div className="w-80 border-r border-sloth-border-subtle bg-sloth-surface flex-shrink-0 flex flex-col hidden lg:flex">
        <div className="px-8 py-10 border-b border-sloth-border-subtle">
          <div className="flex items-center gap-3 mb-2">
             <div className="w-10 h-10 bg-sloth-primary/10 rounded-xl flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-sloth-primary" />
             </div>
             <h3 className="sloth-heading-md mb-0">Clause Library</h3>
          </div>
          <p className="sloth-caption font-black uppercase tracking-widest text-sloth-text-muted">
            {categories.reduce((acc, c) => acc + (c.count || 0), 0)} REUSABLE COMPONENTS
          </p>
        </div>

        <div className="flex-1 overflow-auto px-5 py-6">
          <div className="space-y-2">
            {categories.map((category) => {
              const CategoryIcon = category.icon;
              const isActive = selectedCategory === category.id;

              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all group border-2 ${
                    isActive 
                      ? 'bg-sloth-primary border-sloth-primary text-white shadow-lg shadow-sloth-primary/20' 
                      : 'border-transparent hover:bg-sloth-bg text-sloth-text-muted hover:text-sloth-text'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${isActive ? 'bg-white/20' : 'bg-sloth-bg group-hover:bg-white'}`}>
                       <CategoryIcon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-sloth-icon'}`} />
                    </div>
                    <span className="text-sm font-bold tracking-tight">
                      {category.name}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black tracking-tighter ${
                      isActive ? 'bg-white/30 text-white' : 'bg-sloth-bg text-sloth-text-muted'
                    }`}
                  >
                    {category.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Filters */}
        <div className="px-8 py-8 border-t border-sloth-border-subtle bg-sloth-bg/10">
          <h5 className="text-[10px] font-black uppercase tracking-widest text-sloth-text-muted mb-6">Discovery Presets</h5>
          <div className="space-y-4">
            <label className="flex items-center gap-4 cursor-pointer group">
              <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${showFavoritesOnly ? 'bg-sloth-primary border-sloth-primary' : 'border-sloth-border-subtle group-hover:border-sloth-primary/50'}`}>
                {showFavoritesOnly && <Star className="w-3.5 h-3.5 text-white fill-current" />}
              </div>
              <input
                type="checkbox"
                checked={showFavoritesOnly}
                onChange={(e) => setShowFavoritesOnly(e.target.checked)}
                className="hidden"
              />
              <span className={`text-sm font-black transition-colors ${showFavoritesOnly ? 'text-sloth-text' : 'text-sloth-text-muted hover:text-sloth-text'}`}>Favorited Only</span>
            </label>
            
            <div className="pt-4 mt-4 border-t border-sloth-border-subtle">
               <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-black text-sloth-text-muted uppercase">Global Usage</span>
                  <TrendingUp className="w-3 h-3 text-sloth-success" />
               </div>
               <div className="h-1.5 w-full bg-sloth-bg rounded-full overflow-hidden">
                  <div className="h-full bg-sloth-primary w-[74%] rounded-full shadow-lg shadow-sloth-primary/20" />
               </div>
               <p className="text-[10px] font-bold text-sloth-text-muted mt-2 uppercase">Library health: Optimal</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="px-10 py-8 border-b border-sloth-border-subtle bg-sloth-surface flex-shrink-0">
          <div className="flex items-center gap-6 mb-6">
            {/* Search */}
            <div className="flex-1 relative group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-sloth-text-muted group-focus-within:text-sloth-primary transition-colors pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find clauses, keywords, or legal entities..."
                className="w-full pl-14 pr-6 py-4 bg-sloth-bg/50 border border-sloth-border-subtle rounded-2xl focus:outline-none focus:ring-4 focus:ring-sloth-primary/10 focus:border-sloth-primary transition-all font-bold text-sloth-text placeholder:text-sloth-text-muted/60"
              />
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-3 px-6 py-4 border rounded-2xl transition-all font-black text-xs uppercase tracking-widest ${
                showFilters ? 'bg-sloth-primary text-white shadow-xl shadow-sloth-primary/20 border-transparent' : 'bg-white border-sloth-border-subtle hover:bg-sloth-bg hover:border-sloth-primary/40'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>

            {/* View Mode */}
            <div className="flex items-center gap-1 p-1 bg-sloth-bg rounded-2xl md:flex hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-3 rounded-xl transition-all ${
                  viewMode === 'grid' ? 'bg-white shadow-xl text-sloth-primary' : 'text-sloth-text-muted hover:text-sloth-text'
                }`}
              >
                <Grid3x3 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-3 rounded-xl transition-all ${
                  viewMode === 'list' ? 'bg-white shadow-xl text-sloth-primary' : 'text-sloth-text-muted hover:text-sloth-text'
                }`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Filters Bar */}
          {showFilters && (
            <div className="flex items-center gap-6 p-6 bg-sloth-bg/30 rounded-3xl border border-sloth-border-subtle mt-4 animate-in slide-in-from-top-4 duration-500">
              <div className="flex-1">
                <label
                  className="block mb-2 text-[10px] font-black uppercase tracking-widest text-sloth-text-muted"
                >
                  Intelligence Profile
                </label>
                <select
                  value={selectedRiskLevel}
                  onChange={(e) => setSelectedRiskLevel(e.target.value)}
                  className="w-full px-5 py-3.5 bg-white border border-sloth-border-subtle rounded-2xl focus:outline-none focus:ring-4 focus:ring-sloth-primary/10 text-sm font-black uppercase tracking-tight"
                >
                  {riskLevels.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1">
                <label
                  className="block mb-2 text-[10px] font-black uppercase tracking-widest text-sloth-text-muted"
                >
                  Sequence
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full px-5 py-3.5 bg-white border border-sloth-border-subtle rounded-2xl focus:outline-none focus:ring-4 focus:ring-sloth-primary/10 text-sm font-black uppercase tracking-tight"
                >
                  <option value="relevance">By Relevance</option>
                  <option value="usage">Most Implemented</option>
                  <option value="rating">Highest Integrity</option>
                  <option value="updated">Latest Revision</option>
                </select>
              </div>

              <button
                onClick={() => {
                  setSelectedRiskLevel('All Risk Levels');
                  setSortBy('relevance');
                  setShowFavoritesOnly(false);
                  setSelectedCategory('all');
                }}
                className="mt-6 px-6 py-3.5 text-sloth-primary hover:bg-sloth-primary/5 rounded-2xl transition-all font-black text-xs uppercase tracking-widest"
              >
                Reset Engine
              </button>
            </div>
          )}

          {/* Results Count */}
          <div className="flex items-center justify-between mt-6">
            <div className="flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-sloth-success animate-pulse" />
               <p className="text-[10px] font-black text-sloth-text-muted uppercase tracking-widest">
                 Streaming {sortedClauses.length} intelligence results
               </p>
            </div>

            {/* Active Filters */}
            <div className="flex items-center gap-3">
              {showFavoritesOnly && (
                <span
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-orange-500/10 text-orange-600 rounded-xl text-[10px] font-black uppercase tracking-tighter border border-orange-500/20"
                >
                  <Star className="w-3.5 h-3.5 fill-current" />
                  Privileged
                </span>
              )}
              {selectedCategory !== 'all' && (
                <span
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-sloth-primary/10 text-sloth-primary rounded-xl text-[10px] font-black uppercase tracking-tighter border border-sloth-primary/20 shadow-sm"
                >
                  {categories.find((c) => c.id === selectedCategory)?.name}
                  <button onClick={() => setSelectedCategory('all')} className="hover:scale-125 transition-transform ml-1">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Clauses Grid/List */}
        <div className="flex-1 overflow-auto px-10 py-10 bg-sloth-bg/5">
          {sortedClauses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 text-center animate-in zoom-in-95 duration-500">
              <div className="w-24 h-24 rounded-[2rem] bg-white flex items-center justify-center mb-8 shadow-2xl shadow-sloth-bg/50 border border-sloth-border-subtle">
                <FileText className="w-12 h-12 text-sloth-text-muted opacity-40" />
              </div>
              <h3 className="sloth-heading-md mb-3">Zero results in this cluster</h3>
              <p className="sloth-body-muted mb-10 max-w-sm mx-auto font-bold">
                No legal intelligence matches your requirements perfectly. Consider expanding your parameters.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setSelectedRiskLevel('All Risk Levels');
                  setShowFavoritesOnly(false);
                }}
                className="sloth-btn sloth-btn-primary h-14 px-10 shadow-2xl shadow-sloth-primary/30"
              >
                Reset Discovery Logic
              </button>
            </div>
          ) : (
            <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8' : 'space-y-6 max-w-5xl mx-auto'}>
              {sortedClauses.map((clause, idx) => (
                <div key={clause.id} className="animate-in fade-in slide-in-from-bottom-6 duration-700 fill-mode-both" style={{ animationDelay: `${idx * 50}ms` }}>
                  <ClauseCard
                    clause={clause}
                    onClick={() => setSelectedClause(clause)}
                    onFavorite={toggleFavorite}
                    onAddToDraft={handleAddToDraft}
                    compact={viewMode === 'list'}
                  />
                </div>
              ))}
            </div>
          )}
          
          <div className="h-20" /> {/* Spacer */}
        </div>
      </div>

      {/* Clause Detail Modal */}
      {selectedClause && (
        <ClauseDetailModal
          clause={{ ...selectedClause, isFavorite: favorites.has(selectedClause.id) }}
          onClose={() => setSelectedClause(null)}
          onFavorite={toggleFavorite}
          onAddToDraft={handleAddToDraft}
        />
      )}

      {/* Add to Draft Modal */}
      {showAddToDraftModal && clauseToAdd && (
        <AddToDraftModal
          isOpen={showAddToDraftModal}
          clauseId={clauseToAdd}
          onClose={() => {
            setShowAddToDraftModal(false);
            setClauseToAdd(null);
          }}
        />
      )}
    </div>
  );
}