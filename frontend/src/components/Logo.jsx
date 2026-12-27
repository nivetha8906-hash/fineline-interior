
import { Link } from 'react-router-dom';
import { cn } from '../utils/helpers';

export default function Logo({ light = false, className, compact = false, asLink = true }) {
  const content = (
    <span className={cn('group inline-flex items-center gap-3', className)}>
      <img
        src="/favicon.jpeg"
        alt="FineLine Interior"
        className={cn(
          'h-9 w-auto shrink-0 object-contain',
          compact && 'h-8'
        )}
      />
    </span>
  );

  if (!asLink) return content;

  return (
    <Link to="/" aria-label="FineLine Interior — home" className="inline-flex">
      {content}
    </Link>
  );
}
