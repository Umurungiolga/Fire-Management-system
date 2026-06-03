import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../components/Toast';
import { getError } from '../lib/api';
import { Button, Field, Input } from '../components/ui';
import { Icon } from '../components/Icons';
import AuthShell from './AuthShell';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const u = await login(form.email, form.password);
      toast.success(`Welcome back, ${u.firstName}!`);
      navigate('/');
    } catch (err) { toast.error(getError(err)); }
    finally { setLoading(false); }
  };

  return (
    <AuthShell>
      <div className="mb-8">
        <h2 className="text-2xl font-extrabold text-ink-900">Sign in</h2>
        <p className="text-sm text-ink-500 mt-1">Welcome back. Please enter your details.</p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <Field label="Email address">
          <Input type="email" required autoComplete="email" placeholder="you@twz.com"
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label="Password">
          <div className="relative">
            <Input type={show ? 'text' : 'password'} required autoComplete="current-password" placeholder="••••••••"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="pr-11" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600"><Icon.Eye className="w-5 h-5" /></button>
          </div>
        </Field>

        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-xs font-semibold text-brand-600 hover:text-brand-700">Forgot password?</Link>
        </div>

        <Button type="submit" size="lg" loading={loading} className="w-full">Sign in</Button>
      </form>

      <p className="text-center text-sm text-ink-500 mt-6">
        Don't have an account? <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">Create one</Link>
      </p>

    </AuthShell>
  );
}
