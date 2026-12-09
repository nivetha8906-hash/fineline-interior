import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, Wrench } from 'lucide-react';

import AdminPageHeader from './components/AdminPageHeader';
import Modal from './components/Modal';
import ConfirmDialog from './components/ConfirmDialog';
import ImageUploader from './components/ImageUploader';
import { SelectField, TextAreaField, TextField, ToggleField } from './components/FormField';
import { EmptyState, ErrorState, Spinner } from '../components/Feedback';
import TableSkeleton from './components/TableSkeleton';
import { useToast } from '../context/ToastContext';
import { servicesApi } from '../services';
import { imageUrl } from '../utils/helpers';

const ICON_OPTIONS = [
  { value: 'Home', label: 'Home' },
  { value: 'Building2', label: 'Building' },
  { value: 'Sofa', label: 'Sofa' },
  { value: 'BedDouble', label: 'Bedroom' },
  { value: 'CookingPot', label: 'Kitchen' },
  { value: 'DoorOpen', label: 'Wardrobe' },
  { value: 'LayoutGrid', label: 'Grid' },
  { value: 'Sparkles', label: 'Sparkles' },
];

const EMPTY = {
  title: '',
  shortDescription: '',
  description: '',
  image: '',
  icon: 'Home',
  features: '',
  startingPrice: '',
  order: 0,
  published: true,
};

export default function AdminServices() {
  const toast = useToast();
  const [services, setServices] = useState([]);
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
      setServices(await servicesApi.list({ all: true }));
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
    setForm({ ...EMPTY, order: services.length + 1 });
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (service) => {
    setEditing(service);
    setForm({
      title: service.title || '',
      shortDescription: service.shortDescription || '',
      description: service.description || '',
      image: service.image || '',
      icon: service.icon || 'Home',
      features: (service.features || []).join('\n'),
      startingPrice: service.startingPrice || '',
      order: service.order || 0,
      published: Boolean(service.published),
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
    if (!form.title.trim()) next.title = 'A service title is required';
    if (!form.shortDescription.trim()) next.shortDescription = 'Add a short description';
    if (!form.description.trim()) next.description = 'Add the full description';
    if (!form.image) next.image = 'An image is required';
    setFormErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    try {
      const payload = {
        ...form,
        order: Number(form.order) || 0,
        features: form.features
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      };

      if (editing) {
        const updated = await servicesApi.update(editing._id, payload);
        setServices((current) =>
          current.map((item) => (item._id === editing._id ? updated : item))
        );
        toast.success('Service updated');
      } else {
        const created = await servicesApi.create(payload);
        setServices((current) => [...current, created]);
        toast.success('Service created');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Could not save this service');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await servicesApi.remove(toDelete._id);
      setServices((current) => current.filter((item) => item._id !== toDelete._id));
      toast.success(`“${toDelete.title}” was deleted`);
      setToDelete(null);
    } catch (err) {
      toast.error(err.message || 'Could not delete this service');
      throw err;
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Services"
        description="The services shown on the website. Each one links to the enquiry form."
        actions={
          <button type="button" onClick={openCreate} className="btn btn-primary btn-sm">
            <Plus size={14} /> New service
          </button>
        }
      />

      <div className="overflow-hidden border border-forest/10 bg-white">
        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : loading ? (
          <TableSkeleton rows={5} columns={4} />
        ) : services.length === 0 ? (
          <EmptyState
            icon={Wrench}
            title="No services yet"
            description="Add the services your studio offers so visitors know what you do."
            action={
              <button type="button" onClick={openCreate} className="btn btn-primary btn-sm">
                <Plus size={13} /> Add a service
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-forest/10 bg-bone/60 text-[9.5px] uppercase tracking-[0.14em] text-sage">
                  <th className="px-5 py-3 font-medium">Service</th>
                  <th className="px-4 py-3 font-medium">Starting price</th>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10">
                {services.map((service) => (
                  <tr key={service._id} className="transition-colors hover:bg-bone/50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3.5">
                        <img
                          src={imageUrl(service.image)}
                          alt={service.title}
                          className="h-12 w-16 shrink-0 object-cover"
                          loading="lazy"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-forest-deep">
                            {service.title}
                          </p>
                          <p className="mt-0.5 line-clamp-1 max-w-md text-[11.5px] text-charcoal/50">
                            {service.shortDescription}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[12.5px] text-charcoal/70">
                      {service.startingPrice || '—'}
                    </td>
                    <td className="px-4 py-3 text-[12.5px] text-charcoal/70">{service.order}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex border px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] ${
                          service.published
                            ? 'border-forest/20 text-forest'
                            : 'border-amber-200 bg-amber-50 text-amber-800'
                        }`}
                      >
                        {service.published ? 'Published' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(service)}
                          className="flex h-8 w-8 items-center justify-center border border-forest/15 text-charcoal/60 transition-colors hover:border-forest hover:text-forest"
                          aria-label={`Edit ${service.title}`}
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setToDelete(service)}
                          className="flex h-8 w-8 items-center justify-center border border-forest/15 text-charcoal/60 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                          aria-label={`Delete ${service.title}`}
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit service' : 'New service'}
        description="These details appear on the services page and homepage."
        size="lg"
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
              {editing ? 'Save changes' : 'Create service'}
            </button>
          </>
        }
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Title"
            name="title"
            required
            value={form.title}
            onChange={update('title')}
            error={formErrors.title}
            className="sm:col-span-2"
            placeholder="e.g. Modular Kitchen Design"
          />
          <TextField
            label="Starting price"
            name="startingPrice"
            value={form.startingPrice}
            onChange={update('startingPrice')}
            placeholder="From ₹1,80,000"
          />
          <SelectField
            label="Icon"
            name="icon"
            value={form.icon}
            onChange={update('icon')}
            options={ICON_OPTIONS}
          />
          <TextAreaField
            label="Short description"
            name="shortDescription"
            required
            rows={2}
            value={form.shortDescription}
            onChange={update('shortDescription')}
            error={formErrors.shortDescription}
            className="sm:col-span-2"
            hint="Used on service cards — one or two sentences."
          />
          <TextAreaField
            label="Full description"
            name="description"
            required
            rows={5}
            value={form.description}
            onChange={update('description')}
            error={formErrors.description}
            className="sm:col-span-2"
          />
          <TextAreaField
            label="Features"
            name="features"
            rows={5}
            value={form.features}
            onChange={update('features')}
            className="sm:col-span-2"
            hint="One feature per line."
          />
          <ImageUploader
            label="Service image"
            className="sm:col-span-2"
            value={form.image}
            onChange={update('image')}
          />
          {formErrors.image ? (
            <p className="-mt-3 text-[11.5px] text-red-600 sm:col-span-2">{formErrors.image}</p>
          ) : null}
          <TextField
            label="Display order"
            name="order"
            type="number"
            value={form.order}
            onChange={update('order')}
            hint="Lower numbers appear first."
          />
          <ToggleField
            label="Published"
            description="Show this service on the website."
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
        title="Delete this service?"
        message={`“${toDelete?.title}” will be removed from the website. This cannot be undone.`}
        confirmLabel="Delete service"
      />
    </>
  );
}
