import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getError } from '../lib/api';
import { useToast } from '../components/Toast';
import { Button, Field, Input } from '../components/ui';
import AuthShell from './AuthShell';

export default function ForgotPassword() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetLink, setResetLink] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      const token = res.data?.resetToken;
      setResetLink(token ? `${window.location.origin}/reset-password?token=${encodeURIComponent(token)}` : '');
      setSent(true);
      toast.success('If an account exists for that email, a reset link has been sent.');
    } catch (err) { toast.error(getError(err)); }
    finally { setLoading(false); }
  };

  return (
    <AuthShell>
      <div className="mb-8">
        <h2 className="text-2xl font-extrabold text-ink-900">Forgot password?</h2>
        <p className="text-sm text-ink-500 mt-1">Enter your email and we'll send you a reset link.</p>
      </div>

      {sent ? (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-sm text-emerald-800">
          <p className="font-semibold">Check your inbox.</p>
          <p className="mt-1 text-emerald-700">If an account exists for <b>{email}</b>, a password reset link has been sent.</p>
          {resetLink && (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-white/70 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Development reset link</p>
              <Link className="mt-1 block break-all font-semibold text-brand-600 hover:text-brand-700" to={resetLink.replace(window.location.origin, '')}>
                {resetLink}
              </Link>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field label="Email address">
            <Input type="email" required autoComplete="email" placeholder="you@twz.com"
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Button type="submit" size="lg" loading={loading} className="w-full">Send reset link</Button>
        </form>
      )}

      <p className="text-center text-sm text-ink-500 mt-6">
        Remember your password? <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">Sign in</Link>
      </p>
    </AuthShell>
  );
}
