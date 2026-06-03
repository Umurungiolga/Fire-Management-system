import { useState, useEffect } from 'react';
import { api, getError } from '../lib/api';
import { useList } from '../lib/useList';
import { useToast } from '../components/Toast';
import { useAuth } from '../auth/AuthContext';
import { Card, Button, Badge, Modal, Field, Input, Select, Textarea, Spinner, EmptyState, Pagination } from '../components/ui';
import { SearchBar } from '../components/Toolbar';
import { Icon } from '../components/Icons';
import { fmtDate, statusTone } from '../lib/format';
import PageHeader from '../components/PageHeader';

const STATUSES = ['scheduled', 'completed', 'overdue', 'cancelled'];

export default function Inspections() {
  const toast = useToast();
  const { hasRole } = useAuth();
  const list = useList('/inspections');
  const [extinguishers, setExtinguishers] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ extinguisherId: '', scheduledDate: '', scheduledTime: '09:00', notes: '' });
  const [saving, setSaving] = useState(false);
  const [edit, setEdit] = useState(null);
  const canManage = hasRole('admin', 'inspector');

  useEffect(() => { api.get('/extinguishers', { params: { limit: 100 } }).then((r) => setExtinguishers(r.data.data)).catch(() => {}); }, []);

  const schedule = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/inspections', form);
      toast.success('Inspection scheduled · personnel notified');
      setModal(false); setForm({ extinguisherId: '', scheduledDate: '', scheduledTime: '09:00', notes: '' });
      list.refetch();
    } catch (err) { toast.error(getError(err)); }
    finally { setSaving(false); }
  };

  const updateStatus = async (id, patch) => {
    try { await api.put(`/inspections/${id}`, patch); toast.success('Inspection updated'); list.refetch(); setEdit(null); }
    catch (err) { toast.error(getError(err)); }
  };

  return (
    <div>
      <PageHeader title="Inspections" subtitle="Schedule and track fire extinguisher inspections.">
        <Button onClick={() => setModal(true)}><Icon.Plus className="w-4 h-4" />Schedule inspection</Button>
      </PageHeader>

      <Card className="p-4 mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <SearchBar value={list.search} onChange={list.setSearch} placeholder="Search by extinguisher serial…" />
          <Select value={list.filters.status || ''} onChange={(e) => list.setFilter('status', e.target.value)} className="max-w-[180px]">
            <option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </div>
      </Card>

      <Card>
        {list.loading ? <div className="flex justify-center py-20 text-brand-500"><Spinner className="w-7 h-7" /></div>
          : list.rows.length === 0 ? <EmptyState icon={Icon.Calendar} title="No inspections scheduled" subtitle="Schedule your first inspection to get started."
              action={<Button onClick={() => setModal(true)}><Icon.Plus className="w-4 h-4" />Schedule</Button>} />
          : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs uppercase tracking-wider text-ink-400 border-b border-ink-100">
                  <th className="px-5 py-3 font-semibold">Extinguisher</th><th className="px-5 py-3 font-semibold">Scheduled</th>
                  <th className="px-5 py-3 font-semibold">Status</th><th className="px-5 py-3 font-semibold">Result</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr></thead>
                <tbody className="divide-y divide-ink-50">
                  {list.rows.map((i) => (
                    <tr key={i.id} className="hover:bg-ink-50/60 transition">
                      <td className="px-5 py-3.5"><p className="font-semibold text-ink-900">{i.extinguisherSerial || '—'}</p>{i.notes && <p className="text-xs text-ink-400 truncate max-w-xs">{i.notes}</p>}</td>
                      <td className="px-5 py-3.5"><p className="text-ink-700">{fmtDate(i.scheduledDate)}</p><p className="text-xs text-ink-400">{i.scheduledTime?.slice(0, 5)}</p></td>
                      <td className="px-5 py-3.5"><Badge tone={statusTone[i.status]}>{i.status}</Badge></td>
                      <td className="px-5 py-3.5">{i.result ? <Badge tone={i.result === 'pass' ? 'green' : 'red'}>{i.result}</Badge> : <span className="text-ink-300">—</span>}</td>
                      <td className="px-5 py-3.5 text-right">
                        {canManage && <button onClick={() => setEdit(i)} className="p-2 rounded-lg text-ink-400 hover:text-sky-600 hover:bg-sky-50"><Icon.Edit className="w-4 h-4" /></button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="px-4"><Pagination page={list.pagination.page} totalPages={list.pagination.totalPages} total={list.pagination.total} onPage={list.setPage} /></div>
            </div>
          )}
      </Card>

      <Modal open={modal} onClose={() => setModal(false)} title="Schedule Inspection"
        footer={<><Button variant="ghost" onClick={() => setModal(false)}>Cancel</Button><Button form="insp-form" type="submit" loading={saving}>Schedule</Button></>}>
        <form id="insp-form" onSubmit={schedule} className="space-y-4">
          <Field label="Fire Extinguisher">
            <Select required value={form.extinguisherId} onChange={(e) => setForm({ ...form, extinguisherId: e.target.value })}>
              <option value="">Select an extinguisher…</option>
              {extinguishers.map((e) => <option key={e.id} value={e.id}>{e.serialNumber} — {e.location}</option>)}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Inspection Date"><Input type="date" required value={form.scheduledDate} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} /></Field>
            <Field label="Time"><Input type="time" required value={form.scheduledTime} onChange={(e) => setForm({ ...form, scheduledTime: e.target.value })} /></Field>
          </div>
          <Field label="Notes" hint="Optional instructions for the inspector"><Textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
        </form>
      </Modal>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={`Update — ${edit?.extinguisherSerial || ''}`} size="sm"
        footer={<Button variant="ghost" onClick={() => setEdit(null)}>Close</Button>}>
        <div className="space-y-4">
          <Field label="Status"><Select value={edit?.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</Select></Field>
          <Field label="Result"><Select value={edit?.result || ''} onChange={(e) => setEdit({ ...edit, result: e.target.value })}><option value="">Not set</option><option value="pass">Pass</option><option value="fail">Fail</option></Select></Field>
          <Button className="w-full" onClick={() => updateStatus(edit.id, { status: edit.status, ...(edit.result ? { result: edit.result } : {}) })}>Save changes</Button>
        </div>
      </Modal>
    </div>
  );
}
