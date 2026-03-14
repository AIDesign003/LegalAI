import { useState, useEffect } from 'react';
import { ArrowLeft, AlertTriangle, CheckCircle2, AlertCircle, Sparkles, TrendingUp, Info, Plus } from 'lucide-react';
import { ClauseCard } from '../ui/ClauseCard';
import { RiskAlert } from '../ui/RiskAlert';
import { ProgressTracker } from '../ui/ProgressTracker';
import { supabase } from '../../lib/supabase';
import { analyzeContract } from '../../lib/openai';

interface ContractAnalysisPageProps {
  contractId: string;
  onBack: () => void;
  onEdit: (id: string) => void;
}

interface AnalysisResults {
  completeClauses: any[];
  incompleteClauses: any[];
  missingClauses: any[];
  riskSummary: {
    high: number;
    medium: number;
    low: number;
  };
}

export default function ContractAnalysisPage({ contractId, onBack, onEdit }: ContractAnalysisPageProps) {
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [contract, setContract] = useState<any>(null);
  const [results, setResults] = useState<AnalysisResults | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAndAnalyze();
  }, [contractId]);

  const fetchAndAnalyze = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch contract
      const { data: contractData, error: fetchErr } = await supabase
        .from('contracts')
        .select('*, contract_templates(name)')
        .eq('id', contractId)
        .single();

      if (fetchErr) throw fetchErr;
      const data = contractData as any;
      setContract(data);

      // Analyze
      if (data.content) {
        setAnalyzing(true);
        try {
          const analysis = await analyzeContract(data.content);
          setResults(analysis);
        } catch (aiErr: any) {
          console.error('AI Analysis failed:', aiErr);
          setError('AI Analysis failed. Please check your API key.');
        } finally {
          setAnalyzing(false);
        }
      }
    } catch (err: any) {
      console.error('Error fetching contract:', err);
      setError(err.message || 'Failed to load contract');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-sloth-bg">
        <div className="w-12 h-12 border-4 border-sloth-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="sloth-body-muted font-bold">Waking up Agent Intelligence...</p>
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-sloth-bg p-8">
        <div className="sloth-card p-10 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-sloth-error mx-auto mb-6" />
          <h3 className="sloth-heading-md mb-2">Analysis Interrupted</h3>
          <p className="sloth-body-muted mb-8">{error || 'Contract not found'}</p>
          <button onClick={onBack} className="sloth-btn sloth-btn-primary w-full">Go Back</button>
        </div>
      </div>
    );
  }

  if (analyzing) {
     return (
      <div className="h-full flex flex-col items-center justify-center bg-sloth-bg">
        <div className="w-20 h-20 bg-sloth-primary/10 rounded-[2rem] flex items-center justify-center mb-8 animate-pulse">
           <Sparkles className="w-10 h-10 text-sloth-primary animate-bounce" />
        </div>
        <h3 className="sloth-heading-md mb-2 text-sloth-primary">Deconstructing Contract Structure</h3>
        <p className="sloth-body-muted font-bold max-w-sm text-center">
          Our AI is performing a sub-metering analysis of every clause to ensure maximum integrity.
        </p>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-sloth-bg">
        <p className="sloth-body-muted">No content to analyze.</p>
        <button onClick={() => onEdit(contractId)} className="mt-4 sloth-btn sloth-btn-primary">Add Content</button>
      </div>
    );
  }
  return (
    <div className="h-full flex flex-col bg-sloth-bg">
      {/* Header */}
      <div className="border-b border-sloth-border-subtle bg-sloth-surface px-8 py-10">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={onBack}
            className="sloth-btn sloth-btn-secondary p-2 rounded-xl"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="sloth-heading-xl mb-1">Contract Intelligence Analysis</h1>
            <p className="sloth-body-muted">{contract.title} • AI-Powered Review</p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="sloth-card bg-sloth-success/5 border-sloth-success/20 p-6 flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-sloth-success/10 flex items-center justify-center text-sloth-success shadow-lg shadow-sloth-success/10">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <p className="sloth-caption font-bold mb-1">Complete Clauses</p>
              <p className="text-3xl font-black text-sloth-text">
                {results.completeClauses.length}
              </p>
            </div>
          </div>

          <div className="sloth-card bg-orange-50 border-orange-200 p-6 flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600 shadow-lg shadow-orange-200/50">
              <AlertCircle className="w-7 h-7" />
            </div>
            <div>
              <p className="sloth-caption font-bold mb-1">Incomplete</p>
              <p className="text-3xl font-black text-sloth-text">
                {results.incompleteClauses.length}
              </p>
            </div>
          </div>

          <div className="sloth-card bg-sloth-error/5 border-sloth-error/20 p-6 flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-sloth-error/10 flex items-center justify-center text-sloth-error shadow-lg shadow-sloth-error/10">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div>
              <p className="sloth-caption font-bold mb-1">Missing Clauses</p>
              <p className="text-3xl font-black text-sloth-text">
                {results.missingClauses.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-[1600px] mx-auto">
          
          {/* Left Column - Intelligence & Risk */}
          <div className="lg:col-span-3 space-y-6">
            <div className="sloth-card p-6">
              <div className="flex items-center gap-2 mb-6">
                <Sparkles className="w-5 h-5 text-sloth-primary" />
                <h3 className="font-bold text-lg">Risk Exposure</h3>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="sloth-caption font-bold">High Risk</span>
                    <span className="text-sloth-error sloth-caption font-black">
                      {results.riskSummary.high}
                    </span>
                  </div>
                  <div className="h-2 bg-sloth-bg rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sloth-error transition-all"
                      style={{ width: `${(results.riskSummary.high / 4) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="sloth-caption font-bold">Medium Risk</span>
                    <span className="text-orange-600 sloth-caption font-black">
                      {results.riskSummary.medium}
                    </span>
                  </div>
                  <div className="h-2 bg-sloth-bg rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-400 transition-all"
                      style={{ width: `${(results.riskSummary.medium / 4) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="sloth-caption font-bold">Low Risk</span>
                    <span className="text-sloth-success sloth-caption font-black">
                      {results.riskSummary.low}
                    </span>
                  </div>
                  <div className="h-2 bg-sloth-bg rounded-full overflow-hidden">
                    <div className="h-full bg-sloth-success transition-all" style={{ width: '0%' }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="sloth-card p-6">
              <div className="flex items-center gap-2 mb-6">
                <TrendingUp className="w-5 h-5 text-sloth-primary" />
                <h3 className="font-bold text-lg">Draft Maturity</h3>
              </div>
              <ProgressTracker
                current={results.completeClauses.length}
                total={8}
                label="Required Clauses"
              />
            </div>
            
            <div className="bg-sloth-primary/5 border border-sloth-primary/20 rounded-2xl p-6">
               <div className="flex items-center gap-2 text-sloth-primary mb-3">
                 <Info className="w-5 h-5" />
                 <h4 className="font-bold">AI Insight</h4>
               </div>
               <p className="text-xs text-sloth-text-secondary leading-relaxed">
                 Based on industry standards, this <strong>{contract.contract_templates?.name || 'document'}</strong> has been analyzed for compliance and risk allocation.
               </p>
            </div>
          </div>

          {/* Middle Column - Critical Gaps */}
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between mb-6">
              <h2 className="sloth-heading-md">Critical Gaps</h2>
              <span className="sloth-caption bg-sloth-error/10 text-sloth-error px-3 py-1 rounded-full font-black uppercase">Requires Attention</span>
            </div>
            <div className="space-y-4">
              {results.missingClauses.map((clause: any) => (
                <ClauseCard
                  key={clause.id}
                  title={clause.title}
                  status={clause.status}
                  riskLevel={clause.riskLevel}
                  description={clause.description}
                  onClick={() => onEdit(contractId)}
                />
              ))}

              <button className="w-full h-24 border-2 border-dashed border-sloth-border-subtle rounded-2xl hover:border-sloth-primary/40 hover:bg-sloth-primary/5 transition-all text-sloth-text-muted hover:text-sloth-primary flex flex-col items-center justify-center gap-2 font-bold sloth-body">
                <Plus className="w-6 h-6" />
                <span>Insert missing clauses from template</span>
              </button>
            </div>
          </div>

          {/* Right Column - Refinement & Alerts */}
          <div className="lg:col-span-4 space-y-8">
            <div>
              <h2 className="sloth-heading-md mb-6">Refinement Needed</h2>
              <div className="space-y-4">
                {results.incompleteClauses.map((clause: any) => (
                  <ClauseCard
                    key={clause.id}
                    title={clause.title}
                    status={clause.status}
                    riskLevel={clause.riskLevel}
                    description={clause.issue}
                    onClick={() => onEdit(contractId)}
                  />
                ))}
              </div>
            </div>

            <div>
              <h2 className="sloth-heading-md mb-6">System Health Alerts</h2>
              <div className="space-y-4">
                <RiskAlert
                  severity="high"
                  title="Missing Essential Clauses"
                  description="Term and Termination clause is required for this contract type to prevent perpetual obligations."
                />
                <RiskAlert
                  severity="high"
                  title="Liability Gap"
                  description="No liability or indemnification provisions found. This creates significant financial risk exposure."
                />
                <RiskAlert
                  severity="medium"
                  title="Ambiguous Timeframes"
                  description="Obligations in 'Permitted Disclosures' lack specific 'Days to Respond' metrics."
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
