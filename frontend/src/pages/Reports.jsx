import { useEffect, useState } from 'react';
import { api, getError, downloadFile } from '../lib/api';
import { useToast } from '../components/Toast';
import { Card, Button, Spinner, Badge } from '../components/ui';
import { Icon } from '../components/Icons';
import { fmtDate } from '../lib/format';
import PageHeader from '../components/PageHeader';

function Stat({ label, value, tone = 'ink' }) {
  const tones = { ink: 'text-ink-900', red: 'text-brand-600', amber: 'text-amber-600', green: 'text-emerald-600', blue: 'text-sky-600' };
  return <div className="rounded-xl border border-ink-100 p-4"><p className={`text-2xl font-extrabold ${tones[tone]}`}>{value}</p><p className="text-xs text-ink-500 font-medium mt-0.5">{label}</p></div>;
}

export default function Reports() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);

  useEffect(() => { api.get('/reports/summary').then((r) => setData(r.data.data)).catch((e) => toast.error(getError(e))).finally(() => setLoading(false)); }, []);

  const exportReport = async (format, dataset) => {
    setBusy(`${format}-${dataset}`);
    try { await downloadFile('/reports/export', { format, dataset }, `twz-${dataset}-report.${format}`); toast.success(`${format.toUpperCase()} exported`); }
    catch (e) { toast.error(getError(e)); }
    finally { setBusy(null); }
  };

  if (loading) return <div className="flex justify-center py-32 text-brand-500"><Spinner className="w-8 h-8" /></div>;
  if (!data) return null;
  const { inventory, inspections, compliance, maintenance } = data;

  const ExportBtn = ({ format, dataset, icon: I }) => (
    <Button variant="outline" size="sm" loading={busy === `${format}-${dataset}`} onClick={() => exportReport(format, dataset)}>
      <I className="w-4 h-4" />{format.toUpperCase()}
    </Button>
  );

  return (
    <div>
      <PageHeader title="Reports & Analytics" subtitle="Real-time inventory, inspection, compliance & maintenance reporting.">
        <div className="flex gap-2">
          <ExportBtn format="pdf" dataset="inventory" icon={Icon.Download} />
          <ExportBtn format="csv" dataset="inventory" icon={Icon.Download} />
        </div>
      </PageHeader>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6 animate-fade-up">
          <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-ink-900 flex items-center gap-2"><Icon.Extinguisher className="w-5 h-5 text-brand-500" />Inventory Report</h3></div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Stat label="Total" value={inventory.total} />
            <Stat label="Active" value={inventory.active} tone="green" />
            <Stat label="Maintenance" value={inventory.maintenance} tone="amber" />
            <Stat label="Expired" value={inventory.expired} tone="red" />
          </div>
        </Card>

        <Card className="p-6 animate-fade-up">
          <h3 className="font-bold text-ink-900 mb-4 flex items-center gap-2"><Icon.Calendar className="w-5 h-5 text-sky-500" />Inspection Report</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Stat label="Total" value={inspections.total} />
            <Stat label="Pending" value={inspections.pending} tone="blue" />
            <Stat label="Completed" value={inspections.completed} tone="green" />
            <Stat label="Overdue" value={inspections.overdue} tone="red" />
          </div>
        </Card>

        <Card className="p-6 animate-fade-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-ink-900 flex items-center gap-2"><Icon.Shield className="w-5 h-5 text-emerald-500" />Compliance Report</h3>
            <div className="flex gap-2"><ExportBtn format="pdf" dataset="compliance" icon={Icon.Download} /><ExportBtn format="csv" dataset="compliance" icon={Icon.Download} /></div>
          </div>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <Stat label="Compliance Rate" value={`${compliance.complianceRate}%`} tone="green" />
            <Stat label="Expired" value={compliance.expiredCount} tone="red" />
            <Stat label="Expiring ≤30d" value={compliance.upcomingExpirationCount} tone="amber" />
          </div>
          <div className="max-h-48 overflow-y-auto space-y-1.5">
            {compliance.expired.slice(0, 20).map((e) => (
              <div key={e.id} className="flex items-center justify-between text-sm rounded-lg bg-brand-50/60 px-3 py-2">
                <span className="font-medium text-ink-700">{e.serialNumber} <span className="text-ink-400">· {e.location}</span></span>
                <Badge tone="red">Expired {fmtDate(e.expiryDate)}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 animate-fade-up">
          <h3 className="font-bold text-ink-900 mb-4 flex items-center gap-2"><Icon.Wrench className="w-5 h-5 text-violet-500" />Maintenance Report</h3>
          <Stat label="Total Maintenance Records" value={maintenance.total} />
          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-400 mb-2">Most-serviced extinguishers</p>
            {maintenance.frequency.length === 0 ? <p className="text-sm text-ink-400">No data yet.</p> : (
              <div className="space-y-2">
                {maintenance.frequency.slice(0, 6).map((f) => (
                  <div key={f.extinguisher_serial} className="flex items-center justify-between text-sm">
                    <span className="font-medium text-ink-700">{f.extinguisher_serial || '—'}</span>
                    <Badge tone="violet">{f.count} log{f.count > 1 ? 's' : ''}</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
