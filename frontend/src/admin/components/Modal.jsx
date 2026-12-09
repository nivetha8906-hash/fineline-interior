import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '../../utils/helpers';

export default function Modal({ open, onClose, title, description, children, footer, size = 'md' }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
  };

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[150] flex items-end justify-center p-0 sm:items-center sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-forest-deep/55 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.99 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={cn(
              'relative z-10 flex max-h-[92vh] w-full flex-col border border-forest/10 bg-bone shadow-2xl',
              sizes[size]
            )}
          >
            <div className="flex items-start justify-between gap-6 border-b border-forest/10 px-6 py-5">
              <div>
                <h2 className="font-display text-2xl leading-tight text-forest-deep">{title}</h2>
                {description ? (
                  <p className="mt-1 text-[12.5px] leading-relaxed text-charcoal/60">{description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="mt-1 text-sage transition-colors hover:text-forest"
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            </div>

            <div className="scrollbar-thin flex-1 overflow-y-auto px-6 py-6">{children}</div>

            {footer ? (
              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-forest/10 bg-white/50 px-6 py-4">
                {footer}
              </div>
            ) : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
