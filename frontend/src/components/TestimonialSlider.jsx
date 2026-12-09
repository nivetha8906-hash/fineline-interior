import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Quote } from 'lucide-react';
import StarRating from './StarRating';
import { cn, imageUrl, initials } from '../utils/helpers';

export default function TestimonialSlider({ testimonials = [], className, light = false }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = testimonials.length;

  const go = useCallback(
    (direction) => {
      if (!total) return;
      setIndex((current) => (current + direction + total) % total);
    },
    [total]
  );

  useEffect(() => {
    if (paused || total <= 1) return undefined;
    const timer = setTimeout(() => go(1), 7200);
    return () => clearTimeout(timer);
  }, [index, paused, total, go]);

  if (!total) return null;

  const active = testimonials[index] || testimonials[0];

  return (
    <div
      className={cn('relative', className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="flex items-center gap-3">
        <Quote size={26} className={light ? 'text-sage-soft/60' : 'text-sage/50'} strokeWidth={1} />
        <StarRating value={active.rating} size={13} />
      </div>

      <div className="mt-7 min-h-[190px] sm:min-h-[170px]">
        <AnimatePresence mode="wait">
          <motion.blockquote
            key={active._id || index}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <p
              className={cn(
                'font-display text-[clamp(1.35rem,2.5vw,2rem)] leading-[1.38]',
                light ? 'text-bone' : 'text-forest-deep'
              )}
            >
              “{active.review}”
            </p>
            <footer className="mt-7 flex items-center gap-4">
              {active.photo ? (
                <img
                  src={imageUrl(active.photo)}
                  alt={active.name}
                  className="h-11 w-11 rounded-full object-cover"
                />
              ) : (
                <span
                  className={cn(
                    'flex h-11 w-11 items-center justify-center rounded-full text-[12px] font-medium',
                    light ? 'bg-bone/10 text-sage-soft' : 'bg-sage-soft/40 text-forest'
                  )}
                >
                  {initials(active.name)}
                </span>
              )}
              <div>
                <p className={cn('text-[13.5px] font-medium', light ? 'text-bone' : 'text-forest-deep')}>
                  {active.name}
                </p>
                <p className={cn('mt-0.5 text-[11px] uppercase tracking-[0.14em]', light ? 'text-bone/45' : 'text-sage')}>
                  {[active.projectType, active.location].filter(Boolean).join(' · ')}
                </p>
              </div>
            </footer>
          </motion.blockquote>
        </AnimatePresence>
      </div>

      <div className="mt-8 flex items-center justify-between border-t pt-6"
        style={{ borderColor: light ? 'rgba(199,203,184,0.18)' : 'rgba(15,31,23,0.1)' }}
      >
        <p className={cn('text-[10px] uppercase tracking-label', light ? 'text-bone/40' : 'text-sage')}>
          {String(index + 1).padStart(2, '0')} <span className="opacity-50">/ {String(total).padStart(2, '0')}</span>
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => go(-1)}
            className={cn(
              'flex h-10 w-10 items-center justify-center border transition-colors',
              light
                ? 'border-bone/25 text-bone/70 hover:border-bone hover:text-bone'
                : 'border-forest/20 text-forest hover:bg-forest hover:text-bone'
            )}
            aria-label="Previous testimonial"
          >
            <ArrowLeft size={15} />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            className={cn(
              'flex h-10 w-10 items-center justify-center border transition-colors',
              light
                ? 'border-bone/25 text-bone/70 hover:border-bone hover:text-bone'
                : 'border-forest/20 text-forest hover:bg-forest hover:text-bone'
            )}
            aria-label="Next testimonial"
          >
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
