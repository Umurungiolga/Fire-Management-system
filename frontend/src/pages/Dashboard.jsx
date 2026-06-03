import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, getError } from '../lib/api';
import { useToast } from '../components/Toast';
import { useAuth } from '../auth/AuthContext';
import { Card, Spinner, Badge, Button } from '../components/ui';
import { Icon } from '../components/Icons';
import { typeLabel, fmtDate } from '../lib/format';
import PageHeader from '../components/PageHeader';

function StatCard({ icon: I, label, value, tone, hint }) {
  const tones = {
    brand: 'from-brand-500 to-brand-700', blue: 'from-sky-500 to-sky-700',
    amber: 'from-amber-500 to-amber-600', green: 'from-emerald-500 to-emerald-700',
  };
  return (
    <Card className="p-5 relative overflow-hidden animate-fade-up">
      <div className={`absolute right-0 top-0 w-24 h-24 -mr-8 -mt-8 rounded-full bg-gradient-to-br ${tones[tone]} opacity-10`} />
      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${tones[tone]} text-white flex items-center justify-center shadow-sm`}><I className="w-5.5 h-5.5" /></div>
      <p className="mt-4 text-3xl font-extrabold text-ink-900 tabular-nums">{value}</p>
      <p className="text-sm text-ink-500 font-medium">{label}</p>
      {hint && <p className="text-xs text-ink-400 mt-1">{hint}</p>}
    </Card>
  );
}

function Ring({ value }) {
  const r = 52, c = 2 * Math.PI * r, off = c - (value / 100) * c;
  const tone = value >= 90 ? '#10b981' : value >= 70 ? '#f59e0b' : '#e51d1d';
  return (
    <div className="relative w-40 h-40">
      <svg className="w-40 h-40 -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#eceef2" strokeWidth="12" />
        <circle cx="60" cy="60" r={r} fill="none" stroke={tone} strokeWidth="12" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={off} style={{ transition: 'stroke-dashoffset 1s ease' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold text-ink-900">{value}%</span>
        <span className="text-xs text-ink-400 font-medium">compliant</span>
      </div>
    </div>
  );
}

const TYPE_COLORS = { water: 'bg-sky-500', co2: 'bg-ink-700', foam: 'bg-violet-500', dry_chemical: 'bg-amber-500' };

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports/summary')
      .then((r) => setData(r.data.data))
      .catch((e) => toast.error(getError(e)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-32 text-brand-500"><Spinner className="w-8 h-8" /></div>;
  if (!data) return null;

  const { inventory, inspections, compliance, maintenance } = data;
  const maxType = Math.max(1, ...inventory.byType.map((t) => t.count));

  return (
    <div>
      <PageHeader title={`Welcome back, ${user?.firstName}`} subtitle="Here's the real-time status of your fire safety estate.">
        <Link to="/reports"><Button variant="outline"><Icon.Download className="w-4 h-4" />Export reports</Button></Link>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={Icon.Extinguisher} label="Total Extinguishers" value={inventory.total} tone="brand" hint={`${inventory.active} active`} />
        <StatCard icon={Icon.Calendar} label="Pending Inspections" value={inspections.pending} tone="blue" hint={`${inspections.completed} completed`} />
        <StatCard icon={Icon.Alert} label="Overdue Inspections" value={inspections.overdue} tone="amber" hint="needs attention" />
        <StatCard icon={Icon.Wrench} label="Maintenance Logs" value={maintenance.total} tone="green" hint="all-time" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Compliance */}
        <Card className="p-6 flex flex-col items-center animate-fade-up">
          <h3 className="self-start font-bold text-ink-900 mb-2">Compliance Status</h3>
          <Ring value={compliance.complianceRate} />
          <div className="grid grid-cols-2 gap-3 w-full mt-6">
            <div className="rounded-xl bg-brand-50 p-3 text-center">
              <p className="text-2xl font-extrabold text-brand-700">{compliance.expiredCount}</p>
              <p className="text-xs text-brand-600 font-medium">Expired</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 text-center">
              <p className="text-2xl font-extrabold text-amber-700">{compliance.upcomingExpirationCount}</p>
              <p className="text-xs text-amber-600 font-medium">Expiring ≤30d</p>
            </div>
          </div>
        </Card>

        {/* Type breakdown */}
        <Card className="p-6 animate-fade-up">
          <h3 className="font-bold text-ink-900 mb-5">Inventory by Type</h3>
          <div className="space-y-4">
            {inventory.byType.length === 0 && <p className="text-sm text-ink-400">No extinguishers yet.</p>}
            {inventory.byType.map((t) => (
              <div key={t.type}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium text-ink-700">{typeLabel[t.type] || t.type}</span>
                  <span className="font-semibold text-ink-500 tabular-nums">{t.count}</span>
                </div>
                <div className="h-2.5 rounded-full bg-ink-100 overflow-hidden">
                  <div className={`h-full rounded-full ${TYPE_COLORS[t.type] || 'bg-brand-500'}`} style={{ width: `${(t.count / maxType) * 100}%`, transition: 'width 1s ease' }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-5 border-t border-ink-100 grid grid-cols-3 gap-2 text-center">
            <div><p className="text-xl font-bold text-emerald-600">{inventory.active}</p><p className="text-xs text-ink-400">Active</p></div>
            <div><p className="text-xl font-bold text-amber-600">{inventory.maintenance}</p><p className="text-xs text-ink-400">Maintenance</p></div>
            <div><p className="text-xl font-bold text-brand-600">{inventory.expired}</p><p className="text-xs text-ink-400">Expired</p></div>
          </div>
        </Card>

        {/* Expiring soon */}
        <Card className="p-6 animate-fade-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-ink-900">Expiring Soon</h3>
            <Badge tone="amber">{compliance.upcoming.length}</Badge>
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto -mr-2 pr-2">
            {compliance.upcoming.length === 0 && <p className="text-sm text-ink-400">Nothing expiring in the next 30 days.</p>}
            {compliance.upcoming.map((e) => (
              <div key={e.id} className="flex items-center gap-3 rounded-xl border border-ink-100 px-3 py-2.5 hover:border-amber-200 hover:bg-amber-50/40 transition">
                <span className="w-9 h-9 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center"><Icon.Clock className="w-4 h-4" /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink-800 truncate">{e.serialNumber}</p>
                  <p className="text-xs text-ink-400 truncate">{e.location}</p>
                </div>
                <span className="text-xs font-semibold text-amber-700 whitespace-nowrap">{fmtDate(e.expiryDate)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent maintenance */}
      <Card className="p-6 mt-6 animate-fade-up">
        <h3 className="font-bold text-ink-900 mb-4">Recent Maintenance Activity</h3>
        {maintenance.recent.length === 0 ? (
          <p className="text-sm text-ink-400">No maintenance logged yet.</p>
        ) : (
          <div className="divide-y divide-ink-100">
            {maintenance.recent.map((m) => (
              <div key={m.id} className="flex items-center gap-4 py-3">
                <span className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0"><Icon.Wrench className="w-4 h-4" /></span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-ink-800">{m.actionTaken}</p>
                  <p className="text-xs text-ink-400 truncate">{m.extinguisherSerial} {m.recommendations ? `· ${m.recommendations}` : ''}</p>
                </div>
                <span className="text-xs text-ink-400 whitespace-nowrap">{fmtDate(m.maintenanceDate)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
