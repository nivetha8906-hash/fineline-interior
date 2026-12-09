import { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Inbox,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Trash2,
  X,
} from 'lucide-react';

import AdminPageHeader from './components/AdminPageHeader';
import Modal from './components/Modal';
import ConfirmDialog from './components/ConfirmDialog';
import StatusBadge from './components/StatusBadge';
import TableSkeleton from './components/TableSkeleton';
import { EmptyState, ErrorState, Spinner } from '../components/Feedback';
import { useToast } from '../context/ToastContext';
import { enquiriesApi } from '../services';
import { ENQUIRY_STATUSES } from '../utils/constants';
import { formatDateTime, telLink, whatsappLink } from '../utils/helpers';

export default function AdminEnquiries() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [active, setActive] = useState(null);
  const [notes, setNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [status, debounced]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await enquiriesApi.list({
        status: status !== 'all' ? status : undefined,
        search: debounced || undefined,
        page,
        limit: 15,
      });
      setItems(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, debounced, page]);

  useEffect(() => {
    load();
  }, [load]);

  const openEnquiry = (enquiry) => {
    setActive(enquiry);
    setNotes(enquiry.notes || '');
  };

  const updateStatus = async (nextStatus) => {
    if (!active) return;
    setUpdatingStatus(true);
    try {
      const updated = await enquiriesApi.update(active._id, { status: nextStatus });
      setActive(updated);
      setItems((current) => current.map((item) => (item._id === updated._id ? updated : item)));
      toast.success(`Status set to “${nextStatus}”`);
    } catch (err) {
      toast.error(err.message || 'Could not update the status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const saveNotes = async () => {
    if (!active) return;
    setSavingNotes(true);
    try {
      const updated = await enquiriesApi.update(active._id, { notes });
      setActive(updated);
      setItems((current) => current.map((item) => (item._id === updated._id ? updated : item)));
      toast.success('Notes saved');
    } catch (err) {
      toast.error(err.message || 'Could not save notes');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDelete = async () => {
    try {
      await enquiriesApi.remove(toDelete._id);
      setItems((current) => current.filter((item) => item._id !== toDelete._id));
      if (active?._id === toDelete._id) setActive(null);
      toast.success('Enquiry deleted');
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(err.message || 'Could not delete this enquiry');
      throw err;
    }
  };

  const hasFilters = status !== 'all' || Boolean(debounced);

  return (
    <>
      <AdminPageHeader
        title="Enquiries"
        description="Every message submitted through the website contact form."
      />

      {/* Toolbar */}
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sage" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email, phone…"
            className="field bg-white py-2.5 pl-10 pr-9 text-[13px]"
            aria-label="Search enquiries"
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

        <div className="flex flex-wrap items-center gap-2">
          {['all', ...ENQUIRY_STATUSES].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setStatus(value)}
              className={`border px-3 py-2 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors ${
                status === value
                  ? 'border-forest bg-forest text-bone'
                  : 'border-forest/15 text-charcoal/60 hover:border-forest/40'
              }`}
            >
              {value === 'all' ? 'All' : value}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden border border-forest/10 bg-white">
        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : loading ? (
          <TableSkeleton rows={6} columns={4} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={hasFilters ? 'No enquiries match those filters' : 'No enquiries yet'}
            description={
              hasFilters
                ? 'Try a different status or clear the search.'
                : 'When someone submits the contact form, their message will appear here.'
            }
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    setStatus('all');
                    setSearch('');
                  }}
                  className="btn btn-outline btn-sm"
                >
                  Clear filters
                </button>
              ) : null
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left">
                <thead>
                  <tr className="border-b border-forest/10 bg-bone/60 text-[9.5px] uppercase tracking-[0.14em] text-sage">
                    <th className="px-5 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Contact</th>
                    <th className="px-4 py-3 font-medium">Service / location</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Received</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest/10">
                  {items.map((enquiry) => (
                    <tr
                      key={enquiry._id}
                      onClick={() => openEnquiry(enquiry)}
                      className="cursor-pointer transition-colors hover:bg-bone/60"
                    >
                      <td className="px-5 py-3.5">
                        <p className="text-[13px] font-medium text-forest-deep">{enquiry.name}</p>
                        <p className="mt-0.5 line-clamp-1 max-w-xs text-[11.5px] text-charcoal/50">
                          {enquiry.message}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-[12px] text-charcoal/70">{enquiry.phone}</p>
                        <p className="mt-0.5 truncate text-[11px] text-charcoal/45">{enquiry.email}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-[12px] text-charcoal/70">{enquiry.service}</p>
                        <p className="mt-0.5 text-[11px] text-charcoal/45">
                          {enquiry.projectLocation || '—'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={enquiry.status} />
                      </td>
                      <td className="px-4 py-3.5 text-[11px] text-charcoal/50">
                        {formatDateTime(enquiry.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div
                          className="flex items-center justify-end gap-1.5"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => openEnquiry(enquiry)}
                            className="border border-forest/15 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] text-charcoal/65 transition-colors hover:border-forest hover:text-forest"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => setToDelete(enquiry)}
                            className="flex h-7 w-7 items-center justify-center border border-forest/15 text-charcoal/50 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                            aria-label="Delete enquiry"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination.pages > 1 ? (
              <div className="flex items-center justify-between border-t border-forest/10 px-5 py-3.5">
                <p className="text-[11px] text-charcoal/50">
                  Page {pagination.page} of {pagination.pages} · {pagination.total} total
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={pagination.page <= 1}
                    className="flex h-8 w-8 items-center justify-center border border-forest/15 text-charcoal/60 transition-colors hover:border-forest disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                    disabled={pagination.page >= pagination.pages}
                    className="flex h-8 w-8 items-center justify-center border border-forest/15 text-charcoal/60 transition-colors hover:border-forest disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Next page"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </div>

      {/* Detail drawer */}
      <Modal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active ? active.name : 'Enquiry'}
        description={active ? formatDateTime(active.createdAt) : ''}
        size="lg"
        footer={
          active ? (
            <>
              <button
                type="button"
                onClick={() => setToDelete(active)}
                className="btn btn-outline btn-sm mr-auto text-red-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 size={13} /> Delete
              </button>
              <button type="button" onClick={() => setActive(null)} className="btn btn-outline btn-sm">
                Close
              </button>
            </>
          ) : null
        }
      >
        {active ? (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {ENQUIRY_STATUSES.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => updateStatus(value)}
                  disabled={updatingStatus}
                  className={`border px-3 py-2 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors disabled:opacity-60 ${
                    active.status === value
                      ? 'border-forest bg-forest text-bone'
                      : 'border-forest/15 text-charcoal/60 hover:border-forest/40'
                  }`}
                >
                  {value}
                </button>
              ))}
              {updatingStatus ? <Spinner size={14} className="self-center text-olive" /> : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <a
                href={telLink(active.phone)}
                className="flex items-start gap-3 border border-forest/10 bg-white p-3.5 transition-colors hover:border-sage"
              >
                <Phone size={15} className="mt-0.5 text-sage" />
                <span>
                  <span className="block text-[10px] uppercase tracking-[0.12em] text-sage">Phone</span>
                  <span className="text-[13px] text-forest-deep">{active.phone}</span>
                </span>
              </a>
              <a
                href={`mailto:${active.email}`}
                className="flex items-start gap-3 border border-forest/10 bg-white p-3.5 transition-colors hover:border-sage"
              >
                <Mail size={15} className="mt-0.5 text-sage" />
                <span className="min-w-0">
                  <span className="block text-[10px] uppercase tracking-[0.12em] text-sage">Email</span>
                  <span className="block truncate text-[13px] text-forest-deep">{active.email}</span>
                </span>
              </a>
              <div className="flex items-start gap-3 border border-forest/10 bg-white p-3.5">
                <MapPin size={15} className="mt-0.5 text-sage" />
                <span>
                  <span className="block text-[10px] uppercase tracking-[0.12em] text-sage">Location</span>
                  <span className="text-[13px] text-forest-deep">
                    {active.projectLocation || 'Not given'}
                  </span>
                </span>
              </div>
              <div className="flex items-start gap-3 border border-forest/10 bg-white p-3.5">
                <Inbox size={15} className="mt-0.5 text-sage" />
                <span>
                  <span className="block text-[10px] uppercase tracking-[0.12em] text-sage">Service</span>
                  <span className="text-[13px] text-forest-deep">{active.service}</span>
                </span>
              </div>
            </div>

            <div className="border border-forest/10 bg-white p-4">
              <p className="text-[10px] font-medium uppercase tracking-label text-sage">Message</p>
              <p className="mt-2 whitespace-pre-line text-[13.5px] leading-relaxed text-charcoal/80">
                {active.message}
              </p>
            </div>

            <div>
              <label htmlFor="notes" className="field-label">
                Internal notes
              </label>
              <textarea
                id="notes"
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Site visit scheduled for Tuesday, budget discussed…"
                className="field bg-white text-[13px]"
              />
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={saveNotes}
                  disabled={savingNotes}
                  className="btn btn-primary btn-sm disabled:opacity-60"
                >
                  {savingNotes ? <Spinner size={12} /> : null} Save notes
                </button>
                <a
                  href={whatsappLink(
                    active.phone,
                    `Hello ${active.name}, thank you for your enquiry with FineLine Interior.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  <MessageCircle size={12} /> WhatsApp customer
                </a>
              </div>
              <p className="mt-2 text-[10.5px] text-charcoal/40">
                Notes are internal and never shown on the website.
              </p>
            </div>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        title="Delete this enquiry?"
        message={`The enquiry from ${toDelete?.name} will be permanently removed, including notes.`}
        confirmLabel="Delete enquiry"
      />
    </>
  );
}
