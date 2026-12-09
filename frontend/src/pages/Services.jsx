import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';

import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import ServiceIcon from '../components/ServiceIcon';
import { ErrorState, Loader } from '../components/Feedback';
import useTitle from '../hooks/useTitle';
import useApi from '../hooks/useApi';
import { servicesApi } from '../services';
import { imageUrl } from '../utils/helpers';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1800&q=80';

export default function Services() {
  useTitle('Our Services');
  const { data: services, loading, error, reload } = useApi(() => servicesApi.list(), []);

  return (
    <>
      <PageHero
        eyebrow="Our services"
        title="Everything your space needs, under one roof."
        description="From a single room refresh to a complete turnkey home — each service is delivered with clear drawings, honest quotations and supervised execution."
        image={HERO_IMAGE}
      />

      <section className="bg-bone py-16 lg:py-24">
        <div className="shell">
          {loading ? <Loader label="Loading services" /> : null}

          {error ? <ErrorState message={error} onRetry={reload} /> : null}

          {!loading && !error ? (
            <div className="space-y-16 lg:space-y-24">
              {(services || []).map((service, index) => {
                const reversed = index % 2 === 1;
                return (
                  <Reveal
                    key={service._id}
                    as="article"
                    className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16"
                  >
                    <div className={`lg:col-span-6 ${reversed ? 'lg:order-2' : ''}`}>
                      <div className="relative overflow-hidden">
                        <img
                          src={imageUrl(service.image)}
                          alt={service.title}
                          loading={index < 2 ? 'eager' : 'lazy'}
                          className="img-hover aspect-[4/3] w-full object-cover"
                        />
                        <span className="absolute left-5 top-5 flex h-11 w-11 items-center justify-center bg-bone/95 text-forest backdrop-blur-sm">
                          <ServiceIcon name={service.icon} size={18} />
                        </span>
                      </div>
                    </div>

                    <div className={`lg:col-span-6 ${reversed ? 'lg:order-1' : ''}`}>
                      <div className="flex items-center gap-4">
                        <span className="font-display text-lg text-sage-soft">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="h-px w-10 bg-forest/15" />
                        <span className="text-[10px] uppercase tracking-label text-sage">
                          {service.startingPrice || 'Tailored pricing'}
                        </span>
                      </div>

                      <h2 className="mt-5 font-display text-[clamp(1.8rem,3vw,2.6rem)] leading-[1.1] text-forest-deep">
                        {service.title}
                      </h2>
                      <p className="mt-4 text-[15.5px] leading-[1.85] text-charcoal/80">
                        {service.description}
                      </p>

                      {service.features?.length ? (
                        <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                          {service.features.map((feature) => (
                            <li key={feature} className="flex items-start gap-2.5">
                              <Check size={14} className="mt-1 shrink-0 text-olive" strokeWidth={2.2} />
                              <span className="text-[13.5px] leading-relaxed text-charcoal/75">
                                {feature}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      <Link
                        to={`/contact?service=${encodeURIComponent(service.title)}`}
                        className="btn btn-primary mt-9"
                      >
                        Enquire about this service
                        <ArrowUpRight size={14} />
                      </Link>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          ) : null}
        </div>
      </section>

      <section className="bg-forest-deep py-16 lg:py-20">
        <div className="shell flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <span className="eyebrow eyebrow-light">Not sure where to start?</span>
            <h2 className="mt-4 max-w-xl font-display text-[clamp(1.7rem,3vw,2.4rem)] leading-[1.15] text-bone">
              Tell us about your space and we will recommend the right scope.
            </h2>
          </div>
          <Link to="/contact" className="btn btn-light shrink-0">
            Request a consultation
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>
    </>
  );
}
