import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';

import AdminPageHeader from './components/AdminPageHeader';
import { TextAreaField, TextField } from './components/FormField';
import { ErrorState, Loader, Spinner } from '../components/Feedback';
import { useToast } from '../context/ToastContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { settingsApi } from '../services';

const FIELDS = [
  { name: 'companyName', label: 'Company name', placeholder: 'FineLine Interior' },
  { name: 'tagline', label: 'Tagline', placeholder: 'Inspired living. Inspired spaces.' },
  { name: 'phone', label: 'Phone (displayed)', placeholder: '+91 8489876311' },
  { name: 'whatsapp', label: 'WhatsApp number', placeholder: '+918489876311', hint: 'Include the country code, digits only is fine.' },
  { name: 'email', label: 'Email address', placeholder: 'finelineinterior8@mail.com', type: 'email' },
  { name: 'address', label: 'Studio address', placeholder: 'Ahmedabad, Gujarat, India' },
];

const SOCIAL_FIELDS = [
  { name: 'instagram', label: 'Instagram URL', placeholder: 'https://instagram.com/…' },
  { name: 'mapsLink', label: 'Google Maps link', placeholder: 'https://maps.app.goo.gl/…' },
  { name: 'facebook', label: 'Facebook URL (optional)' },
  { name: 'pinterest', label: 'Pinterest URL (optional)' },
  { name: 'linkedin', label: 'LinkedIn URL (optional)' },
  { name: 'youtube', label: 'YouTube URL (optional)' },
];

const STAT_FIELDS = [
  { key: 'projectsDelivered', label: 'Projects delivered' },
  { key: 'yearsExperience', label: 'Years of experience' },
  { key: 'happyClients', label: 'Happy clients' },
  { key: 'citiesServed', label: 'Cities served' },
];

export default function AdminSettings() {
  const toast = useToast();
  const { refresh } = useSiteSettings();

  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await settingsApi.get();
      setForm({
        ...data,
        socials: { facebook: '', pinterest: '', linkedin: '', youtube: '', ...data.socials },
        stats: { projectsDelivered: 0, yearsExperience: 0, happyClients: 0, citiesServed: 0, ...data.stats },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const updateNested = (group, field) => (event) =>
    setForm((current) => ({
      ...current,
      [group]: { ...current[group], [field]: event.target.value },
    }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await settingsApi.update({
        companyName: form.companyName,
        tagline: form.tagline,
        phone: form.phone,
        whatsapp: form.whatsapp,
        email: form.email,
        address: form.address,
        workingHours: form.workingHours,
        aboutShort: form.aboutShort,
        instagram: form.instagram,
        mapsLink: form.mapsLink,
        socials: form.socials,
        stats: form.stats,
      });
      await refresh();
      toast.success('Website settings saved');
    } catch (err) {
      toast.error(err.message || 'Could not save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Loading settings" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <>
      <AdminPageHeader
        title="Website settings"
        description="Contact details, links and the statistics shown across the public website."
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="border border-forest/10 bg-white p-5 sm:p-6">
          <h2 className="font-display text-xl text-forest-deep">Business information</h2>
          <p className="mt-1 text-[12px] text-charcoal/55">
            These details appear in the navbar, footer and contact page.
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {FIELDS.map((field) => (
              <TextField
                key={field.name}
                label={field.label}
                name={field.name}
                type={field.type || 'text'}
                value={form[field.name] || ''}
                onChange={update(field.name)}
                placeholder={field.placeholder}
                hint={field.hint}
              />
            ))}
            <TextField
              label="Working hours"
              name="workingHours"
              value={form.workingHours || ''}
              onChange={update('workingHours')}
              placeholder="Mon – Sat · 10:00 AM – 7:00 PM"
            />
            <TextAreaField
              label="Short studio description"
              name="aboutShort"
              rows={4}
              value={form.aboutShort || ''}
              onChange={update('aboutShort')}
              hint="Used in the footer and the homepage introduction."
              className="sm:col-span-2"
            />
          </div>
        </section>

        <section className="border border-forest/10 bg-white p-5 sm:p-6">
          <h2 className="font-display text-xl text-forest-deep">Links & social</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {SOCIAL_FIELDS.map((field) => (
              <TextField
                key={field.name}
                label={field.label}
                name={field.name}
                value={
                  ['instagram', 'mapsLink'].includes(field.name)
                    ? form[field.name] || ''
                    : form.socials[field.name] || ''
                }
                onChange={
                  ['instagram', 'mapsLink'].includes(field.name)
                    ? update(field.name)
                    : updateNested('socials', field.name)
                }
                placeholder={field.placeholder}
              />
            ))}
          </div>
        </section>

        <section className="border border-forest/10 bg-white p-5 sm:p-6">
          <h2 className="font-display text-xl text-forest-deep">Website statistics</h2>
          <p className="mt-1 text-[12px] text-charcoal/55">
            Shown as headline numbers on the homepage and about page.
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-4">
            {STAT_FIELDS.map((field) => (
              <TextField
                key={field.key}
                label={field.label}
                name={`stat-${field.key}`}
                type="number"
                min="0"
                value={form.stats[field.key] ?? 0}
                onChange={updateNested('stats', field.key)}
              />
            ))}
          </div>
        </section>

        <div className="flex items-center justify-end gap-3 border-t border-forest/10 pt-5">
          <button
            type="button"
            onClick={load}
            disabled={saving}
            className="btn btn-outline btn-sm disabled:opacity-60"
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn btn-primary btn-sm disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? <Spinner size={13} /> : <Save size={13} />} Save settings
          </button>
        </div>
      </form>
    </>
  );
}
