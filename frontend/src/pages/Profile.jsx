import { useState } from 'react';
import { api, getError } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../components/Toast';
import { Card, Button, Field, Input, Badge } from '../components/ui';
import { Icon } from '../components/Icons';
import PageHeader from '../components/PageHeader';

const roleTone = { admin: 'amber', inspector: 'blue', user: 'green' };

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    experience: user.experience || '',
  });
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '' });
  const [savingP, setSavingP] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingP(true);
    try {
      const { data } = await api.put('/users/me', profile);
      setUser(data.data);
      toast.success('Profile updated');
    } catch (err) { toast.error(getError(err)); }
    finally { setSavingP(false); }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setSavingPw(true);
    try {
      await api.put('/users/me/password', pwd);
      toast.success('Password changed — please log in again');
      setTimeout(logout, 1200);
    } catch (err) { toast.error(getError(err)); }
    finally { setSavingPw(false); }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader title="My Profile" subtitle="Manage your personal information and security." />

      <Card className="p-6 mb-6 flex items-center gap-5 animate-fade-up">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center text-2xl font-extrabold shadow-soft">
          {user.firstName[0]}{user.lastName[0]}
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-ink-900">{user.firstName} {user.lastName}</h2>
          <p className="text-ink-500 text-sm">{user.email}</p>
          <div className="mt-2 flex items-center gap-2">
            <Badge tone={roleTone[user.role]}><Icon.Shield className="w-3.5 h-3.5" />{user.role}</Badge>
            {!user.isApproved && <Badge tone="amber">Pending approval</Badge>}
          </div>
          {user.experience && <p className="text-xs text-ink-400 mt-2 max-w-xs">{user.experience}</p>}
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6 animate-fade-up">
          <h3 className="font-bold text-ink-900 mb-4 flex items-center gap-2"><Icon.User className="w-5 h-5 text-ink-400" />Personal Information</h3>
          <form onSubmit={saveProfile} className="space-y-4">
            <Field label="First name"><Input required value={profile.firstName} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} /></Field>
            <Field label="Last name"><Input required value={profile.lastName} onChange={(e) => setProfile({ ...profile, lastName: e.target.value })} /></Field>
            <Field label="Email"><Input type="email" required value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} /></Field>
            <Field label="Experience / Background" hint="Your fire safety background or years of experience">
              <textarea
                rows={3}
                placeholder="e.g. 5 years as fire safety officer…"
                value={profile.experience}
                onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
                className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-300 focus:border-brand-400 focus:ring-2 focus:ring-brand-100 outline-none resize-none transition"
              />
            </Field>
            <Button type="submit" loading={savingP} className="w-full">Save changes</Button>
          </form>
        </Card>

        <Card className="p-6 animate-fade-up">
          <h3 className="font-bold text-ink-900 mb-4 flex items-center gap-2"><Icon.Shield className="w-5 h-5 text-ink-400" />Change Password</h3>
          <form onSubmit={changePassword} className="space-y-4">
            <Field label="Current password"><Input type="password" required value={pwd.currentPassword} onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })} /></Field>
            <Field label="New password" hint="Min 8 chars, 1 letter + 1 number"><Input type="password" required value={pwd.newPassword} onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} /></Field>
            <Button type="submit" variant="dark" loading={savingPw} className="w-full">Update password</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
