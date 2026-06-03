import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../components/Toast';
import { getError } from '../lib/api';
import { Button, Field, Input } from '../components/ui';
import { Icon } from '../components/Icons';
import AuthShell from './AuthShell';

const rules = [
  { test: (p) => p.length >= 8, label: 'At least 8 characters' },
  { test: (p) => /[A-Za-z]/.test(p), label: 'Contains a letter' },
  { test: (p) => /[0-9]/.test(p), label: 'Contains a number' },
];

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const allValid = rules.every((r) => r.test(form.password));

  const submit = async (e) => {
    e.preventDefault();
    if (!allValid) return toast.error('Password does not meet the requirements');
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      await register({ firstName: form.firstName, lastName: form.lastName, email: form.email, password: form.password });
      toast.success('Account created! Please sign in — an admin will approve your account shortly.');
      navigate('/login');
    } catch (err) { toast.error(getError(err)); }
    finally { setLoading(false); }
  };

  return (
    <AuthShell>
      <div className="mb-8">
        <h2 className="text-2xl font-extrabold text-ink-900">Create your account</h2>
        <p className="text-sm text-ink-500 mt-1">Join the TZW fire safety platform.</p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name"><Input required placeholder="Jane" value={form.firstName} onChange={set('firstName')} /></Field>
          <Field label="Last name"><Input required placeholder="Doe" value={form.lastName} onChange={set('lastName')} /></Field>
        </div>
        <Field label="Email address"><Input type="email" required placeholder="you@twz.com" value={form.email} onChange={set('email')} /></Field>

        <Field label="Password">
          <div className="relative">
            <Input type={showPwd ? 'text' : 'password'} required placeholder="••••••••"
              value={form.password} onChange={set('password')} className="pr-11" />
            <button type="button" onClick={() => setShowPwd((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600">
              <Icon.Eye className="w-5 h-5" />
            </button>
          </div>
        </Field>

        <Field label="Confirm password">
          <div className="relative">
            <Input type={showConfirm ? 'text' : 'password'} required placeholder="••••••••"
              value={form.confirmPassword} onChange={set('confirmPassword')} className="pr-11" />
            <button type="button" onClick={() => setShowConfirm((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600">
              <Icon.Eye className="w-5 h-5" />
            </button>
          </div>
          {form.confirmPassword && form.password !== form.confirmPassword && (
            <p className="text-xs text-brand-600 mt-1">Passwords do not match</p>
          )}
        </Field>

        <ul className="grid grid-cols-1 gap-1.5 pt-1">
          {rules.map((r) => {
            const ok = r.test(form.password);
            return (
              <li key={r.label} className={`flex items-center gap-2 text-xs font-medium ${ok ? 'text-emerald-600' : 'text-ink-400'}`}>
                <span className={`w-4 h-4 rounded-full flex items-center justify-center ${ok ? 'bg-emerald-100' : 'bg-ink-100'}`}>
                  <Icon.Check className="w-3 h-3" />
                </span>{r.label}
              </li>
            );
          })}
        </ul>

        <Button type="submit" size="lg" loading={loading} className="w-full">Create account</Button>
      </form>

      <p className="text-center text-sm text-ink-500 mt-6">
        Already registered? <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">Sign in</Link>
      </p>
    </AuthShell>
  );
}
