import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';

import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import { Spinner } from '../components/Feedback';
import { useToast } from '../context/ToastContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { enquiriesApi, servicesApi } from '../services';
import useTitle from '../hooks/useTitle';
import { isValidEmail, isValidPhone, telLink, whatsappLink } from '../utils/helpers';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1800&q=80';

const EMPTY_FORM = {
  name: '',
  phone: '',
  email: '',
  service: '',
  projectLocation: '',
  message: '',
};

export default function Contact() {
  useTitle('Contact');
  const { settings } = useSiteSettings();
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [services, setServices] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    servicesApi
      .list()
      .then(setServices)
      .catch(() => setServices([]));
  }, []);

  // Pre-fill from links such as /contact?service=Modular%20Kitchen%20Design
  useEffect(() => {
    const service = searchParams.get('service');
    const location = searchParams.get('location');
    if (service || location) {
      setForm((current) => ({
        ...current,
        service: service || current.service,
        projectLocation: location || current.projectLocation,
      }));
    }
  }, [searchParams]);

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Please enter your name';
    if (!form.phone.trim()) next.phone = 'Please enter your phone number';
    else if (!isValidPhone(form.phone)) next.phone = 'Please enter a valid phone number';
    if (!form.email.trim()) next.email = 'Please enter your email address';
    else if (!isValidEmail(form.email)) next.email = 'Please enter a valid email address';
    if (!form.message.trim()) next.message = 'Please tell us a little about your project';
    else if (form.message.trim().length < 10) next.message = 'A few more details would help us prepare';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await enquiriesApi.create({
        ...form,
        service: form.service || 'Not specified',
      });
      setSubmitted(true);
      setForm(EMPTY_FORM);
      toast.success(response.message || 'Your enquiry has been received.');
    } catch (error) {
      if (error.details?.length) {
        toast.error(error.details[0]);
      } else {
        toast.error(error.message || 'We could not send your enquiry. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const contactCards = [
    {
      icon: Phone,
      label: 'Call us',
      value: settings.phone,
      href: telLink(settings.phone),
      note: settings.workingHours,
    },
    {
      icon: MessageCircle,
      label: 'WhatsApp',
      value: settings.phone,
      href: whatsappLink(
        settings.whatsapp,
        'Hello FineLine Interior, I would like to enquire about interior design.'
      ),
      note: 'Fastest response',
      external: true,
    },
    {
      icon: Mail,
      label: 'Email',
      value: settings.email,
      href: `mailto:${settings.email}`,
      note: 'Replies within one working day',
    },
    {
      icon: Instagram,
      label: 'Instagram',
      value: '@fine_line_interior',
      href: settings.instagram,
      note: 'Latest projects and site stories',
      external: true,
    },
  ];

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Let's talk about your space."
        description="Tell us what you have in mind. We will get back within one working day to arrange a free first consultation."
        image={HERO_IMAGE}
      />

      <section className="bg-bone py-16 lg:py-24">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Form */}
          <Reveal className="lg:col-span-7" direction="left">
            <div className="border border-forest/10 bg-white p-6 sm:p-9 lg:p-11">
              {submitted ? (
                <div className="flex flex-col items-start gap-5 py-8">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-olive/10 text-olive">
                    <CheckCircle2 size={26} />
                  </span>
                  <div>
                    <h2 className="font-display text-3xl text-forest-deep">
                      Thank you — we have your enquiry.
                    </h2>
                    <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-charcoal/75">
                      A designer from FineLine Interior will contact you within one working day.
                      If it is urgent, call or WhatsApp us on {settings.phone}.
                    </p>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-3">
                    <a
                      href={whatsappLink(
                        settings.whatsapp,
                        'Hello FineLine Interior, I just submitted an enquiry through your website.'
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary btn-sm"
                    >
                      <MessageCircle size={13} /> WhatsApp us now
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="btn btn-outline btn-sm"
                    >
                      Send another enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <span className="eyebrow">Enquiry form</span>
                  <h2 className="mt-5 font-display text-[clamp(1.7rem,2.8vw,2.3rem)] leading-tight text-forest-deep">
                    Tell us about your project
                  </h2>
                  <p className="mt-3 text-[14px] leading-relaxed text-charcoal/65">
                    Fields marked with <span className="text-olive">*</span> are required.
                  </p>

                  <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="name" className="field-label">
                          Your name <span className="text-olive">*</span>
                        </label>
                        <input
                          id="name"
                          type="text"
                          value={form.name}
                          onChange={update('name')}
                          className={`field ${errors.name ? 'field-error' : ''}`}
                          placeholder="e.g. Ananya Patel"
                          autoComplete="name"
                        />
                        {errors.name ? (
                          <p className="mt-1.5 text-[11.5px] text-red-600">{errors.name}</p>
                        ) : null}
                      </div>

                      <div>
                        <label htmlFor="phone" className="field-label">
                          Phone number <span className="text-olive">*</span>
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          value={form.phone}
                          onChange={update('phone')}
                          className={`field ${errors.phone ? 'field-error' : ''}`}
                          placeholder="+91 00000 00000"
                          autoComplete="tel"
                        />
                        {errors.phone ? (
                          <p className="mt-1.5 text-[11.5px] text-red-600">{errors.phone}</p>
                        ) : null}
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="email" className="field-label">
                          Email address <span className="text-olive">*</span>
                        </label>
                        <input
                          id="email"
                          type="email"
                          value={form.email}
                          onChange={update('email')}
                          className={`field ${errors.email ? 'field-error' : ''}`}
                          placeholder="you@example.com"
                          autoComplete="email"
                        />
                        {errors.email ? (
                          <p className="mt-1.5 text-[11.5px] text-red-600">{errors.email}</p>
                        ) : null}
                      </div>

                      <div>
                        <label htmlFor="service" className="field-label">
                          Service interested in
                        </label>
                        <select
                          id="service"
                          value={form.service}
                          onChange={update('service')}
                          className="field appearance-none bg-white"
                        >
                          <option value="">Select a service</option>
                          {services.map((service) => (
                            <option key={service._id} value={service.title}>
                              {service.title}
                            </option>
                          ))}
                          <option value="Not sure yet">Not sure yet</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="projectLocation" className="field-label">
                        Project location
                      </label>
                      <input
                        id="projectLocation"
                        type="text"
                        value={form.projectLocation}
                        onChange={update('projectLocation')}
                        className="field"
                        placeholder="Area, city"
                      />
                    </div>

                    <div>
                      <label htmlFor="message" className="field-label">
                        Message <span className="text-olive">*</span>
                      </label>
                      <textarea
                        id="message"
                        rows={5}
                        value={form.message}
                        onChange={update('message')}
                        className={`field resize-none ${errors.message ? 'field-error' : ''}`}
                        placeholder="Tell us about the space, the scope and your timeline…"
                      />
                      {errors.message ? (
                        <p className="mt-1.5 text-[11.5px] text-red-600">{errors.message}</p>
                      ) : null}
                    </div>

                    <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-[11.5px] leading-relaxed text-charcoal/50">
                        We only use your details to respond to this enquiry.
                      </p>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn btn-primary shrink-0 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {submitting ? (
                          <>
                            <Spinner size={14} /> Sending
                          </>
                        ) : (
                          <>
                            Send enquiry <Send size={14} />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </Reveal>

          {/* Contact details */}
          <div className="lg:col-span-5">
            <Reveal direction="right">
              <div className="space-y-3">
                {contactCards.map((card) => (
                  <a
                    key={card.label}
                    href={card.href}
                    target={card.external ? '_blank' : undefined}
                    rel={card.external ? 'noopener noreferrer' : undefined}
                    className="group flex items-start gap-4 border border-forest/10 bg-white p-5 transition-colors duration-300 hover:border-sage/60"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-linen text-forest transition-colors duration-300 group-hover:bg-forest group-hover:text-bone">
                      <card.icon size={17} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10px] font-medium uppercase tracking-label text-sage">
                        {card.label}
                      </span>
                      <span className="mt-1 block truncate text-[14.5px] text-forest-deep">
                        {card.value}
                      </span>
                      <span className="mt-0.5 block text-[12px] text-charcoal/50">{card.note}</span>
                    </span>
                    <ArrowRight
                      size={15}
                      className="mt-3 shrink-0 text-sage transition-transform duration-300 group-hover:translate-x-1 group-hover:text-forest"
                    />
                  </a>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.1} direction="right" className="mt-6">
              <div className="bg-forest-deep p-7 text-bone sm:p-8">
                <MapPin size={20} className="text-sage-soft" />
                <h3 className="mt-5 font-display text-2xl text-bone">Visit the studio</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-bone/65">{settings.address}</p>
                <p className="mt-4 flex items-center gap-2 text-[12px] text-bone/45">
                  <Clock size={13} /> {settings.workingHours}
                </p>
                <a
                  href={settings.mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-light btn-sm mt-6"
                >
                  Open in Google Maps
                  <ArrowRight size={13} />
                </a>
              </div>
            </Reveal>

            <Reveal delay={0.15} direction="right" className="mt-6">
              <div className="border border-forest/10 bg-linen p-7">
                <p className="font-display text-xl text-forest-deep">Prefer to talk first?</p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-charcoal/70">
                  Send us a message on WhatsApp and we will answer any questions before you
                  commit to a consultation.
                </p>
                <a
                  href={whatsappLink(
                    settings.whatsapp,
                    'Hello FineLine Interior, I have a question about interior design.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-sm mt-5"
                >
                  <MessageCircle size={13} /> Chat on WhatsApp
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-t border-forest/10 bg-linen py-12">
        <div className="shell flex flex-col items-center gap-4 text-center">
          <p className="text-[11px] uppercase tracking-label text-sage">Explore before you enquire</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/portfolio" className="btn btn-outline btn-sm">
              View projects
            </Link>
            <Link to="/services" className="btn btn-outline btn-sm">
              Our services
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
