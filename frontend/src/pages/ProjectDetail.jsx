import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, MapPin, MessageCircle, Phone } from 'lucide-react';

import Reveal from '../components/Reveal';
import ProjectCard from '../components/ProjectCard';
import BeforeAfter from '../components/BeforeAfter';
import { ErrorState, Loader } from '../components/Feedback';
import useTitle from '../hooks/useTitle';
import useApi from '../hooks/useApi';
import { projectsApi } from '../services';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { imageUrl, telLink, whatsappLink } from '../utils/helpers';

export default function ProjectDetail() {
  const { slug } = useParams();
  const { settings } = useSiteSettings();
  const { data, loading, error, reload } = useApi(() => projectsApi.getBySlug(slug), [slug]);

  useTitle(data?.project?.title || 'Project');

  if (loading) {
    return (
      <div className="bg-bone pt-32">
        <Loader label="Loading project" />
      </div>
    );
  }

  if (error || !data?.project) {
    return (
      <div className="bg-bone pb-24 pt-36">
        <div className="shell max-w-2xl">
          <ErrorState
            message={error || 'This project could not be found.'}
            onRetry={reload}
          />
          <div className="mt-6 text-center">
            <Link to="/portfolio" className="btn btn-outline">
              <ArrowLeft size={14} /> Back to all projects
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { project, related = [] } = data;
  const hasBeforeAfter = project.beforeImage && project.afterImage;
  const meta = [
    { label: 'Category', value: project.category?.name },
    { label: 'Location', value: project.location },
    { label: 'Year', value: project.year },
    { label: 'Area', value: project.area },
    { label: 'Style', value: project.style },
    { label: 'Duration', value: project.duration },
  ].filter((item) => item.value);

  const enquiryLink = `/contact?service=${encodeURIComponent(
    project.category?.name || 'Interior Design'
  )}&location=${encodeURIComponent(project.location || '')}`;

  return (
    <>
      {/* Cover */}
      <section className="relative isolate flex min-h-[78vh] items-end overflow-hidden bg-forest-deep pb-12 pt-36 lg:pb-16">
        <img
          src={imageUrl(project.coverImage)}
          alt={project.title}
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-deep via-forest-deep/55 to-forest-deep/20" />

        <div className="shell">
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 text-[10px] uppercase tracking-label text-bone/60 transition-colors hover:text-bone"
          >
            <ArrowLeft size={13} /> All projects
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="bg-bone/90 px-3 py-1.5 text-[9px] font-medium uppercase tracking-[0.18em] text-forest">
              {project.category?.name || 'Project'}
            </span>
            {project.featured ? (
              <span className="border border-bone/40 px-3 py-1.5 text-[9px] font-medium uppercase tracking-[0.18em] text-bone">
                Featured
              </span>
            ) : null}
          </div>

          <h1 className="mt-5 max-w-4xl text-balance font-display text-[clamp(2.3rem,5.4vw,4.4rem)] leading-[1.02] text-bone">
            {project.title}
          </h1>

          <p className="mt-4 flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-bone/60">
            <MapPin size={13} /> {project.location}
          </p>
        </div>
      </section>

      {/* Overview */}
      <section className="bg-bone py-16 lg:py-24">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-7" direction="left">
            <span className="eyebrow">The project</span>
            <h2 className="mt-5 font-display text-[clamp(1.7rem,3vw,2.4rem)] leading-[1.15] text-forest-deep">
              {project.shortDescription}
            </h2>
            <div className="prose-body mt-7 whitespace-pre-line">{project.description}</div>

            {project.highlights?.length ? (
              <div className="mt-10">
                <p className="text-[10px] font-medium uppercase tracking-label text-sage">Highlights</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.highlights.map((highlight) => (
                    <span
                      key={highlight}
                      className="border border-forest/15 bg-white px-3.5 py-2 text-[12px] text-charcoal/75"
                    >
                      {highlight}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </Reveal>

          <Reveal className="lg:col-span-5" delay={0.1} direction="right">
            <div className="border border-forest/10 bg-white p-7 lg:p-8">
              <p className="text-[10px] font-medium uppercase tracking-label text-sage">
                Project details
              </p>
              <dl className="mt-5 divide-y divide-forest/10">
                {meta.map((item) => (
                  <div key={item.label} className="flex items-start justify-between gap-6 py-3.5">
                    <dt className="text-[12px] uppercase tracking-[0.12em] text-charcoal/50">
                      {item.label}
                    </dt>
                    <dd className="text-right text-[14px] text-forest-deep">{item.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-7 space-y-3 border-t border-forest/10 pt-7">
                <Link to={enquiryLink} className="btn btn-primary w-full">
                  Enquire about a similar project
                  <ArrowUpRight size={14} />
                </Link>
                <div className="grid grid-cols-2 gap-3">
                  <a href={telLink(settings.phone)} className="btn btn-outline btn-sm">
                    <Phone size={13} /> Call
                  </a>
                  <a
                    href={whatsappLink(
                      settings.whatsapp,
                      `Hello FineLine Interior, I liked the ${project.title} project and would like to discuss something similar.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                  >
                    <MessageCircle size={13} /> WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Gallery */}
      {project.images?.length ? (
        <section className="bg-linen py-16 lg:py-24">
          <div className="shell">
            <div className="flex items-end justify-between">
              <div>
                <span className="eyebrow">Gallery</span>
                <h2 className="mt-4 font-display text-[clamp(1.7rem,3vw,2.4rem)] text-forest-deep">
                  Inside the project
                </h2>
              </div>
              <p className="hidden text-[11px] uppercase tracking-[0.16em] text-sage sm:block">
                {project.images.length} photographs
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {project.images.map((image, index) => (
                <Reveal
                  key={`${image.url}-${index}`}
                  delay={Math.min(index, 5) * 0.05}
                  className={index === 0 ? 'sm:col-span-2 sm:row-span-1' : ''}
                >
                  <figure className="group overflow-hidden bg-bone">
                    <img
                      src={imageUrl(image.url)}
                      alt={image.alt || `${project.title} — photograph ${index + 1}`}
                      loading="lazy"
                      className={`img-hover w-full object-cover ${
                        index === 0 ? 'aspect-[16/10]' : 'aspect-[4/3]'
                      }`}
                    />
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Before / After */}
      {hasBeforeAfter ? (
        <section className="bg-bone py-16 lg:py-24">
          <div className="shell">
            <div className="mx-auto max-w-3xl text-center">
              <span className="eyebrow">Transformation</span>
              <h2 className="mt-4 font-display text-[clamp(1.7rem,3vw,2.4rem)] text-forest-deep">
                Before &amp; after
              </h2>
              <p className="mt-4 text-[14.5px] leading-relaxed text-charcoal/70">
                Drag the handle to see how the space changed.
              </p>
            </div>
            <Reveal className="mx-auto mt-10 max-w-5xl">
              <BeforeAfter before={project.beforeImage} after={project.afterImage} />
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* Related */}
      {related.length ? (
        <section className="bg-bone pb-20 lg:pb-28">
          <div className="shell">
            <div className="flex items-end justify-between border-t border-forest/10 pt-14">
              <div>
                <span className="eyebrow">More projects</span>
                <h2 className="mt-4 font-display text-[clamp(1.6rem,2.6vw,2.1rem)] text-forest-deep">
                  You may also like
                </h2>
              </div>
              <Link
                to="/portfolio"
                className="hidden items-center gap-2 text-[10px] uppercase tracking-label text-forest hover:text-olive sm:inline-flex"
              >
                View all <ArrowUpRight size={13} />
              </Link>
            </div>

            <div className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item, index) => (
                <Reveal key={item._id} delay={index * 0.06}>
                  <ProjectCard project={item} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
