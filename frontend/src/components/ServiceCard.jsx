import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn, imageUrl } from '../utils/helpers';
import ServiceIcon from './ServiceIcon';

export default function ServiceCard({ service, index = 0 }) {
  return (
    <article className="group flex h-full flex-col border border-forest/10 bg-white transition-colors duration-500 hover:border-sage/50">
      <div className="relative aspect-[16/11] overflow-hidden bg-linen">
        <img
          src={imageUrl(service.image)}
          alt={service.title}
          loading="lazy"
          className="img-hover h-full w-full object-cover"
        />
        <span className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center bg-bone/95 text-forest backdrop-blur-sm">
          <ServiceIcon name={service.icon} size={17} />
        </span>
        <span className="absolute right-4 top-4 font-display text-sm text-bone/90">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-[1.6rem] leading-tight text-forest-deep">{service.title}</h3>
        <p className="mt-3 flex-1 text-[14px] leading-[1.75] text-charcoal/70">
          {service.shortDescription}
        </p>

        <div className="mt-6 flex items-center justify-between border-t border-forest/10 pt-5">
          <span className="text-[10px] uppercase tracking-[0.16em] text-sage">
            {service.startingPrice || 'Tailored to your home'}
          </span>
          <Link
            to={`/contact?service=${encodeURIComponent(service.title)}`}
            className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-label text-forest transition-colors hover:text-olive"
          >
            Enquire
            <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}
