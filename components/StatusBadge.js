import { STATUS } from '@/lib/formato';

export default function StatusBadge({ status, grande }) {
  return (
    <span className={`status-badge status-${status.toLowerCase()}${grande ? ' status-badge-lg' : ''}`}>{STATUS[status]}</span>
  );
}
