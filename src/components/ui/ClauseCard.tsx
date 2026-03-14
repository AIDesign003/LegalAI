import { CheckCircle2, Clock, AlertTriangle, ChevronRight } from 'lucide-react';

interface ClauseCardProps {
  title: string;
  status: 'complete' | 'draft' | 'missing' | 'review';
  riskLevel?: 'low' | 'medium' | 'high' | 'critical';
  description?: string;
  onClick?: () => void;
}

export function ClauseCard({ title, status, riskLevel, description, onClick }: ClauseCardProps) {
  const getStatusIcon = () => {
    switch (status) {
      case 'complete':
        return <CheckCircle2 className="w-5 h-5 text-sloth-success" />;
      case 'draft':
      case 'review':
        return <Clock className="w-5 h-5 text-orange-400" />;
      case 'missing':
        return <AlertTriangle className="w-5 h-5 text-sloth-error" />;
      default:
        return null;
    }
  };

  const getRiskBadge = () => {
    if (!riskLevel) return null;
    const colors = {
      low: 'text-sloth-success bg-sloth-success/10',
      medium: 'text-orange-600 bg-orange-100',
      high: 'text-sloth-error bg-sloth-error/10',
      critical: 'text-sloth-error bg-sloth-error/20 font-bold',
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider ${colors[riskLevel]}`}>
        {riskLevel} risk
      </span>
    );
  };

  return (
    <div 
      onClick={onClick}
      className={`sloth-card p-5 cursor-pointer hover:shadow-sloth-shadow-card-hover group transition-all ${
        status === 'missing' ? 'border-sloth-error/30 bg-sloth-error/5' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {getStatusIcon()}
          <div>
            <h4 className="font-bold text-sloth-text group-hover:text-sloth-primary transition-colors">{title}</h4>
            <div className="flex items-center gap-2 mt-1">
              <span className="sloth-caption capitalize">{status}</span>
              {getRiskBadge()}
            </div>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-sloth-text-muted group-hover:text-sloth-text transition-all group-hover:translate-x-1" />
      </div>
      {description && (
        <p className="text-xs text-sloth-text-secondary leading-relaxed pl-8">
          {description}
        </p>
      )}
    </div>
  );
}
