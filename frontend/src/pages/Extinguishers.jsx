import { useState } from 'react';
import { api, getError } from '../lib/api';
import { useList } from '../lib/useList';
import { useToast } from '../components/Toast';
import { useAuth } from '../auth/AuthContext';
import { Card, Button, Badge, Modal, Field, Input, Select, Spinner, EmptyState, Pagination } from '../components/ui';
import { SearchBar } from '../components/Toolbar';
import { Icon } from '../components/Icons';
import { fmtDate, statusTone, typeLabel, daysUntil } from '../lib/format';
import PageHeader from '../components/PageHeader';

const TYPES = ['water', 'co2', 'foam', 'dry_chemical'];
const SIZES = ['1.5lb', '5lb', '9lb', '12lb'];
const STATUSES = ['active', 'maintenance', 'expired', 'decommissioned'];
const blank = { serialNumber: '', location: '', type: 'co2', size: '5lb', installationDate: '', expiryDate: '', status: 'active' };

export default function Extinguishers() {
  const toast = useToast();
  const { hasRole } = useAuth();
  const list = useList('/extinguishers');
  const [modal, setModal] = useState(null); // { mode, data }
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const canWrite = hasRole('admin', 'inspector');

  const openCreate = () => { setForm(blank); setModal({ mode: 'create' }); };
  const openEdit = (e) => {
    setForm({ ...e, installationDate: e.installationDate?.slice(0, 10), expiryDate: e.expiryDate?.slice(0, 10) });
    setModal({ mode: 'edit', id: e.id });
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (modal.mode === 'create') { await api.post('/extinguishers', payload); toast.success('Extinguisher registered'); }
      else { delete payload.id; delete payload.createdBy; delete payload.createdAt; delete payload.updatedAt;
        await api.put(`/extinguishers/${modal.id}`, payload); toast.success('Extinguisher updated'); }
      setModal(null); list.refetch();
    } catch (err) { toast.error(getError(err)); }
    finally { setSaving(false); }
  };

  const remove = async () => {
    try { await api.delete(`/extinguishers/${confirm.id}`); toast.success('Extinguisher deleted'); list.refetch(); }
    catch (err) { toast.error(getError(err)); }
    finally { setConfirm(null); }
  };

  return (
    <div>
      <PageHeader title="Fire Extinguishers" subtitle="Manage your full extinguisher inventory.">
        {canWrite && <Button onClick={openCreate}><Icon.Plus className="w-4 h-4" />Register extinguisher</Button>}
      </PageHeader>

      <Card className="p-4 mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <SearchBar value={list.search} onChange={list.setSearch} placeholder="Search serial or location…" />
          <Select value={list.filters.status || ''} onChange={(e) => list.setFilter('status', e.target.value)} className="max-w-[160px]">
            <option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <Select value={list.filters.type || ''} onChange={(e) => list.setFilter('type', e.target.value)} className="max-w-[160px]">
            <option value="">All types</option>{TYPES.map((t) => <option key={t} value={t}>{typeLabel[t]}</option>)}
          </Select>
        </div>
      </Card>

      <Card>
        {list.loading ? (
          <div className="flex justify-center py-20 text-brand-500"><Spinner className="w-7 h-7" /></div>
        ) : list.rows.length === 0 ? (
          <EmptyState icon={Icon.Extinguisher} title="No extinguishers found" subtitle="Try adjusting filters, or register a new extinguisher."
            action={canWrite && <Button onClick={openCreate}><Icon.Plus className="w-4 h-4" />Register</Button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-ink-400 border-b border-ink-100">
                  <th className="px-5 py-3 font-semibold">Serial / Location</th>
                  <th className="px-5 py-3 font-semibold">Type · Size</th>
                  <th className="px-5 py-3 font-semibold">Expiry</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-50">
                {list.rows.map((e) => {
                  const d = daysUntil(e.expiryDate);
                  return (
                    <tr key={e.id} className="hover:bg-ink-50/60 transition">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-ink-900">{e.serialNumber}</p>
                        <p className="text-xs text-ink-400">{e.location}</p>
                      </td>
                      <td className="px-5 py-3.5"><Badge tone="violet">{typeLabel[e.type]}</Badge> <span className="text-ink-500">{e.size}</span></td>
                      <td className="px-5 py-3.5">
                        <p className="text-ink-700">{fmtDate(e.expiryDate)}</p>
                        <p className={`text-xs ${d < 0 ? 'text-brand-600' : d <= 30 ? 'text-amber-600' : 'text-ink-400'}`}>
                          {d < 0 ? `Expired ${-d}d ago` : `${d}d remaining`}</p>
                      </td>
                      <td className="px-5 py-3.5"><Badge tone={statusTone[e.status]}>{e.status}</Badge></td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          {canWrite && <button onClick={() => openEdit(e)} className="p-2 rounded-lg text-ink-400 hover:text-sky-600 hover:bg-sky-50"><Icon.Edit className="w-4 h-4" /></button>}
                          {hasRole('admin') && <button onClick={() => setConfirm(e)} className="p-2 rounded-lg text-ink-400 hover:text-brand-600 hover:bg-brand-50"><Icon.Trash className="w-4 h-4" /></button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="px-4"><Pagination page={list.pagination.page} totalPages={list.pagination.totalPages} total={list.pagination.total} onPage={list.setPage} /></div>
          </div>
        )}
      </Card>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.mode === 'create' ? 'Register Extinguisher' : 'Edit Extinguisher'}
        footer={<><Button variant="ghost" onClick={() => setModal(null)}>Cancel</Button><Button form="ext-form" type="submit" loading={saving}>Save</Button></>}>
        <form id="ext-form" onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Serial Number"><Input required value={form.serialNumber} onChange={set('serialNumber')} placeholder="FE-1001" /></Field>
            <Field label="Location"><Input required value={form.location} onChange={set('location')} placeholder="Building A - Lobby" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type"><Select value={form.type} onChange={set('type')}>{TYPES.map((t) => <option key={t} value={t}>{typeLabel[t]}</option>)}</Select></Field>
            <Field label="Size"><Select value={form.size} onChange={set('size')}>{SIZES.map((s) => <option key={s} value={s}>{s}</option>)}</Select></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Installation Date"><Input type="date" required value={form.installationDate} onChange={set('installationDate')} /></Field>
            <Field label="Expiry Date"><Input type="date" required value={form.expiryDate} onChange={set('expiryDate')} /></Field>
          </div>
          <Field label="Status"><Select value={form.status} onChange={set('status')}>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</Select></Field>
        </form>
      </Modal>

      <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Delete extinguisher?" size="sm"
        footer={<><Button variant="ghost" onClick={() => setConfirm(null)}>Cancel</Button><Button variant="danger" onClick={remove}><Icon.Trash className="w-4 h-4" />Delete</Button></>}>
        <p className="text-sm text-ink-600">This permanently removes <b className="text-ink-900">{confirm?.serialNumber}</b> ({confirm?.location}). This action cannot be undone.</p>
      </Modal>
    </div>
  );
}
