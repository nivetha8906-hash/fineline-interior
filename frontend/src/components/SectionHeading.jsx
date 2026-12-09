import { cn } from '../utils/helpers';

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  light = false,
  action,
  className,
}) {
  const centered = align === 'center';

  return (
    <div
      className={cn(
        'flex flex-col gap-6 md:flex-row md:items-end md:justify-between',
        centered && 'md:flex-col md:items-center',
        className
      )}
    >
      <div className={cn('max-w-2xl', centered && 'text-center')}>
        {eyebrow ? (
          <span className={cn('eyebrow', light && 'eyebrow-light')}>{eyebrow}</span>
        ) : null}
        <h2
          className={cn(
            'mt-5 text-balance font-display text-[clamp(2rem,4vw,3.4rem)] leading-[1.06]',
            light ? 'text-bone' : 'text-forest-deep'
          )}
        >
          {title}
        </h2>
        {description ? (
          <p
            className={cn(
              'mt-5 max-w-xl text-[15.5px] leading-[1.8]',
              centered && 'mx-auto',
              light ? 'text-bone/70' : 'text-charcoal/75'
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
