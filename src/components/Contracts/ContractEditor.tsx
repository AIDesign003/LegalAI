import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import type { Contract, Clause } from '../../types/contract';
import { StatusBadge } from '../ui/StatusBadge';
import {
  Download,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Circle,
  Sparkles,
  Info,
  FileText,
  ChevronDown,
  ArrowRight,
  Target,
  Shield,
  TrendingUp,
  X,
  Eye,
  Edit3,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Highlighter,
  Save,
  Clock,
  ArrowLeft,
  Minimize2,
  RefreshCw
} from 'lucide-react';
import { expandClause, rewriteText, getSafeAlternatives } from '../../lib/openai';

// Enhanced Clause definition for the new UI
interface EnhancedClause extends Clause {
  section: string;
  importance: 'critical' | 'standard' | 'optional';
  purpose?: string;
  dependencies?: string[];
  isNextRecommended?: boolean;
}

interface ContractEditorProps {
  contract: Contract;
  onBack: () => void;
}

// Helper template content for the comparison modal
const templateContent = `The Receiving Party shall hold and maintain the Confidential Information in strictest confidence for the sole and exclusive benefit of the Disclosing Party. The Receiving Party shall restrict access to Confidential Information to employees, contractors, and third parties on a strict need-to-know basis and shall require those persons to execute nondisclosure agreements at least as protective as those contained in this Agreement.

The Receiving Party shall not, without the prior written consent of the Disclosing Party, use for its own benefit, publish, copy, or otherwise disclose to others, or permit the use by others for their benefit or to the detriment of the Disclosing Party, any Confidential Information. The Receiving Party shall immediately notify the Disclosing Party of any unauthorized disclosure or use of the Confidential Information.`;

export default function ContractEditor({ contract: initialContract, onBack }: ContractEditorProps) {
  const [contract, setContract] = useState(initialContract);
  const [saving, setSaving] = useState(false);
  
  // Clauses State
  const [clauses, setClauses] = useState<EnhancedClause[]>([]);
  const [selectedClauseId, setSelectedClauseId] = useState<string | null>(null);
  
  // UI State
  const [collapsedSections, setCollapsedSections] = useState<string[]>(['General']);
  const [showAIActions, setShowAIActions] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasSelection, setHasSelection] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [showAddClause, setShowAddClause] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [aiAlternatives, setAiAlternatives] = useState<string[]>([]);
  const [fetchingAlternatives, setFetchingAlternatives] = useState(false);
  
  // Text formatting state
  const [fontSize, setFontSize] = useState('16');
  const [fontFamily, setFontFamily] = useState('body');
  const [textAlign, setTextAlign] = useState('left');
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);

  // Initialize Data
  useEffect(() => {
    try {
      if (!contract.content) {
        setClauses([]);
        return;
      }
      
      const parsed = JSON.parse(contract.content);
      if (Array.isArray(parsed)) {
        // Upgrade legacy Clauses to EnhancedClauses safely
        const upgradedClauses = parsed.map((c: any) => ({
          ...c,
          section: c.section || 'General',
          importance: c.importance || 'standard',
          status: c.status || 'draft'
        }));
        
        setClauses(upgradedClauses);
        if (upgradedClauses.length > 0 && !selectedClauseId) {
          setSelectedClauseId(upgradedClauses[0].id);
        }
      } else {
        throw new Error("Not an array");
      }
    } catch (e) {
      // It's plain text from the old version. Convert to single clause.
      const initialClause: EnhancedClause = {
        id: crypto.randomUUID(),
        number: '1',
        title: 'Initial Content',
        section: 'General',
        content: contract.content || '',
        status: 'draft',
        importance: 'standard'
      };
      setClauses([initialClause]);
      if (!selectedClauseId) setSelectedClauseId(initialClause.id);
    }
  }, [contract.content]);

  // Derived state
  const selectedClauseData = useMemo(() => 
    clauses.find((c) => c.id === selectedClauseId) || null
  , [clauses, selectedClauseId]);

  // Group clauses by section
  const clausesBySection = useMemo(() => {
    return clauses.reduce((acc, clause) => {
      if (!acc[clause.section]) {
        acc[clause.section] = [];
      }
      acc[clause.section].push(clause);
      return acc;
    }, {} as Record<string, EnhancedClause[]>);
  }, [clauses]);

  // Calculate stats
  const stats = useMemo(() => {
    const total = clauses.length || 1;
    return {
      complete: clauses.filter((c) => c.status === 'approved' || (c.status as any) === 'complete').length,
      draft: clauses.filter((c) => c.status === 'draft').length,
      missing: clauses.filter((c) => (c.status as any) === 'missing').length,
      total: total,
      completion: Math.round((clauses.filter((c) => c.status === 'approved' || (c.status as any) === 'complete').length / total) * 100) || 0,
      riskScore: clauses.filter((c) => c.riskLevel === 'high' || c.riskLevel === 'critical').length > 0 ? 'high' : 
                 clauses.filter((c) => c.riskLevel === 'medium').length > 0 ? 'medium' : 'low',
    };
  }, [clauses]);

  // Handlers
  const handleUpdateContent = (newContent: string) => {
    if (!selectedClauseId) return;
    setClauses(prev => prev.map(c => 
      c.id === selectedClauseId ? { ...c, content: newContent } : c
    ));
  };

  const saveContract = async () => {
    setSaving(true);
    try {
      const contentString = JSON.stringify(clauses);
      const { data, error } = await supabase
        .from('contracts')
        // @ts-ignore
        .update({ content: contentString, updated_at: new Date().toISOString() } as any)
        .eq('id', contract.id)
        .select()
        .single();

      if (error) throw error;
      if (data) setContract(data as Contract);
    } catch (err) {
      console.error('Failed to save contract:', err);
    } finally {
      setSaving(false);
    }
  };

  const downloadAsText = () => {
    const plainText = clauses.map(c => `${c.section} - ${c.title}\n${c.content}\n`).join('\n');
    const blob = new Blob([plainText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${contract.title}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const toggleSection = (section: string) => {
    setCollapsedSections(prev =>
      prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
    );
  };

  const getNextClause = () => {
    const nextRecommended = clauses.find(c => c.isNextRecommended);
    if (nextRecommended) return nextRecommended;
    
    const nextMissing = clauses.find(c => (c.status as any) === 'missing');
    if (nextMissing) return nextMissing;
    
    const nextDraft = clauses.find(c => c.status === 'draft');
    return nextDraft;
  };

  const jumpToNext = () => {
    const next = getNextClause();
    if (next) setSelectedClauseId(next.id);
  };

  // AI Handlers
  const handleGenerate = async () => {
    if (!selectedClauseData) return;
    setIsGenerating(true);
    try {
      const generated = await expandClause(
        selectedClauseData.title, 
        `This is for a contract titled "${contract.title}".`
      );
      handleUpdateContent(generated);
      setShowAIActions(false);
    } catch (err) {
      console.error('AI Generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRewrite = async (instruction: string) => {
    const textToRewrite = selectedText || selectedClauseData?.content;
    if (!textToRewrite) return;
    
    setIsGenerating(true);
    try {
      const rewritten = await rewriteText(textToRewrite, instruction);
      if (selectedText) {
        // If we had a partial selection, replace just that part
        // Note: For simplicity in this demo, if selection exists we replace selected part if we can find it exactly
        // or just append. In a real editor we'd use selectionStart/End.
        const newContent = (selectedClauseData?.content || '').replace(selectedText, rewritten);
        handleUpdateContent(newContent);
      } else {
        handleUpdateContent(rewritten);
      }
    } catch (err) {
      console.error('AI Rewrite error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const fetchAlternatives = async () => {
    if (!selectedClauseData?.content) return;
    setFetchingAlternatives(true);
    try {
      const alts = await getSafeAlternatives(selectedClauseData.content);
      setAiAlternatives(alts);
      setShowAlternatives(true);
    } catch (err) {
      console.error('Failed to fetch alternatives:', err);
    } finally {
      setFetchingAlternatives(false);
    }
  };

  const handleApplyAlternative = (alternative: string) => {
    if(selectedClauseData) {
      // Very simple replacement for demo - ideally we'd highlight what's being replaced
      const newContent = selectedClauseData.content + '\n\nAlternative Provision:\n' + alternative;
      handleUpdateContent(newContent);
    }
    setShowAlternatives(false);
  };

  const handleAddLiabilityClause = (capMonths: number) => {
    const liabilityClause = `\n\nLimitation of Liability: Except in cases of gross negligence or willful misconduct, the total liability of either party under this Agreement shall not exceed ${capMonths} (${capMonths === 1 ? 'one month' : capMonths + ' months'}) of the fees paid or payable under this Agreement in the twelve (12) month period preceding the claim.`;
    handleUpdateContent((selectedClauseData?.content || '') + liabilityClause);
    setShowAddClause(false);
  };

  const getRiskIcon = (level?: string) => {
    if (level === 'high' || level === 'critical') return <AlertTriangle className="w-3.5 h-3.5 text-destructive-foreground" />;
    if (level === 'medium') return <AlertTriangle className="w-3.5 h-3.5 text-[rgba(255,159,10,1)]" />;
    return null;
  };

  const getStatusIcon = (status: string) => {
    if (status === 'complete' || status === 'approved') return <CheckCircle2 className="w-3.5 h-3.5 text-[rgba(64,155,63,1)]" />;
    if (status === 'draft') return <Circle className="w-3.5 h-3.5 text-[rgba(255,159,10,1)]" />;
    return <Circle className="w-3.5 h-3.5 text-muted-foreground" />;
  };

  return (
    <div className="h-screen flex flex-col bg-sloth-bg font-sans">
      {/* TOP: Context Strip */}
      <div className="border-b border-sloth-border-subtle bg-sloth-surface">
        <div className="flex items-center justify-between px-6 py-4">
          {/* Contract Context */}
          <div className="flex items-center gap-6">
            <div className="flex flex-col">
              <div className="flex items-center gap-3">
                <button
                  onClick={onBack}
                  className="flex items-center text-muted-foreground hover:text-foreground transition-colors mr-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <h2 className="text-lg font-bold text-sloth-text m-0 leading-tight">
                  {contract.title}
                </h2>
                {contract.status === 'finalized' ? (
                  <span className="flex items-center gap-1 text-[rgba(64,155,63,1)] text-xs font-medium bg-[rgba(64,155,63,0.1)] px-2 py-0.5 rounded">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Finalized
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[rgba(255,159,10,1)] text-xs font-medium bg-[rgba(255,159,10,0.1)] px-2 py-0.5 rounded">
                    <Clock className="w-3.5 h-3.5" /> Draft
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 text-sloth-text-muted text-xs font-semibold mt-1 ml-9">
                <span>Version {contract.version}</span>
                <span>•</span>
                <span>Last updated {new Date(contract.updated_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Progress & Actions */}
          <div className="flex items-center gap-3">
            {/* View Mode Toggle */}
            <div className="flex items-center p-1 bg-sloth-surface-subtle border border-sloth-border-subtle rounded-xl">
              <button
                onClick={() => setIsPreviewMode(false)}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg transition-all ${
                  !isPreviewMode ? 'bg-sloth-surface shadow-sloth-shadow-sm text-sloth-primary' : 'text-sloth-text-muted hover:text-sloth-text'
                }`}
              >
                <Edit3 className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={() => setIsPreviewMode(true)}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-lg transition-all ${
                  isPreviewMode ? 'bg-sloth-surface shadow-sloth-shadow-sm text-sloth-primary' : 'text-sloth-text-muted hover:text-sloth-text'
                }`}
              >
                <Eye className="w-4 h-4" />
                Preview
              </button>
            </div>

            {/* Completion */}
            <div className="flex items-center gap-2 px-4 py-2 bg-sloth-surface-subtle border border-sloth-border-subtle rounded-xl">
              <TrendingUp className="w-4 h-4 text-sloth-primary" />
              <span className="text-sm font-bold text-sloth-text">
                {stats.completion}% Complete
              </span>
            </div>

            {/* Risk Indicator */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${
              stats.riskScore === 'high' ? 'bg-destructive/10 text-destructive border-destructive/20' :
              stats.riskScore === 'medium' ? 'bg-[rgba(255,159,10,0.1)] text-[rgba(255,159,10,1)] border-[rgba(255,159,10,0.2)]' :
              'bg-[rgba(64,155,63,0.1)] text-[rgba(64,155,63,1)] border-[rgba(64,155,63,0.2)]'
            }`}>
              <Shield className="w-4 h-4" />
              <span className="text-sm font-semibold">
                {stats.riskScore === 'high' ? 'High Risk' : stats.riskScore === 'medium' ? 'Medium Risk' : 'Low Risk'}
              </span>
            </div>

            {/* Export & Save */}
            <div className="flex items-center ml-2 space-x-2">
               <button 
                onClick={downloadAsText}
                className="flex items-center gap-2 px-3 py-1.5 bg-secondary hover:bg-secondary/80 text-foreground border border-border rounded-lg transition-colors text-sm font-semibold"
              >
                <Download className="w-4 h-4" /> Export
              </button>
              
              <button 
                onClick={saveContract}
                disabled={saving}
                className="sloth-btn sloth-btn-primary h-10 px-6 disabled:opacity-50"
              >
                <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN: Three-zone layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT: Clause Map (Drafting Progress Intelligence) */}
        {!isPreviewMode && (
          <div className="w-80 border-r border-border bg-card flex flex-col z-10 shadow-[1px_0_0_0_rgba(0,0,0,0.05)]">
            {/* Header */}
            <div className="px-6 py-4 border-b border-sloth-border-subtle bg-sloth-surface">
              <h4 className="text-sm font-bold text-sloth-text mb-3 uppercase tracking-wider">Document Structure</h4>
              <div className="grid grid-cols-3 gap-2 text-center bg-sloth-surface-subtle rounded-xl p-4 border border-sloth-border-subtle">
                <div className="flex flex-col items-center">
                  <div className="text-sloth-success text-lg font-bold">
                    {stats.complete}
                  </div>
                  <div className="text-sloth-text-muted text-[10px] font-bold uppercase tracking-wider">Complete</div>
                </div>
                <div className="flex flex-col items-center border-x border-sloth-border-subtle">
                  <div className="text-sloth-text text-lg font-bold">
                    {stats.draft}
                  </div>
                  <div className="text-sloth-text-muted text-[10px] font-bold uppercase tracking-wider">Draft</div>
                </div>
                <div className="flex flex-col items-center">
                  <div className="text-destructive text-lg font-bold">
                    {stats.missing}
                  </div>
                  <div className="text-muted-foreground text-xs font-medium">Missing</div>
                </div>
              </div>
            </div>

            {/* Clause List */}
            <div className="flex-1 overflow-auto px-4 py-4 space-y-4">
              {Object.entries(clausesBySection).map(([section, sectionClauses]) => (
                <div key={section} className="mb-2">
                  {/* Section Header */}
                  <button
                    onClick={() => toggleSection(section)}
                    className="w-full flex items-center justify-between px-2 py-1.5 hover:bg-secondary rounded-md transition-colors group mb-1"
                  >
                    <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                      {section}
                    </span>
                    {collapsedSections.includes(section) ? (
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    )}
                  </button>

                  {/* Clauses in Section */}
                  {!collapsedSections.includes(section) && (
                    <div className="space-y-1 mt-1">
                      {sectionClauses.map((clause) => (
                        <button
                          key={clause.id}
                          onClick={() => setSelectedClauseId(clause.id)}
                          className={`w-full text-left px-4 py-3 rounded-xl transition-all border ${
                            selectedClauseId === clause.id
                              ? 'bg-sloth-primary/5 border-sloth-primary/30 shadow-sm'
                              : 'border-transparent hover:bg-sloth-surface-subtle'
                          } ${clause.isNextRecommended ? 'border-sloth-primary/20 bg-sloth-primary/5' : ''}`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="mt-1">
                              {getStatusIcon(clause.status)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span
                                  className={`flex-1 truncate text-sm tracking-tight ${selectedClauseId === clause.id ? 'font-bold text-sloth-text' : 'font-semibold text-sloth-text-secondary'}`}
                                >
                                  {clause.title}
                                </span>
                                {clause.riskLevel && getRiskIcon(clause.riskLevel)}
                              </div>
                              
                              <div className="flex items-center gap-2">
                                {clause.isNextRecommended ? (
                                  <div className="flex items-center gap-1 text-sloth-primary bg-sloth-primary/10 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                    <Target className="w-3 h-3" /> Next Up
                                  </div>
                                ) : (
                                  <span className="text-sloth-text-muted text-[10px] font-bold uppercase tracking-widest opacity-60">
                                    Clause {clause.number || clause.id.slice(0, 4)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              
              {clauses.length === 0 && (
                <div className="text-center py-8 text-sm text-muted-foreground">
                  No document structure found. Use plain text editing mode.
                </div>
              )}
            </div>

            {/* Jump to Next Action */}
            {getNextClause() && (
              <div className="p-4 border-t border-border bg-card">
                <button
                  onClick={jumpToNext}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary/95 text-primary-foreground rounded-lg transition-all shadow-sm font-semibold text-sm"
                >
                  Next Clause <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* CENTER: Active Clause Drafting */}
        {!isPreviewMode ? (
          <>
            <div className="flex-1 flex flex-col bg-background overflow-hidden relative z-0 shadow-[0_0_40px_rgba(0,0,0,0.02)]">
              {/* Clause Header */}
              <div className="border-b border-border bg-card px-8 py-6">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-3">
                       <span className="bg-sloth-surface-subtle text-sloth-text-muted font-bold text-[10px] px-2 py-1 rounded uppercase tracking-widest border border-sloth-border-subtle">
                        {selectedClauseData?.number || 'Draft'}
                      </span>
                      <h2 className="text-2xl font-bold text-sloth-text tracking-tight m-0">{selectedClauseData?.title || 'Untitled Clause'}</h2>
                      <StatusBadge status={selectedClauseData?.status as any || 'draft'} />
                      {selectedClauseData?.importance === 'critical' && (
                        <span className="inline-flex items-center px-2 py-1 bg-destructive/10 text-destructive rounded font-bold text-xs uppercase tracking-wider">
                          Critical
                        </span>
                      )}
                    </div>
                    {selectedClauseData?.purpose && (
                      <p className="text-muted-foreground text-sm font-medium leading-relaxed max-w-3xl">
                        {selectedClauseData.purpose}
                      </p>
                    )}
                  </div>
                </div>

                {/* Inline Guidance */}
                {(selectedClauseData?.status as any) === 'missing' && (
                  <div className="flex items-start gap-3 px-4 py-3 bg-primary/5 border-l-2 border-primary rounded-lg shadow-sm">
                    <Info className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-primary text-sm font-medium">
                      Standard clauses include duration, termination conditions, and exceptions. Consider jurisdiction-specific requirements.
                    </p>
                  </div>
                )}
              </div>

              {/* Draft Canvas */}
              <div className="flex-1 flex flex-col overflow-hidden bg-white">
                {/* Modern Formatting Toolbar */}
                <div className="border-b border-border bg-secondary/30 px-6 py-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {/* Font Dropdowns */}
                    <div className="flex bg-white border border-border rounded-md shadow-sm overflow-hidden mr-2">
                      <select
                        value={fontFamily}
                        onChange={(e) => setFontFamily(e.target.value)}
                        className="px-3 py-1.5 text-sm font-bold text-sloth-text bg-transparent border-none outline-none hover:bg-sloth-surface-subtle cursor-pointer min-w-[140px]"
                      >
                        <option value="body">Sans Serif</option>
                        <option value="heading">Serif</option>
                        <option value="mono">Monospace</option>
                      </select>
                      <div className="w-px bg-border my-1" />
                      <select
                        value={fontSize}
                        onChange={(e) => setFontSize(e.target.value)}
                        className="px-2 py-1.5 text-sm font-bold text-sloth-text bg-transparent border-none outline-none hover:bg-sloth-surface-subtle cursor-pointer"
                      >
                        <option value="12">12</option>
                        <option value="14">14</option>
                        <option value="16">16</option>
                        <option value="18">18</option>
                        <option value="20">20</option>
                      </select>
                    </div>

                    {/* Style Toggles */}
                    <div className="flex bg-white border border-border rounded-md shadow-sm p-0.5 mr-2">
                      <button
                        onClick={() => setIsBold(!isBold)}
                        className={`p-1.5 rounded transition-colors ${isBold ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'}`}
                      >
                        <Bold className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setIsItalic(!isItalic)}
                        className={`p-1.5 rounded transition-colors ${isItalic ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'}`}
                      >
                        <Italic className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setIsUnderline(!isUnderline)}
                        className={`p-1.5 rounded transition-colors ${isUnderline ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'}`}
                      >
                        <Underline className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Alignment */}
                    <div className="flex bg-white border border-border rounded-md shadow-sm p-0.5 mr-2">
                      <button onClick={() => setTextAlign('left')} className={`p-1.5 rounded transition-colors ${textAlign === 'left' ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:bg-secondary/50'}`}>
                        <AlignLeft className="w-4 h-4" />
                      </button>
                      <button onClick={() => setTextAlign('center')} className={`p-1.5 rounded transition-colors ${textAlign === 'center' ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:bg-secondary/50'}`}>
                        <AlignCenter className="w-4 h-4" />
                      </button>
                      <button onClick={() => setTextAlign('right')} className={`p-1.5 rounded transition-colors ${textAlign === 'right' ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:bg-secondary/50'}`}>
                        <AlignRight className="w-4 h-4" />
                      </button>
                      <button onClick={() => setTextAlign('justify')} className={`p-1.5 rounded transition-colors ${textAlign === 'justify' ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:bg-secondary/50'}`}>
                        <AlignJustify className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Lists & Polish */}
                    <div className="flex bg-white border border-border rounded-md shadow-sm p-0.5">
                      <button className="p-1.5 text-muted-foreground hover:bg-secondary/50 hover:text-foreground rounded transition-colors">
                        <List className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 text-muted-foreground hover:bg-secondary/50 hover:text-foreground rounded transition-colors">
                        <ListOrdered className="w-4 h-4" />
                      </button>
                      <div className="w-px bg-border mx-1 my-1" />
                      <button className="p-1.5 text-muted-foreground hover:bg-secondary/50 hover:text-foreground rounded transition-colors">
                        <Highlighter className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Text Editor Area */}
                <div className="flex-1 overflow-auto bg-white flex justify-center py-10">
                  <div className="w-full max-w-[850px] px-8 sm:px-12">
                    <textarea
                      value={selectedClauseData?.content || ''}
                      onChange={(e) => handleUpdateContent(e.target.value)}
                      onSelect={(e) => {
                        const target = e.target as HTMLTextAreaElement;
                        const selection = target.value.substring(target.selectionStart, target.selectionEnd);
                        setSelectedText(selection);
                        setHasSelection(selection.length > 0);
                      }}
                      onFocus={() => setShowAIActions(true)}
                      className="w-full min-h-[600px] p-0 bg-transparent border-none focus:outline-none focus:ring-0 resize-none"
                      style={{
                        fontSize: `${fontSize}px`,
                        lineHeight: '1.8',
                        fontFamily: fontFamily === 'heading' ? 'var(--sloth-font-family)' : fontFamily === 'mono' ? 'monospace' : 'var(--sloth-font-family)',
                        color: 'var(--sloth-text)',
                        textAlign: textAlign as any,
                        fontWeight: isBold ? 'bold' : 'normal',
                        fontStyle: isItalic ? 'italic' : 'normal',
                        textDecoration: isUnderline ? 'underline' : 'none',
                      }}
                      placeholder={clauses.length === 0 ? "You do not have any clauses initialized. Plain text is active." : "Start drafting this clause here..."}
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Info Bar */}
              <div className="border-t border-border bg-card px-8 py-3 flex items-center justify-between shadow-[0_-1px_2px_rgba(0,0,0,0.02)] relative z-10">
                <span className="text-muted-foreground text-xs font-semibold tracking-wide">
                  {(selectedClauseData?.content || '').split(' ').filter(w => w).length} WORDS • {(selectedClauseData?.content || '').split('\n\n').filter(p => p.trim()).length} PARAGRAPHS
                </span>
                <span className="text-muted-foreground text-xs font-medium flex items-center gap-1.5">
                  Press <kbd className="px-1.5 py-0.5 bg-secondary border border-border rounded text-[10px] font-bold shadow-sm text-foreground">/</kbd> for AI Actions
                </span>
              </div>
            </div>

            {/* RIGHT: Contextual Intelligence */}
            <div className="w-80 lg:w-96 border-l border-border bg-card flex flex-col z-10 shadow-[-1px_0_0_0_rgba(0,0,0,0.05)]">
              <div className="px-6 py-4 border-b border-border bg-card">
                <h4 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" /> Intelligence
                </h4>
              </div>

              <div className="flex-1 overflow-auto p-5 space-y-5 bg-card/50">
                {/* AI Actions (only when needed) */}
                {(showAIActions || hasSelection) && (
                  <div className="space-y-2.5">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 px-1">Smart Actions</h5>
                    
                    <button
                      onClick={handleGenerate}
                      disabled={isGenerating}
                      className="w-full flex items-center justify-between px-4 py-3 bg-[linear-gradient(to_right,rgba(var(--primary),0.05),transparent)] hover:bg-primary/10 text-primary border border-primary/20 rounded-xl transition-all shadow-sm"
                    >
                      <span className="text-sm font-bold">
                        {isGenerating ? 'Analyzing & Generating...' : 'Auto-Generate Content'}
                      </span>
                      <Sparkles className="w-4 h-4" />
                    </button>

                    <button className="w-full flex items-center justify-between px-4 py-3 bg-card hover:bg-secondary border border-border rounded-xl transition-all shadow-sm group">
                      <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                        Expand with Standard Boilerplate
                      </span>
                      <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </button>

                    {hasSelection && (
                      <div className="space-y-2">
                        <button 
                          onClick={() => handleRewrite('Make this text more professional and precise')}
                          className="w-full flex items-center justify-between px-4 py-3 bg-sloth-primary/10 hover:bg-sloth-primary/20 text-sloth-primary border border-sloth-primary/20 rounded-xl transition-all shadow-sm group"
                        >
                          <div className="flex flex-col items-start gap-0.5">
                            <span className="text-sm font-bold">Standardize Selection</span>
                            <span className="text-[10px] uppercase opacity-60">Legal Translation</span>
                          </div>
                          <Sparkles className="w-4 h-4" />
                        </button>
                        
                        <button 
                          onClick={() => handleRewrite('Summarize this selected text into one clear sentence')}
                          className="w-full flex items-center justify-between px-4 py-2 bg-sloth-surface hover:bg-sloth-surface-subtle text-sloth-text border border-sloth-border-subtle rounded-xl transition-all text-xs font-bold"
                        >
                          <span>Summarize Selection</span>
                          <Minimize2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* divider */}
                {(showAIActions || hasSelection) && <div className="h-px w-full bg-border" />}

                {/* Legal Signals (always contextual) */}
                <div className="space-y-4">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-1">Active Insights</h5>

                  {/* Risk Alert Card */}
                  <div className="bg-card border border-[rgba(255,159,10,0.3)] shadow-[0_2px_10px_rgba(255,159,10,0.05)] rounded-xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-[rgba(255,159,10,1)]"></div>
                    <div className="p-4">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-[rgba(255,159,10,1)] mt-0.5" />
                        <div>
                          <h5 className="text-sm font-bold text-foreground mb-1 leading-tight">Ambiguous Language</h5>
                          <p className="text-muted-foreground text-sm font-medium leading-relaxed mb-3">
                            The term "reasonably required" usually leads to broad interpretations. Define specifically.
                          </p>
                          <button 
                            onClick={fetchAlternatives}
                            disabled={fetchingAlternatives}
                            className="bg-[rgba(255,159,10,0.1)] hover:bg-[rgba(255,159,10,0.15)] text-[rgba(255,159,10,1)] text-xs font-bold tracking-wide rounded-md px-3 py-1.5 transition-colors flex items-center gap-2"
                          >
                            {fetchingAlternatives ? <RefreshCw className="w-3 h-3 animate-spin" /> : null}
                            {fetchingAlternatives ? 'Thinking...' : 'View Safe Alternatives'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Missing Coverage Card */}
                  <div className="bg-card border border-destructive/30 shadow-[0_2px_10px_rgba(var(--destructive),0.05)] rounded-xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-destructive"></div>
                    <div className="p-4">
                      <div className="flex items-start gap-3">
                        <Shield className="w-5 h-5 text-destructive mt-0.5" />
                        <div>
                          <h5 className="text-sm font-bold text-foreground mb-1 leading-tight">Missing Crucial Terms</h5>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="bg-secondary text-muted-foreground text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wide">Industry Avg: 6-12 mo</span>
                          </div>
                          <p className="text-muted-foreground text-sm font-medium leading-relaxed mb-3">
                            This clause lacks a liability cap, exposing you to unlimited damages.
                          </p>
                          <button 
                            onClick={() => setShowAddClause(true)}
                            className="bg-destructive/10 hover:bg-destructive/15 text-destructive text-xs font-bold tracking-wide rounded-md px-3 py-1.5 transition-colors"
                          >
                            Add Market Standard Cap
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Template Deviation */}
                  <div className="bg-card border border-border shadow-sm rounded-xl p-4">
                    <div className="flex items-start gap-3">
                      <FileText className="w-5 h-5 text-primary mt-0.5 opacity-80" />
                      <div>
                         <h5 className="text-sm font-bold text-foreground mb-1 leading-tight">Template Divergence</h5>
                        <p className="text-muted-foreground text-sm font-medium leading-relaxed mb-3">
                          This draft deviates 40% from your firm's baseline NDA standard.
                        </p>
                        <button 
                          onClick={() => setShowComparison(true)}
                          className="bg-primary/10 hover:bg-primary/15 text-primary text-xs font-bold tracking-wide rounded-md px-3 py-1.5 transition-colors"
                        >
                          Show Redline Compare
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex justify-center bg-muted/40 overflow-y-auto py-12">
            {/* FULL DOCUMENT PREVIEW MODE */}
            <div className="bg-white shadow-2xl mx-auto w-full max-w-[210mm] min-h-[297mm] px-16 py-20 border border-border/50">
               <h1 className="text-3xl font-bold text-center mb-16 uppercase tracking-widest text-[#1a1a1a]" style={{ fontFamily: 'var(--font-heading)' }}>
                 {contract.title}
               </h1>
               
               <div className="space-y-12">
                 {clauses.map(clause => (
                   <div key={clause.id} className="prose prose-slate max-w-none prose-p:leading-loose prose-p:text-[15px] prose-headings:font-bold">
                     <h3 className="text-lg text-[#1a1a1a] mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
                        {clause.number}. {clause.title}
                     </h3>
                     <p className="whitespace-pre-wrap text-slate-800 text-justify">
                       {clause.content}
                     </p>
                   </div>
                 ))}
               </div>
            </div>
          </div>
        )}
      </div>

      {/* Comparison Modal (Simplified for prototype) */}
      {showComparison && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-md flex items-center justify-center z-50 p-6">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-6xl h-[85vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div>
                <h2 className="text-xl font-bold text-foreground mb-1">Template Redline</h2>
                <p className="text-muted-foreground text-sm font-medium">Review your draft against standard boilerplate</p>
              </div>
              <button onClick={() => setShowComparison(false)} className="p-2 hover:bg-secondary rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 grid grid-cols-2 gap-px bg-border overflow-hidden">
              <div className="bg-card flex flex-col p-6 overflow-auto">
                 <h4 className="font-bold text-sm uppercase tracking-wider text-muted-foreground mb-4">Your Custom Draft</h4>
                 <div className="whitespace-pre-wrap text-foreground font-medium text-sm leading-relaxed p-4 bg-[rgba(255,159,10,0.05)] border border-[rgba(255,159,10,0.2)] rounded-lg">
                   {selectedClauseData?.content}
                 </div>
              </div>
              <div className="bg-card flex flex-col p-6 overflow-auto">
                 <h4 className="font-bold text-sm uppercase tracking-wider text-primary mb-4 flex items-center gap-2">Standard Template <CheckCircle2 className="w-4 h-4" /></h4>
                 <div className="whitespace-pre-wrap text-foreground font-medium text-sm leading-relaxed p-4 bg-primary/5 border border-primary/20 rounded-lg">
                   {templateContent}
                 </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Alternatives Modal (Simplified for prototype) */}
      {showAlternatives && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-md flex items-center justify-center z-50 p-6">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-lg">
             <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="text-xl font-bold text-foreground">Safe Alternatives</h2>
              <button onClick={() => setShowAlternatives(false)} className="p-2 hover:bg-secondary rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              {aiAlternatives.length > 0 ? (
                aiAlternatives.map((alt, idx) => (
                  <button 
                    key={idx}
                    onClick={() => handleApplyAlternative(alt)} 
                    className="w-full text-left p-4 border border-sloth-border-subtle hover:border-sloth-primary bg-sloth-surface hover:bg-sloth-primary/5 rounded-xl transition-all font-medium text-sm shadow-sm group"
                  >
                    <span className="block text-sloth-primary font-bold mb-1 group-hover:underline">Suggestion {idx + 1}</span>
                    <span className="text-sloth-text-secondary leading-relaxed">{alt}</span>
                  </button>
                ))
              ) : (
                <div className="text-center py-8">
                   <p className="text-sloth-text-muted font-bold">Try selecting some text or click "View Safe Alternatives" again to see live suggestions.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

       {/* Add Clause Modal (Simplified for prototype) */}
      {showAddClause && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-md flex items-center justify-center z-50 p-6">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-xl">
             <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="text-xl font-bold text-foreground">Insert Liability Cap</h2>
              <button onClick={() => setShowAddClause(false)} className="p-2 hover:bg-secondary rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <button onClick={() => handleAddLiabilityClause(6)} className="w-full flex items-center justify-between p-4 border border-border hover:border-primary bg-card hover:bg-primary/5 rounded-xl transition-all">
                <div className="text-left">
                  <span className="block text-foreground font-bold mb-0.5">6 Months Cap</span>
                  <span className="text-muted-foreground text-sm font-medium">Conservative / Short-term</span>
                </div>
                 <ArrowRight className="w-5 h-5 text-muted-foreground opacity-50" />
              </button>
               <button onClick={() => handleAddLiabilityClause(9)} className="w-full flex items-center justify-between p-4 border border-primary/40 bg-primary/5 hover:bg-primary/10 rounded-xl transition-all shadow-sm">
                <div className="text-left">
                  <span className="block text-primary font-bold mb-0.5 flex items-center gap-2">9 Months Cap <span className="bg-primary/20 text-primary text-[10px] px-1.5 py-0.5 uppercase tracking-wider rounded font-bold">Recommended</span></span>
                  <span className="text-muted-foreground text-sm font-medium">Market Standard B2B Baseline</span>
                </div>
                <ArrowRight className="w-5 h-5 text-primary" />
              </button>
               <button onClick={() => handleAddLiabilityClause(12)} className="w-full flex items-center justify-between p-4 border border-border hover:border-primary bg-card hover:bg-primary/5 rounded-xl transition-all">
                <div className="text-left">
                  <span className="block text-foreground font-bold mb-0.5">12 Months Cap</span>
                  <span className="text-muted-foreground text-sm font-medium">High Risk / Core Infrastructure</span>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground opacity-50" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
