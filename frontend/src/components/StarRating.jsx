import { Star } from 'lucide-react';
import { cn } from '../utils/helpers';

export default function StarRating({ value = 5, size = 14, className, showValue = false }) {
  const rounded = Math.round(Number(value) || 0);

  return (
    <div className={cn('flex items-center gap-1', className)} aria-label={`Rated ${rounded} out of 5`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          size={size}
          strokeWidth={1.4}
          className={index < rounded ? 'fill-sage text-sage' : 'text-sage/35'}
        />
      ))}
      {showValue ? (
        <span className="ml-1.5 text-[11px] uppercase tracking-[0.14em] text-sage">{rounded}.0</span>
      ) : null}
    </div>
  );
}
