import { useState } from 'react';
import { api, getError } from '../lib/api';
import { useList } from '../lib/useList';
import { useToast } from '../components/Toast';
import { useAuth } from '../auth/AuthContext';
import { Card, Button, Badge, Modal, Field, Input, Select, Spinner, EmptyState, Pagination } from '../components/ui';
import { SearchBar } from '../components/Toolbar';
import { Icon } from '../components/Icons';
import { fmtDate } from '../lib/format';
import PageHeader from '../components/PageHeader';

const ROLES = ['admin', 'inspector', 'user'];
const roleTone = { admin: 'amber', inspector: 'blue', user: 'green' };
const blank = { firstName: '', lastName: '', email: '', password: '', role: 'user', experience: '' };

export default function Users() {
  const toast = useToast();
  const { user: me } = useAuth();
  const list = useList('/users');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const openCreate = () => { setForm(blank); setModal({ mode: 'create' }); };
  const openEdit = (u) => {
    setForm({ firstName: u.firstName, lastName: u.lastName, email: u.email, role: u.role, isActive: u.isActive, experience: u.experience || '' });
    setModal({ mode: 'edit', id: u.id });
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (modal.mode === 'create') {
        await api.post('/auth/register', form);
        toast.success('User created');
      } else {
        const { password, ...rest } = form;
        await api.put(`/users/${modal.id}`, rest);
        toast.success('User updated');
      }
      setModal(null); list.refetch();
    } catch (err) { toast.error(getError(err)); }
    finally { setSaving(false); }
  };

  const approve = async (u) => {
    try {
      await api.put(`/users/${u.id}/approve`);
      toast.success(`${u.firstName} ${u.lastName} has been approved`);
      list.refetch();
    } catch (err) { toast.error(getError(err)); }
  };

  const remove = async () => {
    try { await api.delete(`/users/${confirm.id}`); toast.success('User deleted'); list.refetch(); }
    catch (err) { toast.error(getError(err)); }
    finally { setConfirm(null); }
  };

  return (
    <div>
      <PageHeader title="User Management" subtitle="Manage accounts, roles and access across the platform.">
        <Button onClick={openCreate}><Icon.Plus className="w-4 h-4" />Add user</Button>
      </PageHeader>

      <Card className="p-4 mb-4">
        <div className="flex flex-wrap gap-3">
          <SearchBar value={list.search} onChange={list.setSearch} placeholder="Search name or email…" />
          <Select value={list.filters.role || ''} onChange={(e) => list.setFilter('role', e.target.value)} className="max-w-[160px]">
            <option value="">All roles</option>{ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </Select>
        </div>
      </Card>

      <Card>
        {list.loading ? <div className="flex justify-center py-20 text-brand-500"><Spinner className="w-7 h-7" /></div>
          : list.rows.length === 0 ? <EmptyState icon={Icon.Users} title="No users found" />
          : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs uppercase tracking-wider text-ink-400 border-b border-ink-100">
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Joined</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr></thead>
                <tbody className="divide-y divide-ink-50">
                  {list.rows.map((u) => (
                    <tr key={u.id} className="hover:bg-ink-50/60 transition">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="w-9 h-9 rounded-full bg-gradient-to-br from-ink-600 to-ink-800 text-white flex items-center justify-center text-xs font-bold">{u.firstName[0]}{u.lastName[0]}</span>
                          <div>
                            <p className="font-semibold text-ink-900">
                              {u.firstName} {u.lastName}
                              {u.id === me.id && <span className="text-xs text-ink-400 ml-1">(you)</span>}
                            </p>
                            <p className="text-xs text-ink-400">{u.email}</p>
                            {u.experience && <p className="text-xs text-ink-300 truncate max-w-[180px]">{u.experience}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5"><Badge tone={roleTone[u.role]}>{u.role}</Badge></td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-col gap-1">
                          <Badge tone={u.isActive ? 'green' : 'gray'}>{u.isActive ? 'Active' : 'Inactive'}</Badge>
                          {!u.isApproved && <Badge tone="amber">Pending approval</Badge>}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-ink-500">{fmtDate(u.createdAt)}</td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {!u.isApproved && (
                            <button onClick={() => approve(u)} title="Approve account"
                              className="p-2 rounded-lg text-ink-400 hover:text-emerald-600 hover:bg-emerald-50">
                              <Icon.Check className="w-4 h-4" />
                            </button>
                          )}
                          <button onClick={() => openEdit(u)} className="p-2 rounded-lg text-ink-400 hover:text-sky-600 hover:bg-sky-50"><Icon.Edit className="w-4 h-4" /></button>
                          {u.id !== me.id && <button onClick={() => setConfirm(u)} className="p-2 rounded-lg text-ink-400 hover:text-brand-600 hover:bg-brand-50"><Icon.Trash className="w-4 h-4" /></button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="px-4"><Pagination page={list.pagination.page} totalPages={list.pagination.totalPages} total={list.pagination.total} onPage={list.setPage} /></div>
            </div>
          )}
      </Card>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.mode === 'create' ? 'Add User' : 'Edit User'}
        footer={<><Button variant="ghost" onClick={() => setModal(null)}>Cancel</Button><Button form="user-form" type="submit" loading={saving}>Save</Button></>}>
        <form id="user-form" onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="First name"><Input required value={form.firstName} onChange={set('firstName')} /></Field>
            <Field label="Last name"><Input required value={form.lastName} onChange={set('lastName')} /></Field>
          </div>
          <Field label="Email"><Input type="email" required value={form.email} onChange={set('email')} /></Field>
          {modal?.mode === 'create' && (
            <Field label="Password" hint="Min 8 chars, 1 letter + 1 number">
              <Input type="password" required value={form.password} onChange={set('password')} />
            </Field>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Role"><Select value={form.role} onChange={set('role')}>{ROLES.map((r) => <option key={r} value={r}>{r}</option>)}</Select></Field>
            {modal?.mode === 'edit' && (
              <Field label="Status">
                <Select value={form.isActive ? '1' : '0'} onChange={(e) => setForm({ ...form, isActive: e.target.value === '1' })}>
                  <option value="1">Active</option><option value="0">Inactive</option>
                </Select>
              </Field>
            )}
          </div>
          <Field label="Experience / Background" hint="Optional">
            <textarea
              rows={2}
              placeholder="Fire safety background or years of experience…"
              value={form.experience}
              onChange={set('experience')}
              className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-300 focus:border-brand-400 focus:ring-2 focus:ring-brand-100 outline-none resize-none transition"
            />
          </Field>
        </form>
      </Modal>

      <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Delete user?" size="sm"
        footer={<><Button variant="ghost" onClick={() => setConfirm(null)}>Cancel</Button><Button variant="danger" onClick={remove}><Icon.Trash className="w-4 h-4" />Delete</Button></>}>
        <p className="text-sm text-ink-600">Permanently delete <b className="text-ink-900">{confirm?.firstName} {confirm?.lastName}</b>?</p>
      </Modal>
    </div>
  );
}
