import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, Phone, X } from 'lucide-react';
import Logo from './Logo';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { NAV_LINKS } from '../utils/constants';
import { cn, telLink } from '../utils/helpers';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { settings } = useSiteSettings();

  const isHome = pathname === '/';
  const solid = scrolled || !isHome || open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-soft',
          solid
            ? 'border-b border-forest/10 bg-bone/95 py-3 backdrop-blur-md'
            : 'border-b border-transparent py-6'
        )}
      >
        <div className="shell flex items-center justify-between gap-6">
          <Logo light={!solid} />

          <nav className="hidden items-center gap-9 lg:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'relative py-1 text-[11px] font-medium uppercase tracking-label transition-colors duration-300',
                    solid ? 'text-charcoal/75 hover:text-forest' : 'text-bone/80 hover:text-bone',
                    isActive && (solid ? 'text-forest' : 'text-bone')
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    <span
                      className={cn(
                        'absolute -bottom-0.5 left-0 h-px w-full origin-left bg-current transition-transform duration-300 ease-soft',
                        isActive ? 'scale-x-100' : 'scale-x-0'
                      )}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <a
              href={telLink(settings.phone)}
              className={cn(
                'hidden items-center gap-2 text-[11px] font-medium uppercase tracking-label transition-colors xl:flex',
                solid ? 'text-charcoal/70 hover:text-forest' : 'text-bone/80 hover:text-bone'
              )}
            >
              <Phone size={13} />
              {settings.phone}
            </a>

            <Link
              to="/contact"
              className={cn(
                'btn hidden sm:inline-flex',
                solid ? 'btn-primary' : 'btn-light'
              )}
            >
              Start a project
              <ArrowUpRight size={14} />
            </Link>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className={cn(
                'flex h-10 w-10 items-center justify-center border transition-colors lg:hidden',
                solid
                  ? 'border-forest/20 text-forest hover:bg-forest hover:text-bone'
                  : 'border-bone/30 text-bone hover:bg-bone hover:text-forest'
              )}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 flex flex-col bg-forest-deep px-6 pb-10 pt-24 lg:hidden"
          >
            <nav className="mt-6 flex flex-col" aria-label="Mobile navigation">
              {NAV_LINKS.map((link, index) => (
                <motion.div
                  key={link.to}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 * index + 0.05, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center justify-between border-b border-bone/10 py-5 font-display text-3xl',
                        isActive ? 'text-sage-soft' : 'text-bone'
                      )
                    }
                  >
                    {link.label}
                    <ArrowUpRight size={20} className="text-sage-soft/60" />
                  </NavLink>
                </motion.div>
              ))}
            </nav>

            <div className="mt-auto space-y-5 pt-10">
              <a
                href={telLink(settings.phone)}
                className="flex items-center gap-3 text-sm text-bone/70"
              >
                <Phone size={15} className="text-sage-soft" />
                {settings.phone}
              </a>
              <Link to="/contact" className="btn btn-light w-full">
                Start a project
              </Link>
              <p className="text-center text-[10px] uppercase tracking-label text-bone/40">
                {settings.tagline}
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
