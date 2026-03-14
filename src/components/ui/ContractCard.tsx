import { FileText, Clock, User, ArrowRight } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

interface ContractCardProps {
  title: string;
  type: string;
  status: 'draft' | 'review' | 'completed' | 'high-risk';
  progress?: {
    current: number;
    total: number;
  };
  lastModified: string;
  assignee: string;
  onClick?: () => void;
}

export function ContractCard({
  title,
  type,
  status,
  progress,
  lastModified,
  assignee,
  onClick,
}: ContractCardProps) {
  return (
    <div 
      onClick={onClick}
      className="sloth-card group cursor-pointer border border-transparent hover:border-sloth-primary/20 transition-all"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-lg bg-sloth-primary/10 flex items-center justify-center text-sloth-primary">
          <FileText className="w-5 h-5" />
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="mb-6">
        <h4 className="line-clamp-2 mb-1 group-hover:text-sloth-primary transition-colors">
          {title}
        </h4>
        <p className="sloth-caption">{type}</p>
      </div>

      {progress && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="sloth-caption">Progress</span>
            <span className="sloth-caption font-semibold">
              {progress.current}/{progress.total} clauses
            </span>
          </div>
          <div className="h-1.5 bg-sloth-bg rounded-full overflow-hidden">
            <div 
              className="h-full bg-sloth-primary transition-all duration-500"
              style={{ width: `${(progress.current / progress.total) * 100}%` }}
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-sloth-border-subtle">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 sloth-caption">
            <Clock className="w-3 h-3" />
            {lastModified}
          </div>
          <div className="flex items-center gap-1.5 sloth-caption">
            <User className="w-3 h-3" />
            {assignee}
          </div>
        </div>
        <ArrowRight className="w-4 h-4 text-sloth-icon opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
      </div>
    </div>
  );
}
