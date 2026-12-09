import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, Mail } from 'lucide-react';

import Logo from '../components/Logo';
import { Spinner } from '../components/Feedback';
import { useAuth } from '../context/AuthContext';
import useTitle from '../hooks/useTitle';
import { isValidEmail } from '../utils/helpers';

const PANEL_IMAGE =
  'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80';

export default function Login() {
  useTitle('Admin sign in');
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate('/admin', { replace: true });
  }, [isAuthenticated, navigate]);

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const next = {};
    if (!isValidEmail(form.email)) next.email = 'Enter a valid email address';
    if (!form.password) next.password = 'Enter your password';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      await login(form);
      navigate('/admin', { replace: true });
    } catch (error) {
      setMessage(error.message || 'Unable to sign in');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-bone lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative isolate hidden overflow-hidden bg-forest-deep lg:block">
        <img src={PANEL_IMAGE} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/70 to-forest-deep/40" />

        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo light />

          <div>
            <span className="eyebrow eyebrow-light">Admin</span>
            <p className="mt-6 max-w-md font-display text-[clamp(2rem,3vw,2.9rem)] leading-[1.1] text-bone">
              Keep every project, service and enquiry in one calm place.
            </p>
            <p className="mt-5 max-w-sm text-[13.5px] leading-relaxed text-bone/55">
              Updates made here appear on the public website immediately.
            </p>
          </div>

          <p className="text-[10px] uppercase tracking-label text-bone/35">
            FineLine Interior · Studio CMS
          </p>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex flex-col px-5 py-8 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[10px] uppercase tracking-label text-charcoal/55 transition-colors hover:text-forest"
          >
            <ArrowLeft size={13} /> Back to website
          </Link>
          <div className="lg:hidden">
            <Logo compact />
          </div>
        </div>

        <div className="my-auto w-full max-w-sm self-center py-12">
          <span className="eyebrow">Secure access</span>
          <h1 className="mt-5 font-display text-[2.4rem] leading-tight text-forest-deep">
            Sign in to the studio
          </h1>
          <p className="mt-3 text-[13.5px] leading-relaxed text-charcoal/60">
            Use the admin credentials configured on the server.
          </p>

          <form onSubmit={handleSubmit} className="mt-9 space-y-5" noValidate>
            <div>
              <label htmlFor="email" className="field-label">
                Email address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-sage" />
                <input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={update('email')}
                  className={`field bg-white pl-11 text-[14px] ${errors.email ? 'field-error' : ''}`}
                  placeholder="admin@finelineinterior.com"
                  autoComplete="username"
                />
              </div>
              {errors.email ? (
                <p className="mt-1.5 text-[11.5px] text-red-600">{errors.email}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="password" className="field-label">
                Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-sage" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={update('password')}
                  className={`field bg-white pl-11 pr-11 text-[14px] ${errors.password ? 'field-error' : ''}`}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sage transition-colors hover:text-forest"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password ? (
                <p className="mt-1.5 text-[11.5px] text-red-600">{errors.password}</p>
              ) : null}
            </div>

            {message ? (
              <p className="border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] leading-relaxed text-red-700">
                {message}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Spinner size={14} /> Signing in
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          <p className="mt-8 text-[11.5px] leading-relaxed text-charcoal/45">
            Forgotten your password? Reset it on the server with
            <span className="mx-1 rounded bg-forest/5 px-1.5 py-0.5 font-mono text-[10.5px] text-forest">
              npm run seed -- --reset-admin
            </span>
          </p>
        </div>

        <p className="text-center text-[10px] uppercase tracking-label text-charcoal/30">
          Protected by JWT authentication
        </p>
      </div>
    </div>
  );
}
