import { Plus, TrendingUp, AlertCircle, FileText, Sparkles, Activity } from 'lucide-react';
import { ContractCard } from '../ui/ContractCard';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface DashboardPageProps {
  onNewContract: () => void;
  onEditContract: (id: string) => void;
  onAnalyzeContract: (id: string) => void;
}

export default function DashboardPage({ onNewContract, onEditContract, onAnalyzeContract }: DashboardPageProps) {
  const { user } = useAuth();
  const [recentDrafts, setRecentDrafts] = useState<any[]>([]);
  const [stats, setStats] = useState([
    { label: 'Active Drafts', value: '0', icon: FileText, color: 'text-sloth-primary' },
    { label: 'Completed', value: '0', icon: TrendingUp, color: 'text-sloth-success' },
    { label: 'High Risk', value: '0', icon: AlertCircle, color: 'text-sloth-error' },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    // Fetch recent contracts
    const { data: contracts, error } = await supabase
      .from('contracts')
      .select('*, contract_templates(name)')
      .eq('user_id', user!.id)
      .order('updated_at', { ascending: false })
      .limit(3);

    if (!error && contracts) {
      setRecentDrafts((contracts as any[]).map(c => ({
        id: c.id,
        title: c.title,
        type: c.contract_templates?.name || 'Custom Contract',
        status: c.status === 'draft' ? 'draft' : 'completed',
        lastModified: new Date(c.updated_at).toLocaleDateString(),
        progress: { current: 15, total: 20 }, // Mock progress for now
      })));

      // Fetch all contracts for stats
      const { data: allContracts } = await supabase
        .from('contracts')
        .select('status')
        .eq('user_id', user!.id);

      if (allContracts) {
        const activeCount = (allContracts as any[]).filter(c => c.status === 'draft').length;
        const completeCount = (allContracts as any[]).filter(c => c.status === 'finalized').length;
        
        setStats([
          { label: 'Active Drafts', value: activeCount.toString(), icon: FileText, color: 'text-sloth-primary' },
          { label: 'Completed', value: completeCount.toString(), icon: TrendingUp, color: 'text-sloth-success' },
          { label: 'High Risk', value: '0', icon: AlertCircle, color: 'text-sloth-error' }, // Risk would need analysis
        ]);
      }
    }
    setLoading(false);
  };

  if (loading) {
     return (
       <div className="h-full flex items-center justify-center bg-sloth-bg">
          <div className="w-10 h-10 border-4 border-sloth-primary border-t-transparent rounded-full animate-spin"></div>
       </div>
     );
  }
  return (
    <div className="bg-sloth-bg min-h-full">
      {/* Header */}
      <div className="border-b border-sloth-border-subtle bg-sloth-surface">
        <div className="px-8 py-10">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h1 className="sloth-heading-xl mb-2">Dashboard</h1>
              <p className="sloth-body-muted font-bold">
                Welcome back. Here's an overview of your contract drafting activity.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                className={`sloth-btn sloth-btn-secondary relative overflow-hidden group ${loading ? 'opacity-80' : ''}`}
                onClick={fetchDashboardData}
                disabled={loading}
              >
                <div className="absolute inset-0 bg-sloth-primary/5 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                {loading ? <Activity className="w-5 h-5 text-sloth-primary animate-pulse" /> : <Sparkles className="w-5 h-5 text-sloth-primary" />}
                <span>{loading ? 'Analyzing...' : 'AI Quick Sync'}</span>
              </button>
              <button
                onClick={onNewContract}
                className="sloth-btn sloth-btn-primary"
              >
                <Plus className="w-5 h-5" />
                <span>New Contract</span>
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="sloth-card p-6 flex items-center gap-5 group hover:border-sloth-primary/30 transition-all cursor-default"
              >
                <div className="w-14 h-14 rounded-2xl bg-sloth-bg flex items-center justify-center group-hover:bg-sloth-primary/5 transition-colors shadow-sm">
                  <stat.icon className={`w-7 h-7 ${stat.color}`} />
                </div>
                <div>
                  <p className="sloth-caption text-sloth-text-secondary font-bold uppercase tracking-wider">
                    {stat.label}
                  </p>
                  <p className="text-3xl font-black text-sloth-text">
                    {stat.value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Column: Stats and Recent Drafts */}
          <div className="lg:col-span-8 space-y-12">
            <div>
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="sloth-heading-lg mb-1">Drafting Intelligence</h2>
                  <p className="sloth-body-muted font-bold">Your recent work and document health</p>
                </div>
                <button className="sloth-link text-[10px] uppercase font-black tracking-widest">View Repository</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {recentDrafts.map((draft) => (
                  <div key={draft.id} className="relative group">
                    <ContractCard
                      {...draft}
                      onClick={() => onEditContract(draft.id)}
                    />
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onAnalyzeContract(draft.id);
                      }}
                      className="absolute top-4 right-4 p-2.5 bg-sloth-surface/90 backdrop-blur-sm border border-sloth-border-subtle rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-sloth-primary/10 hover:text-sloth-primary hover:border-sloth-primary/30 shadow-xl"
                    >
                      <Sparkles className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                
                {recentDrafts.length === 0 && (
                   <div className="md:col-span-2 sloth-card p-12 border-dashed flex flex-col items-center justify-center text-center bg-sloth-surface/30">
                      <div className="w-16 h-16 bg-sloth-bg rounded-2xl flex items-center justify-center mb-4">
                        <Plus className="w-8 h-8 text-sloth-text-muted" />
                      </div>
                      <h3 className="font-bold text-lg mb-2">No active drafts</h3>
                      <p className="text-sm text-sloth-text-muted mb-6">Start a new project with AI assistance</p>
                      <button onClick={onNewContract} className="sloth-btn sloth-btn-primary">Create Document</button>
                   </div>
                )}
              </div>
            </div>

            {/* AI Insights Section */}
            <div className="sloth-card p-8 bg-gradient-to-br from-sloth-surface to-sloth-bg border-sloth-primary/10 overflow-hidden relative">
               <div className="absolute top-0 right-0 w-64 h-64 bg-sloth-primary/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
               <div className="relative">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-sloth-primary/10 rounded-lg">
                      <Activity className="w-5 h-5 text-sloth-primary" />
                    </div>
                    <h3 className="sloth-heading-sm mb-0">Market Pulse</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     <div className="p-4 bg-white/50 backdrop-blur-sm rounded-xl border border-white/20">
                        <p className="text-[10px] font-black uppercase text-sloth-text-muted mb-2">Standard Deviation</p>
                        <p className="text-sm font-bold text-sloth-text">Liability caps in Tech MSAs rising by 12% in Q1</p>
                     </div>
                     <div className="p-4 bg-white/50 backdrop-blur-sm rounded-xl border border-white/20">
                        <p className="text-[10px] font-black uppercase text-sloth-text-muted mb-2">Clause Popularity</p>
                        <p className="text-sm font-bold text-sloth-text">'Force Majeure' expansion for pandemic-scale events</p>
                     </div>
                     <div className="p-4 bg-white/50 backdrop-blur-sm rounded-xl border border-white/20">
                        <p className="text-[10px] font-black uppercase text-sloth-text-muted mb-2">Risk Alert</p>
                        <p className="text-sm font-bold text-sloth-text">New GDPR-level regulations pending in SE Asia</p>
                     </div>
                  </div>
               </div>
            </div>
          </div>

          {/* Right Column: AI Activity Feed */}
          <div className="lg:col-span-4 space-y-8">
            <div className="sloth-card bg-sloth-surface overflow-hidden border-none shadow-xl">
              <div className="px-6 py-5 border-b border-sloth-border-subtle bg-sloth-bg/30">
                <h3 className="font-bold text-sm uppercase tracking-widest text-sloth-text flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-sloth-primary" />
                  AI Intelligence Feed
                </h3>
              </div>
              <div className="p-6 space-y-6">
                {[
                  { time: '2m ago', action: 'Automated Risk Audit', target: 'NDA_Acme_Corp.pdf', status: 'High Risk Found' },
                  { time: '45m ago', action: 'Clause Expansion', target: 'Service_Agreement_v2', status: 'Optimization' },
                  { time: '3h ago', action: 'Standardization', target: 'Employment_Offer_ST', status: 'Success' },
                  { time: '5h ago', action: 'Market Synthesis', target: 'Liability_Clause_Research', status: 'Analysis' },
                ].map((item, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="w-1 h-auto bg-sloth-primary/20 rounded-full"></div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-black text-sloth-text-muted uppercase">{item.time}</span>
                        <span className="w-1 h-1 rounded-full bg-sloth-border"></span>
                        <span className="text-[10px] font-black text-sloth-primary uppercase">{item.status}</span>
                      </div>
                      <p className="text-sm font-bold text-sloth-text mb-0.5">{item.action}</p>
                      <p className="text-xs text-sloth-text-muted truncate w-48">{item.target}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 bg-sloth-bg/20 border-t border-sloth-border-subtle">
                <button className="w-full py-2 bg-white rounded-xl text-xs font-bold text-sloth-text hover:bg-sloth-primary hover:text-white transition-all">
                  Full Audit History
                </button>
              </div>
            </div>

            <div className="sloth-card p-6 bg-sloth-primary text-white border-none shadow-2xl shadow-sloth-primary/20 relative overflow-hidden group">
               <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full group-hover:scale-125 transition-all duration-500"></div>
               <h4 className="font-black uppercase text-[10px] tracking-[0.2em] mb-4 opacity-80">Pro Intelligence</h4>
               <p className="text-lg font-bold leading-tight mb-6">Unlock deep multi-document semantic analysis</p>
               <button className="px-6 py-2 bg-white text-sloth-primary rounded-xl text-xs font-bold hover:shadow-xl transition-all">
                  Upgrade Plan
               </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}