import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ExternalLink,
  FolderKanban,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Settings,
  Shapes,
  UserCog,
  Wrench,
  X,
} from 'lucide-react';

import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { cn, initials } from '../utils/helpers';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    label: 'Content',
    items: [
      { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
      { to: '/admin/services', label: 'Services', icon: Wrench },
      { to: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
      { to: '/admin/categories', label: 'Categories', icon: Shapes },
    ],
  },
  {
    label: 'Business',
    items: [
      { to: '/admin/enquiries', label: 'Enquiries', icon: Mail },
      { to: '/admin/settings', label: 'Website settings', icon: Settings },
      { to: '/admin/account', label: 'My account', icon: UserCog },
    ],
  },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const handleLogout = () => {
    logout();
    toast.info('You have been signed out.');
    navigate('/admin/login', { replace: true });
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-forest-deep">
      <div className="flex items-center justify-between px-6 py-6">
        <Link to="/admin" aria-label="FineLine Interior dashboard">
          <Logo light compact />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-bone/60 hover:text-bone lg:hidden"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 pb-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-6">
            <p className="px-3 pb-2 text-[9px] font-medium uppercase tracking-[0.2em] text-bone/35">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        'group flex items-center gap-3 rounded-sm px-3 py-2.5 text-[12.5px] transition-colors',
                        isActive
                          ? 'bg-bone/10 text-bone'
                          : 'text-bone/60 hover:bg-bone/5 hover:text-bone'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon
                          size={16}
                          className={isActive ? 'text-sage-soft' : 'text-bone/40 group-hover:text-sage-soft'}
                        />
                        {item.label}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-bone/10 p-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="mb-2 flex items-center gap-3 rounded-sm px-3 py-2.5 text-[12.5px] text-bone/60 transition-colors hover:bg-bone/5 hover:text-bone"
        >
          <ExternalLink size={15} className="text-bone/40" />
          View website
        </a>
        <div className="flex items-center gap-3 rounded-sm bg-bone/5 px-3 py-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-soft/20 text-[11px] font-medium text-sage-soft">
            {initials(admin?.name || 'Admin')}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-medium text-bone">{admin?.name}</p>
            <p className="truncate text-[10px] capitalize text-bone/40">{admin?.role}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="text-bone/40 transition-colors hover:text-bone"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bone">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar}</aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {open ? (
          <div className="fixed inset-0 z-[120] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-forest-deep/50"
              onClick={() => setOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-full w-72 max-w-[85vw]"
            >
              {sidebar}
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-forest/10 bg-bone/95 px-4 py-3.5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex h-9 w-9 items-center justify-center border border-forest/15 text-forest lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={17} />
            </button>
            <div className="lg:pl-1">
              <p className="text-[10px] uppercase tracking-label text-sage">FineLine Interior</p>
              <p className="text-[13px] text-forest-deep">Content management</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              target="_blank"
              className="hidden items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-charcoal/60 transition-colors hover:text-forest sm:inline-flex"
            >
              <Images size={13} /> View site
            </Link>
            <span className="hidden h-4 w-px bg-forest/15 sm:block" />
            <span className="text-[11.5px] text-charcoal/60">{admin?.email}</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest text-[10px] font-medium text-bone">
              {initials(admin?.name || 'A')}
            </span>
          </div>
        </header>

        <main className="px-4 py-8 sm:px-8 lg:py-10">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
