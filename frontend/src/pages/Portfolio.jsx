import { useCallback, useEffect, useMemo, useState } from 'react';
import { LayoutGrid, Search, X } from 'lucide-react';

import PageHero from '../components/PageHero';
import ProjectCard from '../components/ProjectCard';
import Reveal from '../components/Reveal';
import { EmptyState, ErrorState, Loader, Spinner } from '../components/Feedback';
import useTitle from '../hooks/useTitle';
import { categoriesApi, projectsApi } from '../services';
import { cn } from '../utils/helpers';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=80';

export default function Portfolio() {
  useTitle('Projects');
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Debounce the search field so typing does not fire a request per keystroke.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    categoriesApi
      .list()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await projectsApi.list({
        category: activeCategory,
        search: debouncedSearch || undefined,
        page,
        limit: 9,
      });
      setProjects(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [activeCategory, debouncedSearch, page]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  // A new filter should always start from the first page.
  useEffect(() => {
    setPage(1);
  }, [activeCategory, debouncedSearch]);

  const filterChips = useMemo(
    () => [{ _id: 'all', name: 'All projects', slug: 'all' }, ...categories],
    [categories]
  );

  const hasFilters = activeCategory !== 'all' || Boolean(debouncedSearch);

  return (
    <>
      <PageHero
        eyebrow="Portfolio"
        title="Spaces we have shaped."
        description="Browse a selection of completed homes, villas, offices and kitchens. Filter by category or search by location."
        image={HERO_IMAGE}
      />

      <section className="bg-bone py-14 lg:py-20">
        <div className="shell">
          {/* Filters */}
          <div className="flex flex-col gap-6 border-b border-forest/10 pb-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {filterChips.map((category) => {
                const value = category.slug || category._id;
                const active = activeCategory === value;
                return (
                  <button
                    key={category._id}
                    type="button"
                    onClick={() => setActiveCategory(value)}
                    className={cn(
                      'border px-4 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] transition-colors duration-300',
                      active
                        ? 'border-forest bg-forest text-bone'
                        : 'border-forest/15 text-charcoal/70 hover:border-forest/40 hover:text-forest'
                    )}
                  >
                    {category.name}
                    {category.projectCount ? (
                      <span className={cn('ml-2 text-[9px]', active ? 'text-bone/60' : 'text-sage')}>
                        {category.projectCount}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sage" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name or location"
                className="field border-forest/15 py-2.5 pl-10 pr-9 text-[13px]"
                aria-label="Search projects"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sage hover:text-forest"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              ) : null}
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between">
            <p className="text-[11px] uppercase tracking-[0.16em] text-sage">
              {loading ? 'Loading…' : `${pagination.total} project${pagination.total === 1 ? '' : 's'}`}
            </p>
            {hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearch('');
                }}
                className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-charcoal/60 hover:text-forest"
              >
                <X size={12} /> Clear filters
              </button>
            ) : null}
          </div>

          {/* Grid */}
          {error ? (
            <ErrorState className="mt-8" message={error} onRetry={loadProjects} />
          ) : loading ? (
            <Loader label="Loading projects" />
          ) : projects.length ? (
            <>
              <div className="mt-8 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                {projects.map((project, index) => (
                  <Reveal key={project._id} delay={Math.min(index, 6) * 0.05}>
                    <ProjectCard project={project} priority={index < 3} />
                  </Reveal>
                ))}
              </div>

              {pagination.pages > 1 ? (
                <div className="mt-16 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1 || loading}
                    className="btn btn-outline btn-sm disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {Array.from({ length: pagination.pages }).map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setPage(index + 1)}
                      className={cn(
                        'flex h-10 w-10 items-center justify-center border text-[12px] transition-colors',
                        page === index + 1
                          ? 'border-forest bg-forest text-bone'
                          : 'border-forest/15 text-charcoal/70 hover:border-forest/40'
                      )}
                      aria-current={page === index + 1 ? 'page' : undefined}
                    >
                      {index + 1}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                    disabled={page === pagination.pages || loading}
                    className="btn btn-outline btn-sm disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              ) : null}
            </>
          ) : (
            <EmptyState
              className="mt-8 border border-forest/10 bg-white/60"
              icon={LayoutGrid}
              title="No projects match those filters"
              description="Try a different category or clear the search to see the full portfolio."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('all');
                    setSearch('');
                  }}
                  className="btn btn-outline btn-sm"
                >
                  Show all projects
                </button>
              }
            />
          )}

          {loading && projects.length ? (
            <div className="mt-6 flex items-center justify-center gap-2 text-[11px] uppercase tracking-label text-sage">
              <Spinner size={14} /> Updating
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
