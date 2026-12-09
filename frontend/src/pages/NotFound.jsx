import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import Logo from '../components/Logo';
import useTitle from '../hooks/useTitle';

export default function NotFound() {
  useTitle('Page not found');

  return (
    <section className="relative isolate flex min-h-screen items-center overflow-hidden bg-forest-deep pb-20 pt-32">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(#C7CBB8 1px, transparent 1px), linear-gradient(90deg, #C7CBB8 1px, transparent 1px)',
          backgroundSize: '80px 80px',
        }}
      />
      <div className="shell">
        <div className="max-w-2xl">
          <span className="eyebrow eyebrow-light">Error 404</span>
          <p className="mt-6 font-display text-[clamp(5rem,16vw,11rem)] leading-[0.8] text-bone/15">
            404
          </p>
          <h1 className="-mt-4 font-display text-[clamp(2.1rem,4.6vw,3.6rem)] leading-[1.05] text-bone">
            This room doesn’t exist.
          </h1>
          <p className="mt-6 max-w-md text-[15px] leading-[1.8] text-bone/60">
            The page you are looking for may have moved, or the link may be out of date.
            Let’s take you somewhere better.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/" className="btn btn-light">
              <ArrowLeft size={14} /> Back to home
            </Link>
            <Link to="/portfolio" className="btn btn-outline-light">
              Browse projects <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="mt-16 border-t border-bone/10 pt-8">
            <Logo light />
          </div>
        </div>
      </div>
    </section>
  );
}
