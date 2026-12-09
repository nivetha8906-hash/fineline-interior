import { STATUS_STYLES } from '../../utils/constants';
import { cn } from '../../utils/helpers';

export default function StatusBadge({ status, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.1em]',
        STATUS_STYLES[status] || 'border-forest/20 bg-white text-charcoal/60',
        className
      )}
    >
      {status}
    </span>
  );
}
