import { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  MapPin,
  Globe,
  FileText,
  Activity,
  Plus,
  Edit3,
  MoreVertical,
  Shield,
  Layers,
  ArrowRight,
} from 'lucide-react';

type TabType = 'overview' | 'contracts' | 'clauses' | 'risk' | 'templates';

interface Contract {
  id: string;
  title: string;
  type: string;
  status: 'active' | 'expired' | 'draft' | 'renewal-due' | 'completed';
  startDate: string;
  endDate: string;
  value: string;
}

interface ClauseBehavior {
  clauseType: string;
  negotiationPattern: string;
  editFrequency: 'rarely' | 'sometimes' | 'often';
  preferredLanguage: string;
}

interface RiskItem {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  occurrence: number;
  lastSeen: string;
}

interface ClientProfileProps {
  clientId: string;
  onBack: () => void;
  onNewDraft?: (clientId: string) => void;
}

export default function ClientProfile({ clientId, onBack, onNewDraft }: ClientProfileProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  // Mock client data (in production, fetch from API using clientId)
  const client = {
    id: clientId,
    name: 'Tech Solutions Inc.',
    industry: 'Technology',
    jurisdiction: 'India',
    riskRating: 'low' as const,
    activeContracts: 12,
    totalContracts: 47,
    revenue: '₹250M',
    founded: '2018',
    employees: '250-500',
    website: 'www.techsolutions.com',
    contactName: 'Rajesh Kumar',
    contactEmail: 'rajesh@techsolutions.com',
    contactPhone: '+91 98765 43210',
    address: 'Mumbai, Maharashtra, India',
    lastEngagement: '2 days ago',
    relationshipStart: 'January 2020',
    description:
      'Leading technology solutions provider specializing in enterprise software development and digital transformation services across South Asia.',
  };

  const contracts: Contract[] = [
    {
      id: 'contract-001',
      title: 'Master Services Agreement',
      type: 'Service Agreement',
      status: 'active',
      startDate: '2023-01-15',
      endDate: '2024-01-15',
      value: '₹12M',
    },
    {
      id: 'contract-002',
      title: 'Non-Disclosure Agreement',
      type: 'NDA',
      status: 'active',
      startDate: '2023-06-01',
      endDate: '2024-06-01',
      value: '—',
    },
    {
      id: 'contract-003',
      title: 'Software License Agreement',
      type: 'Licensing',
      status: 'renewal-due',
      startDate: '2022-03-10',
      endDate: '2024-03-10',
      value: '₹8M',
    },
  ];

  const clauseBehaviors: ClauseBehavior[] = [
    {
      clauseType: 'Liability Cap',
      negotiationPattern: 'Always requests 12-month cap',
      editFrequency: 'rarely',
      preferredLanguage: 'Prefers direct contract value cap over revenue-based',
    },
    {
      clauseType: 'Indemnification',
      negotiationPattern: 'Seeks mutual indemnification',
      editFrequency: 'sometimes',
      preferredLanguage: 'Standard carve-outs for IP infringement',
    },
  ];

  const risks: RiskItem[] = [
    {
      id: 'risk-001',
      type: 'Liability Exposure',
      severity: 'medium',
      description: 'Client historically negotiates uncapped liability in 3 contracts',
      occurrence: 3,
      lastSeen: '6 months ago',
    },
  ];

  const templates = [
    {
      id: 'template-001',
      name: 'Tech Services Agreement',
      usage: 8,
      lastUsed: '2 days ago',
    },
  ];

  const getRiskColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'text-sloth-success bg-sloth-success/10 border-sloth-success/20';
      case 'medium': return 'text-orange-600 bg-orange-50 border-orange-100';
      case 'high': return 'text-sloth-error bg-sloth-error/10 border-sloth-error/20';
      case 'critical': return 'text-sloth-error bg-sloth-error/20 border-sloth-error/40 font-bold';
      default: return 'text-sloth-text-secondary bg-sloth-bg';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-sloth-success bg-sloth-success/10';
      case 'renewal-due': return 'text-orange-600 bg-orange-50';
      case 'draft': return 'text-sloth-primary bg-sloth-primary/10';
      default: return 'text-sloth-text-muted bg-sloth-bg';
    }
  };

  return (
    <div className="h-full flex flex-col bg-sloth-bg overflow-hidden">
      {/* Header */}
      <div className="border-b border-sloth-border-subtle bg-sloth-surface px-8 py-10 flex-shrink-0">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sloth-text-secondary hover:text-sloth-text mb-6 sloth-caption font-bold group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-all" />
          Back to Directory
        </button>

        <div className="flex items-start justify-between">
          <div className="flex items-start gap-6">
            <div className="w-20 h-20 rounded-3xl bg-sloth-primary/10 flex items-center justify-center shadow-lg shadow-sloth-primary/5">
              <Building2 className="w-10 h-10 text-sloth-primary" />
            </div>
            <div>
              <div className="flex items-center gap-4 mb-2">
                <h1 className="sloth-heading-xl leading-none">{client.name}</h1>
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getRiskColor(client.riskRating)}`}>
                  {client.riskRating} risk
                </span>
              </div>
              <div className="flex items-center gap-4 mb-4 sloth-body-muted text-sm font-bold">
                <span>{client.industry}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-sloth-border" />
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  {client.jurisdiction}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-sloth-border" />
                <span>Relationship since {client.relationshipStart.split(' ')[1]}</span>
              </div>
              <p className="sloth-body-muted max-w-2xl text-sm leading-relaxed">
                {client.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
             <button
              onClick={() => onNewDraft && onNewDraft(client.id)}
              className="sloth-btn sloth-btn-primary h-12"
            >
              <Plus className="w-5 h-5" />
              <span>New Draft Plan</span>
            </button>
            <button className="sloth-btn sloth-btn-secondary h-12 p-3">
              <Edit3 className="w-5 h-5" />
            </button>
            <button className="sloth-btn sloth-btn-secondary h-12 p-3">
              <MoreVertical className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-6 mt-10">
          {[
            { label: 'Active Contracts', value: client.activeContracts, color: 'text-sloth-primary' },
            { label: 'Total Value', value: client.revenue, color: 'text-sloth-success' },
            { label: 'Intelligence Records', value: risks.length + clauseBehaviors.length, color: 'text-orange-500' },
            { label: 'Last Engagement', value: client.lastEngagement, color: 'text-sloth-text' },
          ].map((stat, i) => (
            <div key={i} className="sloth-card p-5 bg-sloth-surface-subtle/50">
              <p className="sloth-caption text-sloth-text-secondary font-bold uppercase tracking-widest mb-1">{stat.label}</p>
              <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-sloth-surface border-b border-sloth-border-subtle px-8 flex-shrink-0">
        <div className="flex gap-1">
          {[
            { id: 'overview', label: 'Company Profile', icon: Building2 },
            { id: 'contracts', label: 'Draft History', icon: FileText, count: contracts.length },
            { id: 'clauses', label: 'Behavior Log', icon: Activity },
            { id: 'risk', label: 'Risk IQ', icon: Shield, count: risks.length },
            { id: 'templates', label: 'Suggested Templates', icon: Layers, count: templates.length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`px-6 py-4 border-b-2 transition-all flex items-center gap-3 sloth-body font-bold text-sm ${
                activeTab === tab.id
                  ? 'border-sloth-primary text-sloth-primary bg-sloth-primary/5'
                  : 'border-transparent text-sloth-text-muted hover:text-sloth-text'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {tab.count !== undefined && (
                <span className="px-2 py-0.5 bg-sloth-border-subtle text-sloth-text rounded-full text-[10px]">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto bg-sloth-bg p-8">
        <div className="max-w-6xl mx-auto">
          
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="sloth-card p-8">
                <h3 className="sloth-heading-md mb-6">Business Intelligence</h3>
                <div className="space-y-6">
                   {[
                     { label: 'Industry', value: client.industry },
                     { label: 'Primary Jurisdiction', value: client.jurisdiction },
                     { label: 'Founded', value: client.founded },
                     { label: 'Employee Scale', value: client.employees },
                     { label: 'Official Domain', value: client.website, isLink: true },
                   ].map((item, i) => (
                     <div key={i} className="flex justify-between items-center py-3 border-b border-sloth-border-subtle last:border-0">
                        <span className="sloth-body text-sloth-text-secondary font-bold text-sm">{item.label}</span>
                        {item.isLink ? (
                          <a href="#" className="sloth-link text-sm font-black flex items-center gap-1.5"><Globe className="w-4 h-4"/>{item.value}</a>
                        ) : (
                          <span className="sloth-body font-black text-sm">{item.value}</span>
                        )}
                     </div>
                   ))}
                </div>
              </div>

              <div className="sloth-card p-8">
                <h3 className="sloth-heading-md mb-6">Key Stakeholders</h3>
                <div className="space-y-6">
                   {[
                     { label: 'Primary Legal Contact', value: client.contactName, icon: Mail },
                     { label: 'Communication Channel', value: client.contactEmail, icon: Mail },
                     { label: 'Direct Line', value: client.contactPhone, icon: Phone },
                     { label: 'Corporate Office', value: client.address, icon: MapPin },
                   ].map((item, i) => (
                     <div key={i} className="flex gap-4 items-start pb-6 border-b border-sloth-border-subtle last:border-0 last:pb-0">
                        <div className="w-10 h-10 rounded-xl bg-sloth-bg flex items-center justify-center text-sloth-primary">
                           <item.icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="sloth-caption text-sloth-text-secondary font-bold uppercase tracking-wider mb-1">{item.label}</p>
                          <p className="sloth-body font-black text-sm">{item.value}</p>
                        </div>
                     </div>
                   ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'contracts' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                 <h2 className="sloth-heading-md">Draft History</h2>
                 <button onClick={() => onNewDraft && onNewDraft(client.id)} className="sloth-btn sloth-btn-primary py-2 px-4 text-xs font-black uppercase">
                    New Agreement
                 </button>
              </div>
              {contracts.map((contract) => (
                <div key={contract.id} className="sloth-card p-6 flex items-center justify-between group hover:border-sloth-primary/30 cursor-pointer">
                  <div className="flex items-center gap-6 flex-1">
                    <div className="w-12 h-12 rounded-2xl bg-sloth-bg flex items-center justify-center group-hover:bg-sloth-primary/10 transition-colors">
                      <FileText className="w-6 h-6 text-sloth-text-muted group-hover:text-sloth-primary" />
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h4 className="font-bold text-lg">{contract.title}</h4>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${getStatusColor(contract.status)} border border-transparent`}>
                          {contract.status.replace('-', ' ')}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-sloth-text-secondary font-bold">
                        <span>{contract.type}</span>
                        <span className="w-1 h-1 rounded-full bg-sloth-border" />
                        <span>{contract.startDate} — {contract.endDate}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-8 mr-12 hidden lg:flex">
                     <div className="text-right">
                        <p className="sloth-caption font-bold mb-0.5">Value</p>
                        <p className="font-black text-sloth-text">{contract.value}</p>
                     </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-sloth-text-muted group-hover:text-sloth-primary group-hover:translate-x-1 transition-all" />
                </div>
              ))}
            </div>
          )}

          {/* Behavior and Risk tabs would follow similar SlothUI patterns */}
          {(activeTab === 'clauses' || activeTab === 'risk' || activeTab === 'templates') && (
            <div className="flex flex-col items-center justify-center py-32 sloth-card bg-transparent border-dashed">
               <Activity className="w-16 h-16 text-sloth-text-muted mb-6" />
               <h3 className="sloth-heading-md mb-2">Detailed {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Log</h3>
               <p className="sloth-body-muted font-bold">This section is being populated with historical drafting data.</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
