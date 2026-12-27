
import { Link } from 'react-router-dom';
import { cn } from '../utils/helpers';

export default function Logo({ light = false, className, compact = false, asLink = true }) {
  const content = (
    <span className={cn('group inline-flex items-center gap-3', className)}>
      <img
        src="/favicon.jpeg"
        alt=""
        aria-hidden="true"
        className="h-9 w-9 shrink-0 object-contain"
      />

      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display text-[23px] tracking-[0.01em]',
            light ? 'text-bone' : 'text-forest-deep'
          )}
        >
          FineLine
        </span>

        {!compact && (
          <span
            className={cn(
              'mt-1 text-[8px] font-medium uppercase tracking-[0.42em]',
              light ? 'text-sage-soft/80' : 'text-sage'
            )}
          >
            Interior
          </span>
        )}
      </span>
    </span>
  );

  if (!asLink) return content;

  return (
    <Link to="/" aria-label="FineLine Interior — home" className="inline-flex">
      {content}
    </Link>
  );
}
