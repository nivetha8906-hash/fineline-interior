import { useCallback, useEffect, useState } from 'react';
import { MessageSquareQuote, Pencil, Plus, Trash2 } from 'lucide-react';

import AdminPageHeader from './components/AdminPageHeader';
import Modal from './components/Modal';
import ConfirmDialog from './components/ConfirmDialog';
import ImageUploader from './components/ImageUploader';
import { SelectField, TextAreaField, TextField, ToggleField } from './components/FormField';
import TableSkeleton from './components/TableSkeleton';
import { EmptyState, ErrorState, Spinner } from '../components/Feedback';
import StarRating from '../components/StarRating';
import { useToast } from '../context/ToastContext';
import { testimonialsApi } from '../services';
import { formatDate, imageUrl, initials } from '../utils/helpers';

const EMPTY = {
  name: '',
  location: '',
  review: '',
  rating: 5,
  photo: '',
  projectType: '',
  order: 0,
  published: true,
};

export default function AdminTestimonials() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await testimonialsApi.list({ all: true, limit: 100 });
      setItems(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY, order: items.length + 1 });
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      name: item.name || '',
      location: item.location || '',
      review: item.review || '',
      rating: item.rating || 5,
      photo: item.photo || '',
      projectType: item.projectType || '',
      order: item.order || 0,
      published: Boolean(item.published),
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const update = (field) => (event) => {
    const value = event?.target ? event.target.value : event;
    setForm((current) => ({ ...current, [field]: value }));
    setFormErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSave = async () => {
    const next = {};
    if (!form.name.trim()) next.name = 'A customer name is required';
    if (!form.review.trim()) next.review = 'The review text is required';
    else if (form.review.trim().length < 20) next.review = 'Please write at least a sentence';
    setFormErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const payload = { ...form, rating: Number(form.rating), order: Number(form.order) || 0 };
      if (editing) {
        const updated = await testimonialsApi.update(editing._id, payload);
        setItems((current) => current.map((item) => (item._id === editing._id ? updated : item)));
        toast.success('Testimonial updated');
      } else {
        const created = await testimonialsApi.create(payload);
        setItems((current) => [...current, created]);
        toast.success('Testimonial added');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Could not save this testimonial');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await testimonialsApi.remove(toDelete._id);
      setItems((current) => current.filter((item) => item._id !== toDelete._id));
      toast.success('Testimonial deleted');
      setToDelete(null);
    } catch (err) {
      toast.error(err.message || 'Could not delete this testimonial');
      throw err;
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Testimonials"
        description="Client reviews shown on the homepage carousel."
        actions={
          <button type="button" onClick={openCreate} className="btn btn-primary btn-sm">
            <Plus size={14} /> New testimonial
          </button>
        }
      />

      <div className="overflow-hidden border border-forest/10 bg-white">
        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : loading ? (
          <TableSkeleton rows={5} columns={3} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={MessageSquareQuote}
            title="No testimonials yet"
            description="Add reviews from happy clients to build trust with new visitors."
            action={
              <button type="button" onClick={openCreate} className="btn btn-primary btn-sm">
                <Plus size={13} /> Add a testimonial
              </button>
            }
          />
        ) : (
          <ul className="divide-y divide-forest/10">
            {items.map((item) => (
              <li key={item._id} className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-start">
                <div className="flex items-center gap-3 sm:w-52 sm:shrink-0">
                  {item.photo ? (
                    <img
                      src={imageUrl(item.photo)}
                      alt={item.name}
                      className="h-10 w-10 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linen text-[11px] font-medium text-forest">
                      {initials(item.name)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-forest-deep">{item.name}</p>
                    <p className="truncate text-[11px] text-charcoal/50">{item.location || '—'}</p>
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <StarRating value={item.rating} size={12} />
                    <span
                      className={`border px-2 py-0.5 text-[9.5px] uppercase tracking-[0.1em] ${
                        item.published
                          ? 'border-forest/20 text-forest'
                          : 'border-amber-200 bg-amber-50 text-amber-800'
                      }`}
                    >
                      {item.published ? 'Published' : 'Hidden'}
                    </span>
                    <span className="text-[10.5px] text-charcoal/40">
                      Added {formatDate(item.createdAt)}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-charcoal/70">
                    “{item.review}”
                  </p>
                </div>

                <div className="flex items-center gap-1.5 sm:shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="flex h-8 w-8 items-center justify-center border border-forest/15 text-charcoal/60 transition-colors hover:border-forest hover:text-forest"
                    aria-label={`Edit testimonial from ${item.name}`}
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setToDelete(item)}
                    className="flex h-8 w-8 items-center justify-center border border-forest/15 text-charcoal/60 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                    aria-label={`Delete testimonial from ${item.name}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit testimonial' : 'New testimonial'}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-outline btn-sm">
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="btn btn-primary btn-sm disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? <Spinner size={13} /> : null}
              {editing ? 'Save changes' : 'Add testimonial'}
            </button>
          </>
        }
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Customer name"
            name="name"
            required
            value={form.name}
            onChange={update('name')}
            error={formErrors.name}
          />
          <TextField
            label="Location"
            name="location"
            value={form.location}
            onChange={update('location')}
            placeholder="Area, city"
          />
          <TextField
            label="Project type"
            name="projectType"
            value={form.projectType}
            onChange={update('projectType')}
            placeholder="Complete home interiors"
          />
          <SelectField
            label="Rating"
            name="rating"
            value={form.rating}
            onChange={update('rating')}
            options={[5, 4, 3, 2, 1].map((value) => ({
              value,
              label: `${value} star${value > 1 ? 's' : ''}`,
            }))}
          />
          <TextAreaField
            label="Review"
            name="review"
            required
            rows={5}
            value={form.review}
            onChange={update('review')}
            error={formErrors.review}
            className="sm:col-span-2"
          />
          <ImageUploader
            label="Customer photograph (optional)"
            className="sm:col-span-2"
            value={form.photo}
            onChange={update('photo')}
          />
          <TextField
            label="Display order"
            name="order"
            type="number"
            value={form.order}
            onChange={update('order')}
          />
          <ToggleField
            label="Published"
            description="Show this review on the website."
            checked={form.published}
            onChange={(value) => setForm((current) => ({ ...current, published: value }))}
            className="self-end"
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        title="Delete this testimonial?"
        message={`The review from ${toDelete?.name} will be permanently removed.`}
        confirmLabel="Delete testimonial"
      />
    </>
  );
}
