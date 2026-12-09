import { Link } from 'react-router-dom';
import { cn } from '../utils/helpers';

/**
 * FineLine Interior wordmark.
 *
 * The mark is drawn as a single fine line forming an "F" — a quiet reference
 * to the studio name. No logo image files were supplied with the brief, so the
 * identity is built as vector line-art (crisp at every size, no raster assets).
 */
export default function Logo({ light = false, className, compact = false, asLink = true }) {
  const content = (
    <span className={cn('group inline-flex items-center gap-3', className)}>
      <svg
        viewBox="0 0 40 40"
        aria-hidden="true"
        className={cn(
          'h-9 w-9 shrink-0 transition-transform duration-500 ease-soft group-hover:rotate-0',
          light ? 'text-sage-soft' : 'text-forest'
        )}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="square"
      >
        <rect x="1" y="1" width="38" height="38" strokeWidth="1" opacity="0.35" />
        <path d="M14 10v20" />
        <path d="M14 10.5h13" />
        <path d="M14 20.5h9" />
        <circle cx="28.5" cy="29" r="1.6" fill="currentColor" stroke="none" />
      </svg>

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
