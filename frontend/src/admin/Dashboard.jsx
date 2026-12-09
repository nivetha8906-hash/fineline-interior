import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  FolderKanban,
  Mail,
  MessageSquareQuote,
  Plus,
  RefreshCw,
  Shapes,
  Star,
  Wrench,
} from 'lucide-react';

import AdminPageHeader from './components/AdminPageHeader';
import StatusBadge from './components/StatusBadge';
import TableSkeleton from './components/TableSkeleton';
import { ErrorState } from '../components/Feedback';
import { dashboardApi } from '../services';
import { formatDateTime, imageUrl } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';

const STAT_CARDS = [
  { key: 'projects', label: 'Projects', icon: FolderKanban, to: '/admin/projects' },
  { key: 'services', label: 'Services', icon: Wrench, to: '/admin/services' },
  { key: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote, to: '/admin/testimonials' },
  { key: 'enquiries', label: 'Enquiries', icon: Mail, to: '/admin/enquiries' },
];

const STATUS_ORDER = ['New', 'Contacted', 'In Progress', 'Completed'];

export default function Dashboard() {
  const { admin } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await dashboardApi.stats());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const totals = data?.totals || {};
  const byStatus = data?.enquiriesByStatus || {};
  const maxStatus = Math.max(1, ...STATUS_ORDER.map((status) => byStatus[status] || 0));

  return (
    <>
      <AdminPageHeader
        title={`Welcome back, ${admin?.name?.split(' ')[0] || 'Admin'}`}
        description="A snapshot of the studio’s content and incoming enquiries."
        actions={
          <>
            <button type="button" onClick={load} className="btn btn-outline btn-sm">
              <RefreshCw size={13} /> Refresh
            </button>
            <Link to="/admin/projects/new" className="btn btn-primary btn-sm">
              <Plus size={14} /> New project
            </Link>
          </>
        }
      />

      {error ? <ErrorState message={error} onRetry={load} /> : null}

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STAT_CARDS.map((card) => (
          <Link
            key={card.key}
            to={card.to}
            className="group border border-forest/10 bg-white p-5 transition-colors hover:border-sage/60"
          >
            <div className="flex items-start justify-between">
              <span className="flex h-10 w-10 items-center justify-center bg-linen text-forest transition-colors group-hover:bg-forest group-hover:text-bone">
                <card.icon size={17} />
              </span>
              <ArrowUpRight size={15} className="text-sage/50 transition-colors group-hover:text-forest" />
            </div>
            <p className="mt-5 font-display text-[2.2rem] leading-none text-forest-deep">
              {loading ? '—' : totals[card.key] ?? 0}
            </p>
            <p className="mt-2 text-[10px] font-medium uppercase tracking-label text-sage">
              {card.label}
            </p>
            {card.key === 'enquiries' && totals.newEnquiries ? (
              <p className="mt-3 inline-flex items-center gap-1.5 border border-olive/25 bg-olive/10 px-2 py-1 text-[10px] uppercase tracking-[0.1em] text-olive">
                {totals.newEnquiries} new
              </p>
            ) : null}
            {card.key === 'projects' && totals.featured ? (
              <p className="mt-3 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-charcoal/45">
                <Star size={11} /> {totals.featured} featured
              </p>
            ) : null}
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Recent enquiries */}
        <section className="border border-forest/10 bg-white lg:col-span-8">
          <div className="flex items-center justify-between border-b border-forest/10 px-5 py-4">
            <div>
              <h2 className="font-display text-xl text-forest-deep">Recent enquiries</h2>
              <p className="mt-0.5 text-[11.5px] text-charcoal/50">
                The latest messages from the contact form
              </p>
            </div>
            <Link
              to="/admin/enquiries"
              className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-forest hover:text-olive"
            >
              View all <ArrowUpRight size={12} />
            </Link>
          </div>

          {loading ? (
            <TableSkeleton rows={4} columns={3} />
          ) : data?.recentEnquiries?.length ? (
            <ul className="divide-y divide-forest/10">
              {data.recentEnquiries.map((enquiry) => (
                <li key={enquiry._id}>
                  <Link
                    to="/admin/enquiries"
                    className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-bone/60 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <p className="truncate text-[13.5px] font-medium text-forest-deep">
                          {enquiry.name}
                        </p>
                        <StatusBadge status={enquiry.status} />
                      </div>
                      <p className="mt-1 truncate text-[12px] text-charcoal/55">
                        {enquiry.service} · {enquiry.projectLocation || 'Location not given'}
                      </p>
                    </div>
                    <p className="shrink-0 text-[11px] uppercase tracking-[0.1em] text-charcoal/40">
                      {formatDateTime(enquiry.createdAt)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-5 py-14 text-center">
              <Mail size={22} className="mx-auto text-sage/60" />
              <p className="mt-3 text-[13px] text-charcoal/55">
                No enquiries yet. Submissions from the contact page will appear here.
              </p>
            </div>
          )}
        </section>

        <div className="space-y-6 lg:col-span-4">
          {/* Enquiry pipeline */}
          <section className="border border-forest/10 bg-white p-5">
            <h2 className="font-display text-xl text-forest-deep">Enquiry pipeline</h2>
            <p className="mt-0.5 text-[11.5px] text-charcoal/50">All time, by status</p>

            <div className="mt-5 space-y-4">
              {STATUS_ORDER.map((status) => {
                const count = byStatus[status] || 0;
                return (
                  <div key={status}>
                    <div className="flex items-center justify-between text-[11.5px]">
                      <span className="text-charcoal/65">{status}</span>
                      <span className="font-medium text-forest-deep">{loading ? '—' : count}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden bg-forest/5">
                      <div
                        className="h-full bg-olive transition-all duration-700"
                        style={{ width: `${(count / maxStatus) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Quick actions */}
          <section className="border border-forest/10 bg-white p-5">
            <h2 className="font-display text-xl text-forest-deep">Quick actions</h2>
            <div className="mt-4 space-y-2">
              {[
                { to: '/admin/projects/new', label: 'Add a project', icon: Plus },
                { to: '/admin/services', label: 'Manage services', icon: Wrench },
                { to: '/admin/categories', label: 'Manage categories', icon: Shapes },
                { to: '/admin/settings', label: 'Update contact details', icon: Star },
              ].map((action) => (
                <Link
                  key={action.to}
                  to={action.to}
                  className="flex items-center gap-3 border border-forest/10 px-3.5 py-2.5 text-[12.5px] text-charcoal/70 transition-colors hover:border-sage/60 hover:text-forest"
                >
                  <action.icon size={14} className="text-sage" />
                  {action.label}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Recent projects */}
      <section className="mt-6 border border-forest/10 bg-white">
        <div className="flex items-center justify-between border-b border-forest/10 px-5 py-4">
          <div>
            <h2 className="font-display text-xl text-forest-deep">Recently added projects</h2>
            <p className="mt-0.5 text-[11.5px] text-charcoal/50">Latest portfolio entries</p>
          </div>
          <Link
            to="/admin/projects"
            className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-forest hover:text-olive"
          >
            Manage <ArrowUpRight size={12} />
          </Link>
        </div>

        {loading ? (
          <TableSkeleton rows={3} columns={3} />
        ) : data?.recentProjects?.length ? (
          <div className="grid gap-px bg-forest/10 sm:grid-cols-2 lg:grid-cols-4">
            {data.recentProjects.map((project) => (
              <Link
                key={project._id}
                to={`/admin/projects/${project._id}/edit`}
                className="group bg-white p-4 transition-colors hover:bg-bone/60"
              >
                <div className="aspect-[16/10] overflow-hidden bg-linen">
                  <img
                    src={imageUrl(project.coverImage)}
                    alt={project.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="mt-3 truncate text-[13px] font-medium text-forest-deep">
                  {project.title}
                </p>
                <p className="mt-1 truncate text-[11px] uppercase tracking-[0.1em] text-sage">
                  {project.category?.name || 'Uncategorised'}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="px-5 py-12 text-center text-[13px] text-charcoal/55">
            No projects yet — add your first one.
          </p>
        )}
      </section>
    </>
  );
}
