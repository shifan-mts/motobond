import { Badge } from '../ui/Badge.jsx';

const STATUS_TONE = {
  AVAILABLE: 'success',
  DEPLETED: 'neutral',
  DAMAGED: 'danger',
  RECEIPT: 'success',
  CUT: 'info',
  ADJUSTMENT: 'warning',
  DAMAGE: 'danger',
  LOW: 'warning',
  CRITICAL: 'danger',
  OK: 'success',
  ACTIVE: 'success',
  INACTIVE: 'neutral',
};

const DOT_TONE = {
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
  info: 'bg-blue-500',
  neutral: 'bg-slate-400',
  brand: 'bg-brand-600',
};

export function StatusBadge({ status, className }) {
  if (!status) return null;
  const tone = STATUS_TONE[status] || 'neutral';
  const label = String(status).charAt(0) + String(status).slice(1).toLowerCase();
  return (
    <Badge tone={tone} className={className}>
      <span className={`h-1.5 w-1.5 rounded-full ${DOT_TONE[tone]}`} aria-hidden="true" />
      {label}
    </Badge>
  );
}
