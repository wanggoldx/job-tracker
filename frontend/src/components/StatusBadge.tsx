import type { JobStatus } from '../types/job';

const STATUS_CONFIG: Record<JobStatus, { label: string; color: string; bg: string }> = {
  applied: { label: 'Applied', color: '#2563eb', bg: '#dbeafe' },
  interview: { label: 'Interview', color: '#d97706', bg: '#fef3c7' },
  offer: { label: 'Offer', color: '#16a34a', bg: '#dcfce7' },
  rejected: { label: 'Rejected', color: '#dc2626', bg: '#fee2e2' },
};

interface StatusBadgeProps {
  status: JobStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.applied;
  return (
    <span
      className="status-badge"
      style={{ color: config.color, backgroundColor: config.bg }}
    >
      {config.label}
    </span>
  );
}
