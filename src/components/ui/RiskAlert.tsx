
import { AlertTriangle, AlertCircle, Info, CheckCircle2 } from 'lucide-react';

interface RiskAlertProps {
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
}

export function RiskAlert({ severity, title, description }: RiskAlertProps) {
  const getStyles = () => {
    switch (severity) {
      case 'high':
      case 'critical':
        return 'bg-sloth-error/10 border-sloth-error/20 text-sloth-error';
      case 'medium':
        return 'bg-orange-100 border-orange-200 text-orange-700';
      case 'low':
        return 'bg-sloth-success/10 border-sloth-success/20 text-sloth-success';
      default:
        return 'bg-sloth-bg border-sloth-border-subtle text-sloth-text-secondary';
    }
  };

  const getIcon = () => {
    switch (severity) {
      case 'high':
      case 'critical':
        return <AlertTriangle className="w-5 h-5" />;
      case 'medium':
        return <AlertCircle className="w-5 h-5" />;
      case 'low':
        return <CheckCircle2 className="w-5 h-5" />;
      default:
        return <Info className="w-5 h-5" />;
    }
  };

  return (
    <div className={`p-4 rounded-xl border flex gap-3 ${getStyles()}`}>
      <div className="flex-shrink-0 mt-0.5">{getIcon()}</div>
      <div>
        <h4 className="font-bold text-sm mb-1">{title}</h4>
        <p className="text-xs opacity-90 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
