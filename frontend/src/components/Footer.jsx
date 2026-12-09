import { Link } from 'react-router-dom';
import { ArrowUpRight, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import Logo from './Logo';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { NAV_LINKS } from '../utils/constants';
import { telLink, whatsappLink } from '../utils/helpers';

const SERVICE_LINKS = [
  'Residential Interior Design',
  'Commercial Interior Design',
  'Modular Kitchen Design',
  'Wardrobe Design',
  'Complete Home Interiors',
];

export default function Footer() {
  const { settings } = useSiteSettings();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-forest-deep text-bone">
      <div className="shell py-16 lg:py-20">
        <div className="flex flex-col gap-10 border-b border-bone/10 pb-14 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-label text-sage-soft/70">
              Have a space in mind?
            </p>
            <p className="mt-5 max-w-xl font-display text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[1.12] text-bone">
              Let’s design something that feels <span className="italic text-sage-soft">entirely yours.</span>
            </p>
          </div>
          <Link to="/contact" className="btn btn-light shrink-0">
            Book a consultation
            <ArrowUpRight size={14} />
          </Link>
        </div>

        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo light />
            <p className="mt-6 max-w-xs text-[14px] leading-[1.85] text-bone/60">
              {settings.aboutShort}
            </p>
            <div className="mt-7 flex items-center gap-3">
              <a
                href={settings.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center border border-bone/20 text-bone/70 transition-colors hover:border-bone hover:text-bone"
                aria-label="FineLine Interior on Instagram"
              >
                <Instagram size={16} />
              </a>
              <a
                href={whatsappLink(settings.whatsapp, 'Hello FineLine Interior, I would like to discuss a project.')}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center border border-bone/20 text-bone/70 transition-colors hover:border-bone hover:text-bone"
                aria-label="Chat with FineLine Interior on WhatsApp"
              >
                <Phone size={16} />
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="flex h-10 w-10 items-center justify-center border border-bone/20 text-bone/70 transition-colors hover:border-bone hover:text-bone"
                aria-label="Email FineLine Interior"
              >
                <Mail size={16} />
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[10px] font-medium uppercase tracking-label text-sage-soft/70">
              Studio
            </h3>
            <ul className="mt-5 space-y-3">
              {NAV_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-[14px] text-bone/65 transition-colors hover:text-bone"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[10px] font-medium uppercase tracking-label text-sage-soft/70">
              Services
            </h3>
            <ul className="mt-5 space-y-3">
              {SERVICE_LINKS.map((service) => (
                <li key={service}>
                  <Link
                    to="/services"
                    className="text-[14px] text-bone/65 transition-colors hover:text-bone"
                  >
                    {service}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[10px] font-medium uppercase tracking-label text-sage-soft/70">
              Get in touch
            </h3>
            <ul className="mt-5 space-y-4 text-[14px] text-bone/65">
              <li>
                <a href={telLink(settings.phone)} className="group flex items-start gap-3 hover:text-bone">
                  <Phone size={14} className="mt-1 shrink-0 text-sage-soft/70" />
                  <span>
                    {settings.phone}
                    <span className="block text-[11px] uppercase tracking-[0.14em] text-bone/35">
                      Call or WhatsApp
                    </span>
                  </span>
                </a>
              </li>
              <li>
                <a href={`mailto:${settings.email}`} className="flex items-start gap-3 hover:text-bone">
                  <Mail size={14} className="mt-1 shrink-0 text-sage-soft/70" />
                  <span className="break-all">{settings.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={settings.mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 hover:text-bone"
                >
                  <MapPin size={14} className="mt-1 shrink-0 text-sage-soft/70" />
                  <span>
                    {settings.address}
                    <span className="block text-[11px] uppercase tracking-[0.14em] text-bone/35">
                      View on Google Maps
                    </span>
                  </span>
                </a>
              </li>
              <li className="pl-[26px] text-[12.5px] text-bone/45">{settings.workingHours}</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-bone/10 pt-7 text-[11px] text-bone/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.companyName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <span className="hidden sm:inline">{settings.tagline}</span>
            <Link to="/admin/login" className="uppercase tracking-[0.16em] hover:text-bone/70">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
