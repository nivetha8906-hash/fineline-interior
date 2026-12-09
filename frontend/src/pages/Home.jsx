import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Award,
  Compass,
  Layers,
  Leaf,
  PenTool,
  Ruler,
} from 'lucide-react';

import Reveal from '../components/Reveal';
import SectionHeading from '../components/SectionHeading';
import ProjectCard from '../components/ProjectCard';
import ServiceCard from '../components/ServiceCard';
import TestimonialSlider from '../components/TestimonialSlider';
import StarRating from '../components/StarRating';
import useTitle from '../hooks/useTitle';
import useApi from '../hooks/useApi';
import { projectsApi, servicesApi, testimonialsApi } from '../services';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { imageUrl } from '../utils/helpers';
import { Loader } from '../components/Feedback';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85';
const ABOUT_IMAGE = 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80';
const ABOUT_IMAGE_SMALL = 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80';
const CTA_IMAGE = 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=80';

const VALUES = [
  {
    icon: Compass,
    title: 'Considered planning',
    text: 'Every layout is drawn around how you actually live — light, movement, storage and the small daily rituals.',
  },
  {
    icon: Leaf,
    title: 'Honest materials',
    text: 'Lime plaster, teak, stone and linen. Materials chosen to age beautifully rather than date quickly.',
  },
  {
    icon: Ruler,
    title: 'Made to measure',
    text: 'Furniture and joinery built to your dimensions by craftspeople we have worked with for years.',
  },
  {
    icon: Layers,
    title: 'One accountable team',
    text: 'Design, drawings, procurement and site supervision under one roof — and one point of contact.',
  },
];

const PROCESS = [
  { step: '01', title: 'Conversation', text: 'We visit your space, listen to how you live, and agree on scope, budget and timeline.' },
  { step: '02', title: 'Concept', text: 'Layouts, mood boards and material palettes that you can respond to before anything is built.' },
  { step: '03', title: 'Detail', text: 'Working drawings, joinery details, lighting plans and a fixed, itemised quotation.' },
  { step: '04', title: 'Build & handover', text: 'Supervised execution, weekly updates, and a snag-free handover with styling in place.' },
];

export default function Home() {
  useTitle('Interior Design Studio');
  const { settings } = useSiteSettings();

  const { data: projects, loading: projectsLoading } = useApi(
    () => projectsApi.list({ limit: 6 }).then((res) => res.data),
    []
  );
  const { data: services, loading: servicesLoading } = useApi(
    () => servicesApi.list({ limit: 4 }),
    []
  );
  const { data: testimonials } = useApi(
    () => testimonialsApi.list({ limit: 8 }).then((res) => res.data),
    []
  );

  const stats = settings.stats || {};
  const averageRating =
    testimonials?.length
      ? (testimonials.reduce((sum, item) => sum + (item.rating || 5), 0) / testimonials.length).toFixed(1)
      : '5.0';

  return (
    <>
      {/* ------------------------------- HERO ------------------------------- */}
      <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-forest-deep pb-12 pt-32 sm:pb-16 lg:pb-20">
        <motion.img
          src={HERO_IMAGE}
          alt="A softly lit living room with natural materials designed by FineLine Interior"
          initial={{ scale: 1.08, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-deep via-forest-deep/60 to-forest-deep/25" />
        <div className="absolute inset-0 -z-10 bg-forest-deep/15" />

        <div className="shell w-full">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.7 }}
            className="eyebrow eyebrow-light"
          >
            Interior design studio · Since 2013
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-5xl text-balance font-display text-[clamp(2.6rem,7.4vw,6.2rem)] leading-[0.98] text-bone"
          >
            Inspired living.
            <br />
            <span className="italic text-sage-soft">Inspired spaces.</span>
          </motion.h1>

          <div className="mt-10 grid gap-8 border-t border-bone/15 pt-8 lg:grid-cols-12 lg:items-end">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="max-w-md text-[15.5px] leading-[1.8] text-bone/75 lg:col-span-5"
            >
              {settings.aboutShort ||
                'We design homes and workplaces that feel calm, considered and completely lived-in — where natural materials, warm light and clean lines come together.'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.8 }}
              className="flex flex-wrap items-center gap-3 lg:col-span-4"
            >
              <Link to="/portfolio" className="btn btn-light">
                Explore projects
                <ArrowUpRight size={14} />
              </Link>
              <Link to="/contact" className="btn btn-outline-light">
                Contact us
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9, duration: 0.8 }}
              className="hidden justify-end gap-10 lg:col-span-3 lg:flex"
            >
              {[
                { value: `${stats.projectsDelivered || 180}+`, label: 'Projects' },
                { value: `${stats.yearsExperience || 12}`, label: 'Years' },
              ].map((item) => (
                <div key={item.label}>
                  <p className="font-display text-3xl text-bone">{item.value}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-label text-bone/50">{item.label}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        <motion.a
          href="#intro"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.8 }}
          className="absolute bottom-6 right-6 hidden items-center gap-3 text-[10px] uppercase tracking-label text-bone/50 transition-colors hover:text-bone sm:flex"
          aria-label="Scroll to introduction"
        >
          Scroll
          <ArrowDown size={14} className="animate-bounce" />
        </motion.a>
      </section>

      {/* ------------------------------ INTRO ------------------------------- */}
      <section id="intro" className="bg-bone py-20 lg:py-28">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5" direction="left">
            <span className="eyebrow">The studio</span>
            <h2 className="mt-6 text-balance font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] text-forest-deep">
              A small studio with a long attention span.
            </h2>
            <p className="mt-7 text-[15.5px] leading-[1.85] text-charcoal/80">
              {settings.aboutShort}
            </p>
            <p className="mt-5 text-[15.5px] leading-[1.85] text-charcoal/70">
              We take on a limited number of projects each year so that every home gets the
              attention it deserves — from the first sketch to the last cushion.
            </p>

            <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-7 border-t border-forest/10 pt-8">
              {[
                { icon: PenTool, label: 'Design-led', text: 'Drawings before decoration' },
                { icon: Award, label: '12 years', text: 'Of residential practice' },
                { icon: Leaf, label: 'Natural', text: 'Honest, lasting materials' },
                { icon: Ruler, label: 'Turnkey', text: 'One team, one handover' },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-3">
                  <item.icon size={17} className="mt-0.5 shrink-0 text-olive" />
                  <div>
                    <p className="text-[13px] font-medium text-forest-deep">{item.label}</p>
                    <p className="mt-0.5 text-[12px] text-charcoal/55">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link to="/about" className="btn btn-outline mt-10">
              More about us
              <ArrowRight size={14} />
            </Link>
          </Reveal>

          <div className="relative lg:col-span-7">
            <Reveal direction="right" className="overflow-hidden">
              <img
                src={ABOUT_IMAGE}
                alt="FineLine Interior studio materials and furniture"
                className="aspect-[4/3] w-full object-cover"
                loading="lazy"
              />
            </Reveal>
            <Reveal
              delay={0.15}
              direction="up"
              className="mt-5 flex items-center gap-5 sm:-mt-16 sm:ml-auto sm:w-[58%] sm:bg-bone sm:p-4"
            >
              <img
                src={ABOUT_IMAGE_SMALL}
                alt="Detail of a minimal interior"
                className="hidden aspect-square w-28 shrink-0 object-cover sm:block"
                loading="lazy"
              />
              <p className="text-[13.5px] leading-[1.75] text-charcoal/70">
                “A good interior should feel inevitable — as though it could not have been
                arranged any other way.”
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------------------- FEATURED ------------------------------ */}
      <section className="bg-linen py-20 lg:py-28">
        <div className="shell">
          <SectionHeading
            eyebrow="Selected work"
            title="Projects we are proud of"
            description="A glimpse of the homes and workplaces we have designed — each one planned around a specific family or team."
            action={
              <Link to="/portfolio" className="btn btn-outline">
                View all projects
                <ArrowUpRight size={14} />
              </Link>
            }
          />

          {projectsLoading ? (
            <Loader label="Loading projects" />
          ) : (
            <div className="mt-14 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {(projects || []).slice(0, 6).map((project, index) => (
                <Reveal key={project._id} delay={index * 0.06}>
                  <ProjectCard project={project} priority={index < 3} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ---------------------------- SERVICES ------------------------------ */}
      <section className="bg-bone py-20 lg:py-28">
        <div className="shell">
          <SectionHeading
            eyebrow="What we do"
            title="Services, designed around your space"
            description="From a single room to a complete turnkey home — each service is delivered with the same planning rigour."
            action={
              <Link to="/services" className="btn btn-outline">
                All services
                <ArrowUpRight size={14} />
              </Link>
            }
          />

          {servicesLoading ? (
            <Loader label="Loading services" />
          ) : (
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {(services || []).map((service, index) => (
                <Reveal key={service._id} delay={index * 0.05}>
                  <ServiceCard service={service} index={index} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* --------------------------- WHY CHOOSE ----------------------------- */}
      <section className="bg-forest-deep py-20 text-bone lg:py-28">
        <div className="shell">
          <div className="grid gap-14 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <span className="eyebrow eyebrow-light">Why FineLine</span>
              <h2 className="mt-6 text-balance font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] text-bone">
                Why clients choose us — and stay in touch afterwards.
              </h2>
              <p className="mt-6 text-[15px] leading-[1.85] text-bone/60">
                Most of our work comes from referrals. That is the metric we care about most.
              </p>

              <div className="mt-10 flex items-center gap-4 border-t border-bone/15 pt-8">
                <p className="font-display text-4xl text-bone">{averageRating}</p>
                <div>
                  <StarRating value={Number(averageRating)} size={13} />
                  <p className="mt-1.5 text-[10px] uppercase tracking-label text-bone/45">
                    Average client rating
                  </p>
                </div>
              </div>
            </Reveal>

            <div className="grid gap-px overflow-hidden bg-bone/10 sm:grid-cols-2 lg:col-span-8">
              {VALUES.map((value, index) => (
                <Reveal
                  key={value.title}
                  delay={index * 0.06}
                  className="bg-forest-deep p-8 lg:p-10"
                >
                  <value.icon size={22} className="text-sage-soft" strokeWidth={1.3} />
                  <h3 className="mt-6 font-display text-2xl text-bone">{value.title}</h3>
                  <p className="mt-3 text-[14px] leading-[1.8] text-bone/60">{value.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------- PROCESS ------------------------------ */}
      <section className="bg-bone py-20 lg:py-28">
        <div className="shell">
          <SectionHeading
            eyebrow="How we work"
            title="Four calm steps, no surprises"
            align="center"
          />

          <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS.map((item, index) => (
              <Reveal key={item.step} delay={index * 0.07} className="relative">
                <div className="flex items-center gap-4">
                  <span className="font-display text-3xl text-sage-soft">{item.step}</span>
                  <span className="h-px flex-1 bg-forest/10" />
                </div>
                <h3 className="mt-6 font-display text-2xl text-forest-deep">{item.title}</h3>
                <p className="mt-3 text-[14px] leading-[1.8] text-charcoal/70">{item.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------- TESTIMONIALS --------------------------- */}
      <section className="bg-linen py-20 lg:py-28">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-20">
          <Reveal className="lg:col-span-4" direction="left">
            <span className="eyebrow">Client voices</span>
            <h2 className="mt-6 text-balance font-display text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.08] text-forest-deep">
              What it feels like to work with us.
            </h2>
            <p className="mt-6 text-[15px] leading-[1.85] text-charcoal/70">
              Every review below comes from a completed project. We are happy to arrange a
              conversation with past clients on request.
            </p>
            <div className="mt-9 flex items-center gap-4">
              <div className="flex -space-x-3">
                {(testimonials || []).slice(0, 4).map((item) => (
                  <span
                    key={item._id}
                    className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-linen bg-forest text-[11px] font-medium text-bone"
                    title={item.name}
                  >
                    {item.name?.slice(0, 1)}
                  </span>
                ))}
              </div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-sage">
                {stats.happyClients || 150}+ happy clients
              </p>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-8" direction="right">
            <TestimonialSlider testimonials={testimonials || []} />
          </Reveal>
        </div>
      </section>

      {/* ------------------------------- CTA -------------------------------- */}
      <section className="relative isolate overflow-hidden bg-forest-deep">
        <img
          src={CTA_IMAGE}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-20 h-full w-full object-cover opacity-45"
          loading="lazy"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-forest-deep via-forest-deep/85 to-forest-deep/45" />

        <div className="shell py-20 lg:py-28">
          <div className="max-w-2xl">
            <span className="eyebrow eyebrow-light">Begin here</span>
            <h2 className="mt-6 text-balance font-display text-[clamp(2.1rem,4.4vw,3.7rem)] leading-[1.05] text-bone">
              Tell us about your space.
            </h2>
            <p className="mt-6 max-w-xl text-[15.5px] leading-[1.85] text-bone/70">
              Share a few details and we will arrange a free first consultation — in person
              or over a call, whichever suits you. No obligation, no sales pitch.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/contact" className="btn btn-light">
                Request a consultation
                <ArrowUpRight size={14} />
              </Link>
              <a
                href={`tel:${String(settings.phone).replace(/[^\d+]/g, '')}`}
                className="btn btn-outline-light"
              >
                Call {settings.phone}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
