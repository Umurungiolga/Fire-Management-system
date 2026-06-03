import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, getError } from '../lib/api';
import { useToast } from '../components/Toast';
import { Button, Field, Input } from '../components/ui';
import { Icon } from '../components/Icons';
import AuthShell from './AuthShell';

const rules = [
  { test: (p) => p.length >= 8, label: 'At least 8 characters' },
  { test: (p) => /[A-Za-z]/.test(p), label: 'Contains a letter' },
  { test: (p) => /[0-9]/.test(p), label: 'Contains a number' },
];

export default function ResetPassword() {
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [form, setForm] = useState({ newPassword: '', confirmPassword: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const allValid = rules.every((r) => r.test(form.newPassword));

  const submit = async (e) => {
    e.preventDefault();
    if (!allValid) return toast.error('Password does not meet the requirements');
    if (form.newPassword !== form.confirmPassword) return toast.error('Passwords do not match');
    if (!token) return toast.error('Invalid or missing reset token');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, newPassword: form.newPassword });
      toast.success('Password reset! Please sign in with your new password.');
      navigate('/login');
    } catch (err) { toast.error(getError(err)); }
    finally { setLoading(false); }
  };

  return (
    <AuthShell>
      <div className="mb-8">
        <h2 className="text-2xl font-extrabold text-ink-900">Reset password</h2>
        <p className="text-sm text-ink-500 mt-1">Enter your new password below.</p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <Field label="New password">
          <div className="relative">
            <Input type={showPwd ? 'text' : 'password'} required placeholder="••••••••"
              value={form.newPassword} onChange={set('newPassword')} className="pr-11" />
            <button type="button" onClick={() => setShowPwd((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600">
              <Icon.Eye className="w-5 h-5" />
            </button>
          </div>
        </Field>

        <Field label="Confirm new password">
          <div className="relative">
            <Input type={showConfirm ? 'text' : 'password'} required placeholder="••••••••"
              value={form.confirmPassword} onChange={set('confirmPassword')} className="pr-11" />
            <button type="button" onClick={() => setShowConfirm((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600">
              <Icon.Eye className="w-5 h-5" />
            </button>
          </div>
          {form.confirmPassword && form.newPassword !== form.confirmPassword && (
            <p className="text-xs text-brand-600 mt-1">Passwords do not match</p>
          )}
        </Field>

        <ul className="grid grid-cols-1 gap-1.5 pt-1">
          {rules.map((r) => {
            const ok = r.test(form.newPassword);
            return (
              <li key={r.label} className={`flex items-center gap-2 text-xs font-medium ${ok ? 'text-emerald-600' : 'text-ink-400'}`}>
                <span className={`w-4 h-4 rounded-full flex items-center justify-center ${ok ? 'bg-emerald-100' : 'bg-ink-100'}`}>
                  <Icon.Check className="w-3 h-3" />
                </span>{r.label}
              </li>
            );
          })}
        </ul>

        <Button type="submit" size="lg" loading={loading} className="w-full">Reset password</Button>
      </form>

      <p className="text-center text-sm text-ink-500 mt-6">
        <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">Back to sign in</Link>
      </p>
    </AuthShell>
  );
}
