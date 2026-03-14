

interface StatusBadgeProps {
  status: 'complete' | 'draft' | 'missing' | 'review' | 'high-risk' | 'completed';
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const styles = {
    complete: 'bg-sloth-success/10 text-sloth-success',
    completed: 'bg-sloth-success/10 text-sloth-success',
    draft: 'bg-sloth-warning/10 text-sloth-warning',
    missing: 'bg-sloth-error/10 text-sloth-error',
    review: 'bg-sloth-primary/10 text-sloth-primary',
    'high-risk': 'bg-sloth-error/10 text-sloth-error'
  };

  const labels = {
    complete: 'Complete',
    completed: 'Completed',
    draft: 'Draft',
    missing: 'Missing',
    review: 'Review Required',
    'high-risk': 'High Risk'
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-[var(--radius-sm)] ${styles[status]} font-medium whitespace-nowrap`} style={{ fontSize: 'var(--text-xs)' }}>
      {labels[status]}
    </span>
  );
}
