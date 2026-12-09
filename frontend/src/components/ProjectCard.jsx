import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { cn, imageUrl } from '../utils/helpers';

export default function ProjectCard({ project, className, priority = false }) {
  const categoryName = project.category?.name || project.category || 'Project';

  return (
    <Link
      to={`/portfolio/${project.slug}`}
      className={cn('group block', className)}
      aria-label={`View project: ${project.title}`}
    >
      <div className="relative overflow-hidden bg-linen">
        <div className="aspect-[4/5] w-full overflow-hidden">
          <img
            src={imageUrl(project.coverImage)}
            alt={project.title}
            loading={priority ? 'eager' : 'lazy'}
            className="img-hover h-full w-full object-cover"
          />
        </div>

        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">
          <span className="bg-bone/90 px-3 py-1.5 text-[9px] font-medium uppercase tracking-[0.18em] text-forest backdrop-blur-sm">
            {categoryName}
          </span>
          {project.featured ? (
            <span className="bg-forest/90 px-3 py-1.5 text-[9px] font-medium uppercase tracking-[0.18em] text-bone backdrop-blur-sm">
              Featured
            </span>
          ) : null}
        </div>

        <div className="absolute inset-x-0 bottom-0 translate-y-1 bg-gradient-to-t from-forest-deep/85 via-forest-deep/35 to-transparent p-5 opacity-0 transition-all duration-500 ease-soft group-hover:translate-y-0 group-hover:opacity-100 max-md:opacity-100 max-md:translate-y-0">
          <div className="flex items-end justify-between gap-4">
            <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-bone/75">
              <MapPin size={12} />
              {project.location}
            </p>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-bone/40 text-bone">
              <ArrowUpRight size={15} />
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-start justify-between gap-4 pt-5">
        <div>
          <h3 className="font-display text-[1.45rem] leading-tight text-forest-deep transition-colors duration-300 group-hover:text-olive">
            {project.title}
          </h3>
          <p className="mt-1.5 text-[11px] uppercase tracking-[0.16em] text-sage">
            {[project.year, project.area].filter(Boolean).join('  ·  ')}
          </p>
        </div>
      </div>
    </Link>
  );
}
