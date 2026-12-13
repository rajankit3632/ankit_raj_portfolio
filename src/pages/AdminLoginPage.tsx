import { AlertCircle, ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { portfolioApi } from '../services/api';

export function AdminLoginPage() {
  const { isAuthenticated, login, setup } = useAuth();
  const navigate = useNavigate();

  const [checking, setChecking] = useState(true);
  const [initialized, setInitialized] = useState(true);
  const [storageMode, setStorageMode] = useState<'mongodb' | 'local'>('local');

  const [email, setEmail] = useState('rajankit3632@gmail.com');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    portfolioApi
      .getAuthStatus()
      .then((res) => {
        setInitialized(res.initialized);
        setStorageMode(res.storageMode);
      })
      .catch(() => {
        setInitialized(true);
      })
      .finally(() => setChecking(false));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!initialized) {
      if (password.length < 8) {
        setError('Please choose a password with at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (initialized) {
        await login(email.trim(), password);
      } else {
        await setup(email.trim(), password, 'Ankit Raj');
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative isolate flex min-h-screen flex-col justify-center bg-background px-5 py-12 text-ink">
      <div
        aria-hidden="true"
        className="portfolio-bg-image pointer-events-none fixed inset-0 -z-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-background/55"
      />

      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink/75 hover:text-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4 text-secondary" />
          <span>Back to Portfolio</span>
        </Link>

        <div className="mt-6 rounded-[16px] border border-slate-200 bg-surface p-7 shadow-sm shadow-primary/5 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-primary text-white shadow-xs shadow-primary/25">
              {initialized ? <Lock className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-ink">
                {checking
                  ? 'Checking access...'
                  : initialized
                    ? 'Admin Sign In'
                    : 'Initial Admin Setup'}
              </h1>
              <p className="text-xs text-ink/60">
                Ankit Raj Portfolio Management
              </p>
            </div>
          </div>

          {!checking && !initialized && (
            <div className="mt-5 rounded-[10px] border border-accent/35 bg-background p-3.5 text-xs leading-relaxed text-ink/80">
              No administrator password is configured yet. Create your initial administrator account
              below. Once claimed, this setup route locks permanently.
            </div>
          )}

          {checking ? (
            <div className="mt-6 space-y-4">
              <div className="h-11 animate-pulse rounded-[10px] bg-slate-200" />
              <div className="h-11 animate-pulse rounded-[10px] bg-slate-200" />
              <div className="h-11 animate-pulse rounded-[10px] bg-slate-200" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-medium text-ink/80">
                  Administrator Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-[10px] border border-slate-300 bg-surface px-3.5 text-sm text-ink transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium text-ink/80"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={initialized ? 'Enter your admin password' : 'Minimum 8 characters'}
                  className="mt-1.5 h-11 w-full rounded-[10px] border border-slate-300 bg-surface px-3.5 text-sm text-ink placeholder:text-ink/40 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              {!initialized && (
                <div>
                  <label
                    htmlFor="admin-password-confirm"
                    className="block text-xs font-medium text-ink/80"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="admin-password-confirm"
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="mt-1.5 h-11 w-full rounded-[10px] border border-slate-300 bg-surface px-3.5 text-sm text-ink placeholder:text-ink/40 transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-xs text-[#991B1B]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="h-11 w-full rounded-[10px] bg-primary text-sm font-medium text-white shadow-xs shadow-primary/25 hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting
                  ? initialized
                    ? 'Signing in...'
                    : 'Creating admin account...'
                  : initialized
                    ? 'Sign In'
                    : 'Claim Admin Access'}
              </button>
            </form>
          )}

          <p className="mt-5 border-t border-slate-100 pt-4 text-center text-[11px] text-ink/60">
            Protected with bcrypt hashing and JWT authentication · Storage:{' '}
            <span className="font-mono text-primary">
              {storageMode === 'mongodb' ? 'MongoDB' : 'Local Store'}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
