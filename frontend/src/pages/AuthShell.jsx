import { Icon } from '../components/Icons';

// Shared marketing/hero panel for login & register.
export default function AuthShell({ children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-ink-50">
      {/* Hero */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 overflow-hidden bg-ink-900 text-white">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-brand-600/30 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 w-96 h-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg">
            <Icon.Flame className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xl font-extrabold tracking-tight">TZW <span className="text-brand-400">LTD</span></p>
            <p className="text-xs uppercase tracking-widest text-ink-400">Fire Safety Systems</p>
          </div>
        </div>

        <div className="relative max-w-md">
          <h1 className="text-4xl font-extrabold leading-tight">Fire Extinguisher<br /><span className="text-brand-400">Management System</span></h1>
          <p className="mt-4 text-ink-300 leading-relaxed">Track inventory, schedule inspections, log maintenance, and monitor compliance in real time — across every building you protect.</p>
          <ul className="mt-8 space-y-3">
            {[
              [Icon.Extinguisher, 'Centralised extinguisher inventory'],
              [Icon.Calendar, 'Smart inspection scheduling'],
              [Icon.Shield, 'Live compliance monitoring'],
              [Icon.Chart, 'Real-time reports · PDF & CSV export'],
            ].map(([I, t]) => (
              <li key={t} className="flex items-center gap-3 text-ink-200">
                <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center"><I className="w-4 h-4 text-brand-300" /></span>
                <span className="text-sm font-medium">{t}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-ink-500">© {new Date().getFullYear()} TZW LTD · RESTful Microservices Platform</p>
      </div>

      {/* Form */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md animate-fade-up">{children}</div>
      </div>
    </div>
  );
}
