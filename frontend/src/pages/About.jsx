import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Eye, Leaf, Target } from 'lucide-react';

import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import SectionHeading from '../components/SectionHeading';
import useTitle from '../hooks/useTitle';
import { useSiteSettings } from '../context/SiteSettingsContext';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1800&q=80';
const STORY_IMAGE = 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80';
const DETAIL_IMAGE = 'https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=1000&q=80';

const PHILOSOPHY = [
  {
    icon: Leaf,
    title: 'Nature first',
    text: 'We start with daylight and airflow, then add materials that feel good to touch — stone, timber, lime, linen and wool.',
  },
  {
    icon: Target,
    title: 'Purpose over trend',
    text: 'A room should work before it photographs well. We design for the way you live, not for the season’s mood board.',
  },
  {
    icon: Eye,
    title: 'Quiet detail',
    text: 'The quality of a home lives in the details you notice a year later — a shadow gap, a perfectly aligned grain, a soft close.',
  },
];

const REASONS = [
  'A dedicated designer from the first meeting to handover',
  'Transparent, itemised quotations — no hidden extras',
  '3D views before a single material is ordered',
  'Vetted contractors and a supervised site',
  'Fixed timelines with weekly progress updates',
  'A one-year aftercare visit on every project',
];

export default function About() {
  useTitle('About the Studio');
  const { settings } = useSiteSettings();
  const stats = settings.stats || {};

  return (
    <>
      <PageHero
        eyebrow="About us"
        title="Design that begins with listening."
        description="FineLine Interior is an interior design studio working across residential and commercial spaces. We believe a beautiful room is the result of a hundred small, sensible decisions."
        image={HERO_IMAGE}
      />

      {/* Brand story */}
      <section className="bg-bone py-20 lg:py-28">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-20">
          <Reveal className="lg:col-span-5" direction="left">
            <span className="eyebrow">Our story</span>
            <h2 className="mt-6 text-balance font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] text-forest-deep">
              From one apartment to a studio of specialists.
            </h2>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={0.1}>
            <div className="space-y-6 text-[15.5px] leading-[1.85] text-charcoal/80">
              <p>
                FineLine Interior began in {new Date().getFullYear() - (stats.yearsExperience || 12)} with a
                single apartment and a simple idea: that good design should make everyday life
                easier, not more complicated. The first project was a two-bedroom home for a
                young family who had been told their space was too small to work well.
              </p>
              <p>
                It was not. With better planning, fewer but better materials and furniture made
                to fit, the apartment became calm and generous. Word travelled, and the studio
                grew — slowly, and deliberately.
              </p>
              <p>
                Today we are a team of designers, draftspeople and site supervisors working
                across homes, villas, offices and retail spaces. What has not changed is the
                approach: we listen first, draw carefully, and stay on site until the last
                detail is right.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-6 border-t border-forest/10 pt-8 sm:grid-cols-4">
              {[
                { value: `${stats.projectsDelivered || 180}+`, label: 'Projects delivered' },
                { value: `${stats.yearsExperience || 12}`, label: 'Years of practice' },
                { value: `${stats.happyClients || 150}+`, label: 'Happy clients' },
                { value: `${stats.citiesServed || 9}`, label: 'Cities served' },
              ].map((item) => (
                <div key={item.label}>
                  <p className="font-display text-3xl text-forest-deep">{item.value}</p>
                  <p className="mt-1.5 text-[10px] uppercase tracking-[0.14em] text-sage">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Images */}
      <section className="bg-linen py-16 lg:py-20">
        <div className="shell grid gap-5 sm:grid-cols-12">
          <Reveal className="sm:col-span-7">
            <img
              src={STORY_IMAGE}
              alt="Interior detail with natural textures"
              className="aspect-[4/3] w-full object-cover"
              loading="lazy"
            />
          </Reveal>
          <Reveal delay={0.1} className="sm:col-span-5 sm:pt-16">
            <img
              src={DETAIL_IMAGE}
              alt="A calm bedroom designed by FineLine Interior"
              className="aspect-[4/5] w-full object-cover"
              loading="lazy"
            />
          </Reveal>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="bg-forest-deep py-20 text-bone lg:py-28">
        <div className="shell grid gap-14 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <span className="eyebrow eyebrow-light">Vision</span>
            <h2 className="mt-6 font-display text-[clamp(1.9rem,3.2vw,2.7rem)] leading-[1.1] text-bone">
              To make considered design the norm, not the exception.
            </h2>
            <p className="mt-6 text-[15px] leading-[1.85] text-bone/65">
              We want good design to be accessible to families and small businesses — not only
              to those building showpieces. That means honest pricing, clear drawings and
              materials that stand up to real life.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <span className="eyebrow eyebrow-light">Mission</span>
            <h2 className="mt-6 font-display text-[clamp(1.9rem,3.2vw,2.7rem)] leading-[1.1] text-bone">
              To design every space around the people who use it.
            </h2>
            <p className="mt-6 text-[15px] leading-[1.85] text-bone/65">
              Our mission is simple: understand the client properly, plan the space honestly,
              and execute it carefully. Everything else — the palette, the furniture, the
              lighting — follows from those three things.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Philosophy */}
      <section className="bg-bone py-20 lg:py-28">
        <div className="shell">
          <SectionHeading
            eyebrow="Design philosophy"
            title="Three beliefs that guide every project"
            align="center"
          />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {PHILOSOPHY.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.08} className="card p-8 lg:p-10">
                <item.icon size={22} className="text-olive" strokeWidth={1.3} />
                <h3 className="mt-7 font-display text-2xl text-forest-deep">{item.title}</h3>
                <p className="mt-3 text-[14px] leading-[1.8] text-charcoal/70">{item.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="bg-linen py-20 lg:py-28">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-20">
          <Reveal className="lg:col-span-5" direction="left">
            <span className="eyebrow">Why choose us</span>
            <h2 className="mt-6 text-balance font-display text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.08] text-forest-deep">
              The reasons clients stay in touch long after handover.
            </h2>
            <p className="mt-6 text-[15px] leading-[1.85] text-charcoal/70">
              We take the administrative side of a project as seriously as the design side —
              because that is what makes the process feel calm.
            </p>
            <Link to="/contact" className="btn btn-primary mt-9">
              Talk to a designer
              <ArrowUpRight size={14} />
            </Link>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={0.1}>
            <ul className="divide-y divide-forest/10 border-y border-forest/10">
              {REASONS.map((reason) => (
                <li key={reason} className="flex items-start gap-4 py-5">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-olive/10 text-olive">
                    <Check size={13} strokeWidth={2.4} />
                  </span>
                  <p className="text-[15px] leading-relaxed text-charcoal/80">{reason}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </>
  );
}
