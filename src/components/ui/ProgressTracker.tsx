
interface ProgressTrackerProps {
  current: number;
  total: number;
  label: string;
}

export function ProgressTracker({ current, total, label }: ProgressTrackerProps) {
  const percentage = Math.round((current / total) * 100);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="sloth-caption font-bold">{label}</span>
        <span className="sloth-caption font-bold text-sloth-primary">{current} / {total}</span>
      </div>
      <div className="h-2.5 bg-sloth-bg rounded-full overflow-hidden border border-sloth-border-subtle">
        <div 
          className="h-full bg-sloth-primary transition-all duration-500 rounded-full shadow-lg shadow-sloth-primary/20"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className="text-[10px] text-sloth-text-muted font-bold uppercase tracking-wider text-right">
        {percentage}% Complete
      </p>
    </div>
  );
}
