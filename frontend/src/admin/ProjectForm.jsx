import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, ExternalLink } from 'lucide-react';

import AdminPageHeader from './components/AdminPageHeader';
import ImageUploader from './components/ImageUploader';
import { SelectField, TextAreaField, TextField, ToggleField } from './components/FormField';
import { ErrorState, Loader, Spinner } from '../components/Feedback';
import { useToast } from '../context/ToastContext';
import { categoriesApi, projectsApi } from '../services';

const EMPTY = {
  title: '',
  slug: '',
  category: '',
  location: '',
  year: new Date().getFullYear(),
  area: '',
  style: '',
  duration: '',
  client: '',
  shortDescription: '',
  description: '',
  coverImage: '',
  images: [],
  beforeImage: '',
  afterImage: '',
  highlights: '',
  featured: false,
  published: true,
  order: 0,
};

export default function ProjectForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState(EMPTY);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const categoryList = await categoriesApi.list();
        if (!active) return;
        setCategories(categoryList);

        if (isEdit) {
          const project = await projectsApi.adminGet(id);
          if (!active) return;
          setForm({
            title: project.title || '',
            slug: project.slug || '',
            category: project.category?._id || project.category || '',
            location: project.location || '',
            year: project.year || '',
            area: project.area || '',
            style: project.style || '',
            duration: project.duration || '',
            client: project.client || '',
            shortDescription: project.shortDescription || '',
            description: project.description || '',
            coverImage: project.coverImage || '',
            images: (project.images || []).map((image) => image.url),
            beforeImage: project.beforeImage || '',
            afterImage: project.afterImage || '',
            highlights: (project.highlights || []).join('\n'),
            featured: Boolean(project.featured),
            published: Boolean(project.published),
            order: project.order || 0,
          });
        } else if (categoryList.length) {
          setForm((current) => ({ ...current, category: categoryList[0]._id }));
        }
      } catch (err) {
        if (!active) return;
        // Public endpoint returns 404 for hidden projects; the admin endpoint
        // shows the record to its editors (so a draft can be edited and the
        // preview URL only works once it is published).
        const fallback = isEdit
          ? await projectsApi.adminGet(id).catch(() => null)
          : null;
        if (fallback) {
          setForm({
            title: fallback.title || '',
            slug: fallback.slug || '',
            category: fallback.category?._id || fallback.category || '',
            location: fallback.location || '',
            year: fallback.year || '',
            area: fallback.area || '',
            style: fallback.style || '',
            duration: fallback.duration || '',
            client: fallback.client || '',
            shortDescription: fallback.shortDescription || '',
            description: fallback.description || '',
            coverImage: fallback.coverImage || '',
            images: (fallback.images || []).map((image) => image.url),
            beforeImage: fallback.beforeImage || '',
            afterImage: fallback.afterImage || '',
            highlights: (fallback.highlights || []).join('\n'),
            featured: Boolean(fallback.featured),
            published: Boolean(fallback.published),
            order: fallback.order || 0,
          });
        } else {
          setLoadError(err.message);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const update = (field) => (event) => {
    const value = event?.target ? event.target.value : event;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'A project title is required';
    if (!form.category) next.category = 'Choose a category';
    if (!form.location.trim()) next.location = 'A location is required';
    if (!form.shortDescription.trim()) next.shortDescription = 'Add a short summary';
    else if (form.shortDescription.length > 320) next.shortDescription = 'Keep this under 320 characters';
    if (!form.description.trim()) next.description = 'Add the full project description';
    if (!form.coverImage) next.coverImage = 'A cover image is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) {
      toast.error('Please complete the required fields');
      const firstError = document.querySelector('.field-error');
      firstError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        year: form.year ? Number(form.year) : '',
        order: Number(form.order) || 0,
        highlights: form.highlights
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        images: form.images,
      };

      if (isEdit) {
        await projectsApi.update(id, payload);
        toast.success('Project updated');
      } else {
        await projectsApi.create(payload);
        toast.success('Project created');
      }
      navigate('/admin/projects');
    } catch (error) {
      toast.error(error.message || 'Could not save this project');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Loading project" />;
  if (loadError) {
    return (
      <ErrorState
        message={loadError}
        onRetry={() => window.location.reload()}
        className="mt-6"
      />
    );
  }

  return (
    <>
      <AdminPageHeader
        breadcrumb="Projects"
        title={isEdit ? 'Edit project' : 'New project'}
        description="Projects appear in the portfolio and can be featured on the homepage."
        actions={
          <>
            <Link to="/admin/projects" className="btn btn-outline btn-sm">
              <ArrowLeft size={13} /> Cancel
            </Link>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving}
              className="btn btn-primary btn-sm disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? <Spinner size={13} /> : <Save size={13} />}
              {isEdit ? 'Save changes' : 'Create project'}
            </button>
          </>
        }
      />

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-8">
          <section className="border border-forest/10 bg-white p-5 sm:p-6">
            <h2 className="font-display text-xl text-forest-deep">Project details</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <TextField
                label="Project title"
                name="title"
                required
                value={form.title}
                onChange={update('title')}
                error={errors.title}
                placeholder="e.g. The Amraavati Residence"
                className="sm:col-span-2"
              />

              <SelectField
                label="Category"
                name="category"
                required
                value={form.category}
                onChange={update('category')}
                error={errors.category}
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </SelectField>

              <TextField
                label="Location"
                name="location"
                required
                value={form.location}
                onChange={update('location')}
                error={errors.location}
                placeholder="Area, city"
              />

              <TextField
                label="Year"
                name="year"
                type="number"
                value={form.year}
                onChange={update('year')}
                placeholder="2024"
              />

              <TextField
                label="Area"
                name="area"
                value={form.area}
                onChange={update('area')}
                placeholder="2,850 sq ft"
              />

              <TextField
                label="Style"
                name="style"
                value={form.style}
                onChange={update('style')}
                placeholder="Contemporary Indian"
              />

              <TextField
                label="Duration"
                name="duration"
                value={form.duration}
                onChange={update('duration')}
                placeholder="5 months"
              />

              <TextField
                label="Client (optional, not shown publicly)"
                name="client"
                value={form.client}
                onChange={update('client')}
                placeholder="Private residence"
                className="sm:col-span-2"
              />
            </div>
          </section>

          <section className="border border-forest/10 bg-white p-5 sm:p-6">
            <h2 className="font-display text-xl text-forest-deep">Copy</h2>
            <div className="mt-5 space-y-5">
              <TextAreaField
                label="Short description"
                name="shortDescription"
                required
                rows={3}
                value={form.shortDescription}
                onChange={update('shortDescription')}
                error={errors.shortDescription}
                hint={`${form.shortDescription.length}/320 characters — used on cards and previews.`}
                placeholder="A one or two sentence summary of the project."
              />

              <TextAreaField
                label="Full description"
                name="description"
                required
                rows={9}
                value={form.description}
                onChange={update('description')}
                error={errors.description}
                hint="Shown on the project page. Line breaks are preserved."
                placeholder="Tell the story of the project — the brief, the approach and the outcome."
              />

              <TextAreaField
                label="Highlights"
                name="highlights"
                rows={5}
                value={form.highlights}
                onChange={update('highlights')}
                hint="One highlight per line. These appear as tags on the project page."
                placeholder={'Full home turnkey\nCustom teak joinery'}
              />
            </div>
          </section>

          <section className="border border-forest/10 bg-white p-5 sm:p-6">
            <h2 className="font-display text-xl text-forest-deep">Images</h2>
            <div className="mt-5 space-y-7">
              <ImageUploader
                label="Cover image (required)"
                hint="Used on project cards and as the project hero image."
                value={form.coverImage}
                onChange={update('coverImage')}
              />

              {errors.coverImage ? (
                <p className="-mt-5 text-[11.5px] text-red-600">{errors.coverImage}</p>
              ) : null}

              <ImageUploader
                label="Gallery images"
                hint="Up to 12 images. The first image is displayed largest."
                multiple
                value={form.images}
                onChange={update('images')}
              />

              <div className="grid gap-6 sm:grid-cols-2">
                <ImageUploader
                  label="Before image (optional)"
                  hint="Add both before and after to show the comparison slider."
                  value={form.beforeImage}
                  onChange={update('beforeImage')}
                />
                <ImageUploader
                  label="After image (optional)"
                  value={form.afterImage}
                  onChange={update('afterImage')}
                />
              </div>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          <section className="border border-forest/10 bg-white p-5">
            <h2 className="font-display text-xl text-forest-deep">Publishing</h2>
            <div className="mt-4 space-y-3">
              <ToggleField
                label="Publish to website"
                description="Hidden projects are only visible in this dashboard."
                checked={form.published}
                onChange={(value) => setForm((current) => ({ ...current, published: value }))}
              />
              <ToggleField
                label="Feature on homepage"
                description="Featured projects appear in the homepage selection."
                checked={form.featured}
                onChange={(value) => setForm((current) => ({ ...current, featured: value }))}
              />
              <TextField
                label="Display order"
                name="order"
                type="number"
                value={form.order}
                onChange={update('order')}
                hint="Lower numbers appear first."
              />
            </div>

            {isEdit ? (
              <a
                href={`/portfolio/${form.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-forest hover:text-olive"
              >
                <ExternalLink size={12} /> Preview on website
              </a>
            ) : null}
          </section>

          <section className="border border-forest/10 bg-linen p-5">
            <h3 className="font-display text-lg text-forest-deep">Checklist</h3>
            <ul className="mt-3 space-y-2 text-[12px] text-charcoal/65">
              {[
                { label: 'Title and category', done: Boolean(form.title && form.category) },
                { label: 'Location and summary', done: Boolean(form.location && form.shortDescription) },
                { label: 'Full description', done: Boolean(form.description) },
                { label: 'Cover image', done: Boolean(form.coverImage) },
                { label: 'Gallery images', done: form.images.length > 0 },
              ].map((item) => (
                <li key={item.label} className="flex items-center gap-2">
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full border text-[9px] ${
                      item.done
                        ? 'border-olive bg-olive text-bone'
                        : 'border-forest/25 text-transparent'
                    }`}
                  >
                    ✓
                  </span>
                  {item.label}
                </li>
              ))}
            </ul>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary btn-sm mt-5 w-full disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? <Spinner size={13} /> : <Save size={13} />}
              {isEdit ? 'Save changes' : 'Create project'}
            </button>
          </section>
        </aside>
      </form>
    </>
  );
}
