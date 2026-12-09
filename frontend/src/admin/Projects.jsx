import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, FolderKanban, Pencil, Plus, Search, Star, Trash2, X } from 'lucide-react';

import AdminPageHeader from './components/AdminPageHeader';
import ConfirmDialog from './components/ConfirmDialog';
import TableSkeleton from './components/TableSkeleton';
import { EmptyState, ErrorState } from '../components/Feedback';
import { useToast } from '../context/ToastContext';
import { categoriesApi, projectsApi } from '../services';
import { formatDate, imageUrl } from '../utils/helpers';

export default function AdminProjects() {
  const toast = useToast();
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    categoriesApi
      .list()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await projectsApi.adminList({
        search: debounced || undefined,
        category: category !== 'all' ? category : undefined,
        limit: 60,
      });
      setProjects(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debounced, category]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    try {
      await projectsApi.remove(toDelete._id);
      setProjects((current) => current.filter((project) => project._id !== toDelete._id));
      toast.success(`“${toDelete.title}” was deleted`);
      setToDelete(null);
    } catch (err) {
      toast.error(err.message || 'Could not delete this project');
      throw err;
    }
  };

  const toggleFeatured = async (project) => {
    try {
      const updated = await projectsApi.toggleFeatured(project._id, !project.featured);
      setProjects((current) =>
        current.map((item) => (item._id === project._id ? { ...item, featured: updated.featured } : item))
      );
      toast.success(updated.featured ? 'Added to featured projects' : 'Removed from featured projects');
    } catch (err) {
      toast.error(err.message || 'Could not update this project');
    }
  };

  const togglePublished = async (project) => {
    try {
      const updated = await projectsApi.update(project._id, { published: !project.published });
      setProjects((current) =>
        current.map((item) => (item._id === project._id ? { ...item, published: updated.published } : item))
      );
      toast.success(updated.published ? 'Project is now live' : 'Project hidden from the website');
    } catch (err) {
      toast.error(err.message || 'Could not update this project');
    }
  };

  const hasFilters = Boolean(debounced) || category !== 'all';

  return (
    <>
      <AdminPageHeader
        title="Projects"
        description="Create, edit and publish portfolio projects. Featured projects appear on the homepage."
        actions={
          <Link to="/admin/projects/new" className="btn btn-primary btn-sm">
            <Plus size={14} /> New project
          </Link>
        }
      />

      {/* Toolbar */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sage" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search projects…"
            className="field bg-white py-2.5 pl-10 pr-9 text-[13px]"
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

        <div className="flex items-center gap-3">
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="field w-full bg-white py-2.5 text-[12.5px] sm:w-48"
            aria-label="Filter by category"
          >
            <option value="all">All categories</option>
            {categories.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('all');
              }}
              className="whitespace-nowrap text-[10px] uppercase tracking-[0.14em] text-charcoal/55 hover:text-forest"
            >
              Clear
            </button>
          ) : null}
        </div>
      </div>

      <div className="overflow-hidden border border-forest/10 bg-white">
        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : loading ? (
          <TableSkeleton rows={6} columns={4} />
        ) : projects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title={hasFilters ? 'No projects match those filters' : 'No projects yet'}
            description={
              hasFilters
                ? 'Try a different search term or category.'
                : 'Add your first project to start building the portfolio.'
            }
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategory('all');
                  }}
                  className="btn btn-outline btn-sm"
                >
                  Clear filters
                </button>
              ) : (
                <Link to="/admin/projects/new" className="btn btn-primary btn-sm">
                  <Plus size={13} /> Add a project
                </Link>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead>
                <tr className="border-b border-forest/10 bg-bone/60 text-[9.5px] uppercase tracking-[0.14em] text-sage">
                  <th className="px-5 py-3 font-medium">Project</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Location</th>
                  <th className="px-4 py-3 font-medium">Featured</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Updated</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10">
                {projects.map((project) => (
                  <tr key={project._id} className="group transition-colors hover:bg-bone/50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={imageUrl(project.coverImage)}
                          alt={project.title}
                          className="h-12 w-16 shrink-0 object-cover"
                          loading="lazy"
                        />
                        <div className="min-w-0">
                          <Link
                            to={`/admin/projects/${project._id}/edit`}
                            className="block truncate text-[13px] font-medium text-forest-deep hover:text-olive"
                          >
                            {project.title}
                          </Link>
                          <p className="mt-0.5 truncate text-[11px] text-charcoal/45">
                            {project.images?.length || 0} gallery image
                            {project.images?.length === 1 ? '' : 's'}
                            {project.year ? ` · ${project.year}` : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[12.5px] text-charcoal/70">
                      {project.category?.name || '—'}
                    </td>
                    <td className="px-4 py-3 text-[12.5px] text-charcoal/70">{project.location}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleFeatured(project)}
                        className={`flex h-7 w-7 items-center justify-center border transition-colors ${
                          project.featured
                            ? 'border-olive/30 bg-olive/10 text-olive'
                            : 'border-forest/15 text-sage hover:border-sage'
                        }`}
                        aria-label={project.featured ? 'Remove from featured' : 'Mark as featured'}
                        title={project.featured ? 'Featured on homepage' : 'Not featured'}
                      >
                        <Star size={13} className={project.featured ? 'fill-olive' : ''} />
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => togglePublished(project)}
                        className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] transition-colors ${
                          project.published
                            ? 'border-forest/20 text-forest hover:bg-forest/5'
                            : 'border-amber-200 bg-amber-50 text-amber-800'
                        }`}
                        title="Toggle visibility on the website"
                      >
                        {project.published ? <Eye size={11} /> : <EyeOff size={11} />}
                        {project.published ? 'Live' : 'Hidden'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-[11.5px] text-charcoal/50">
                      {formatDate(project.updatedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/admin/projects/${project._id}/edit`}
                          className="flex h-8 w-8 items-center justify-center border border-forest/15 text-charcoal/60 transition-colors hover:border-forest hover:text-forest"
                          aria-label={`Edit ${project.title}`}
                        >
                          <Pencil size={13} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setToDelete(project)}
                          className="flex h-8 w-8 items-center justify-center border border-forest/15 text-charcoal/60 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                          aria-label={`Delete ${project.title}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {!loading && !error && projects.length ? (
        <p className="mt-3 text-[11px] text-charcoal/45">
          Showing {projects.length} project{projects.length === 1 ? '' : 's'}
        </p>
      ) : null}

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        title="Delete this project?"
        message={`“${toDelete?.title}” and its images will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete project"
      />
    </>
  );
}
