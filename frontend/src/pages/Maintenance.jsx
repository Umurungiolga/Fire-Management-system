import { useState, useEffect } from 'react';
import { api, getError } from '../lib/api';
import { useList } from '../lib/useList';
import { useToast } from '../components/Toast';
import { useAuth } from '../auth/AuthContext';
import { Card, Button, Modal, Field, Input, Select, Textarea, Spinner, EmptyState, Pagination, Badge } from '../components/ui';
import { SearchBar } from '../components/Toolbar';
import { Icon } from '../components/Icons';
import { fmtDate } from '../lib/format';
import PageHeader from '../components/PageHeader';

const blank = { extinguisherId: '', actionTaken: '', maintenanceDate: '', issuesIdentified: '', recommendations: '', notes: '' };

export default function Maintenance() {
  const toast = useToast();
  const { hasRole } = useAuth();
  const list = useList('/maintenance');
  const [extinguishers, setExtinguishers] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const canLog = hasRole('admin', 'inspector');

  useEffect(() => { api.get('/extinguishers', { params: { limit: 100 } }).then((r) => setExtinguishers(r.data.data)).catch(() => {}); }, []);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try { await api.post('/maintenance', form); toast.success('Maintenance logged'); setModal(false); setForm(blank); list.refetch(); }
    catch (err) { toast.error(getError(err)); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader title="Maintenance Logs" subtitle="Record maintenance actions, issues and recommendations.">
        {canLog && <Button onClick={() => setModal(true)}><Icon.Plus className="w-4 h-4" />Log maintenance</Button>}
      </PageHeader>

      <Card className="p-4 mb-4"><SearchBar value={list.search} onChange={list.setSearch} placeholder="Search serial or action…" /></Card>

      <Card>
        {list.loading ? <div className="flex justify-center py-20 text-brand-500"><Spinner className="w-7 h-7" /></div>
          : list.rows.length === 0 ? <EmptyState icon={Icon.Wrench} title="No maintenance records" subtitle="Log a maintenance activity to build history."
              action={canLog && <Button onClick={() => setModal(true)}><Icon.Plus className="w-4 h-4" />Log maintenance</Button>} />
          : (
            <div className="divide-y divide-ink-100">
              {list.rows.map((m) => (
                <div key={m.id} className="flex gap-4 p-5 hover:bg-ink-50/60 transition">
                  <span className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0"><Icon.Wrench className="w-5 h-5" /></span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-ink-900">{m.actionTaken}</p>
                      <Badge tone="violet">{m.extinguisherSerial}</Badge>
                    </div>
                    {m.issuesIdentified && <p className="text-sm text-ink-600 mt-1"><span className="font-medium text-ink-500">Issues:</span> {m.issuesIdentified}</p>}
                    {m.recommendations && <p className="text-sm text-ink-600"><span className="font-medium text-ink-500">Recommends:</span> {m.recommendations}</p>}
                    {m.notes && <p className="text-xs text-ink-400 mt-1">{m.notes}</p>}
                  </div>
                  <span className="text-xs text-ink-400 whitespace-nowrap">{fmtDate(m.maintenanceDate)}</span>
                </div>
              ))}
              <div className="px-4"><Pagination page={list.pagination.page} totalPages={list.pagination.totalPages} total={list.pagination.total} onPage={list.setPage} /></div>
            </div>
          )}
      </Card>

      <Modal open={modal} onClose={() => setModal(false)} title="Log Maintenance Activity" size="lg"
        footer={<><Button variant="ghost" onClick={() => setModal(false)}>Cancel</Button><Button form="maint-form" type="submit" loading={saving}>Save log</Button></>}>
        <form id="maint-form" onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Fire Extinguisher">
              <Select required value={form.extinguisherId} onChange={set('extinguisherId')}>
                <option value="">Select…</option>{extinguishers.map((e) => <option key={e.id} value={e.id}>{e.serialNumber} — {e.location}</option>)}
              </Select>
            </Field>
            <Field label="Date of Maintenance"><Input type="date" required value={form.maintenanceDate} onChange={set('maintenanceDate')} /></Field>
          </div>
          <Field label="Action Taken"><Input required value={form.actionTaken} onChange={set('actionTaken')} placeholder="Recharged cylinder, replaced seal…" /></Field>
          <Field label="Issues Identified"><Textarea rows={2} value={form.issuesIdentified} onChange={set('issuesIdentified')} placeholder="Low pressure, corrosion on nozzle…" /></Field>
          <Field label="Notes & Recommendations"><Textarea rows={2} value={form.recommendations} onChange={set('recommendations')} placeholder="Schedule replacement within 6 months…" /></Field>
        </form>
      </Modal>
    </div>
  );
}
