import { Link } from 'react-router-dom';
import { imageUrl, cn } from '../utils/helpers';

/**
 * Shared inner-page banner: photograph, dark forest wash and the page title.
 */
export default function PageHero({ eyebrow, title, description, image, children, className }) {
  return (
    <section className={cn('relative isolate flex min-h-[56vh] items-end overflow-hidden bg-forest-deep pb-14 pt-36 sm:min-h-[60vh] lg:pb-20', className)}>
      {image ? (
        <img
          src={imageUrl(image)}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
      ) : null}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-deep via-forest-deep/70 to-forest-deep/35" />

      <div className="shell">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-[10px] uppercase tracking-label text-bone/50">
          <Link to="/" className="transition-colors hover:text-bone">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-sage-soft">{eyebrow || title}</span>
        </nav>

        {eyebrow ? <span className="eyebrow eyebrow-light">{eyebrow}</span> : null}
        <h1 className="mt-4 max-w-4xl text-balance font-display text-[clamp(2.4rem,5.4vw,4.6rem)] leading-[1.02] text-bone">
          {title}
        </h1>
        {description ? (
          <p className="mt-6 max-w-2xl text-[15.5px] leading-[1.8] text-bone/70">{description}</p>
        ) : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </section>
  );
}
