import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { cn } from '../utils/helpers';

export function Spinner({ size = 18, className }) {
  return <Loader2 size={size} className={cn('animate-spin', className)} />;
}

/** Full-section loading state. */
export function Loader({ label = 'Loading', className, light = false }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-4 py-24',
        light ? 'text-bone/70' : 'text-sage',
        className
      )}
    >
      <Loader2 size={26} className="animate-spin" />
      <p className="text-[10px] font-medium uppercase tracking-label">{label}</p>
    </div>
  );
}

/** Error state with a retry action. */
export function ErrorState({ message, onRetry, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-4 border border-forest/10 bg-white/60 px-6 py-16 text-center',
        className
      )}
    >
      <AlertCircle size={26} className="text-olive" />
      <p className="max-w-md text-[14px] leading-relaxed text-charcoal/75">
        {message || 'We could not load this content right now.'}
      </p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="btn btn-outline btn-sm">
          <RefreshCw size={13} /> Try again
        </button>
      ) : null}
    </div>
  );
}

/** Friendly empty state for tables and galleries. */
export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-4 px-6 py-16 text-center',
        className
      )}
    >
      {Icon ? (
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-forest/15 text-sage">
          <Icon size={20} />
        </span>
      ) : null}
      <div>
        <p className="font-display text-xl text-forest-deep">{title}</p>
        {description ? (
          <p className="mx-auto mt-2 max-w-sm text-[13.5px] leading-relaxed text-charcoal/65">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
