import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Shapes, Trash2 } from 'lucide-react';

import AdminPageHeader from './components/AdminPageHeader';
import ConfirmDialog from './components/ConfirmDialog';
import { EmptyState, ErrorState } from '../components/Feedback';
import { useToast } from '../context/ToastContext';
import { categoriesApi } from '../services';

export default function AdminCategories() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCategories(await categoriesApi.list());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!newName.trim()) {
      toast.error('Enter a category name');
      return;
    }
    setCreating(true);
    try {
      const created = await categoriesApi.create({ name: newName.trim() });
      setCategories((current) => [...current, created]);
      setNewName('');
      toast.success('Category created');
    } catch (err) {
      toast.error(err.message || 'Could not create this category');
    } finally {
      setCreating(false);
    }
  };

  const handleRename = async () => {
    if (!editingName.trim()) return;
    try {
      const updated = await categoriesApi.update(editing._id, { name: editingName.trim() });
      setCategories((current) => current.map((item) => (item._id === updated._id ? { ...item, ...updated } : item)));
      setEditing(null);
      toast.success('Category renamed');
    } catch (err) {
      toast.error(err.message || 'Could not rename this category');
    }
  };

  const handleDelete = async () => {
    try {
      await categoriesApi.remove(toDelete._id);
      setCategories((current) => current.filter((item) => item._id !== toDelete._id));
      toast.success('Category deleted');
      setToDelete(null);
    } catch (err) {
      toast.error(err.message || 'Could not delete this category');
      throw err;
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Project categories"
        description="Categories power the portfolio filters and the category field on every project."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="overflow-hidden border border-forest/10 bg-white">
            {error ? (
              <ErrorState message={error} onRetry={load} />
            ) : loading ? (
              <div className="divide-y divide-forest/10">
                {[0, 1, 2].map((index) => (
                  <div key={index} className="flex items-center gap-4 px-5 py-4">
                    <div className="h-3 w-32 animate-pulse bg-forest/5" />
                  </div>
                ))}
              </div>
            ) : categories.length === 0 ? (
              <EmptyState
                icon={Shapes}
                title="No categories yet"
                description="Add a category such as Residential or Commercial to start filing projects."
              />
            ) : (
              <ul className="divide-y divide-forest/10">
                {categories.map((category) => (
                  <li key={category._id} className="flex items-center gap-4 px-5 py-4">
                    <div className="min-w-0 flex-1">
                      {editing?._id === category._id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={editingName}
                            onChange={(event) => setEditingName(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter') handleRename();
                              if (event.key === 'Escape') setEditing(null);
                            }}
                            className="field bg-white py-1.5 text-[13px]"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={handleRename}
                            className="btn btn-primary btn-sm shrink-0"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditing(null)}
                            className="shrink-0 text-[10px] uppercase tracking-[0.12em] text-charcoal/50 hover:text-forest"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <p className="text-[13.5px] font-medium text-forest-deep">{category.name}</p>
                          <p className="mt-0.5 text-[11px] text-charcoal/45">
                            /{category.slug} · {category.projectCount} project
                            {category.projectCount === 1 ? '' : 's'}
                          </p>
                        </>
                      )}
                    </div>

                    {editing?._id !== category._id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(category);
                            setEditingName(category.name);
                          }}
                          className="flex h-8 w-8 items-center justify-center border border-forest/15 text-charcoal/60 transition-colors hover:border-forest hover:text-forest"
                          aria-label={`Rename ${category.name}`}
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setToDelete(category)}
                          className="flex h-8 w-8 items-center justify-center border border-forest/15 text-charcoal/60 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                          aria-label={`Delete ${category.name}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <form onSubmit={handleCreate} className="border border-forest/10 bg-white p-5">
            <h2 className="font-display text-xl text-forest-deep">Add a category</h2>
            <p className="mt-1 text-[12px] leading-relaxed text-charcoal/55">
              Categories appear as filters on the portfolio page.
            </p>
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                placeholder="e.g. Hospitality"
                className="field bg-white py-2.5 text-[13px]"
                aria-label="New category name"
              />
              <button
                type="submit"
                disabled={creating}
                className="btn btn-primary btn-sm shrink-0 disabled:opacity-60"
              >
                <Plus size={13} /> Add
              </button>
            </div>
          </form>

          <div className="mt-6 border border-forest/10 bg-linen p-5">
            <h3 className="font-display text-lg text-forest-deep">A note on deleting</h3>
            <p className="mt-2 text-[12px] leading-relaxed text-charcoal/65">
              A category that still has projects attached cannot be deleted. Move those
              projects to another category first.
            </p>
            <Link
              to="/admin/projects"
              className="mt-4 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-forest hover:text-olive"
            >
              Manage projects →
            </Link>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        title="Delete this category?"
        message={`“${toDelete?.name}” will be removed. Categories with projects attached cannot be deleted.`}
        confirmLabel="Delete category"
      />
    </>
  );
}
