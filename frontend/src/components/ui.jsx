import { Icon } from './Icons';

export function Button({ variant = 'primary', size = 'md', className = '', loading, children, ...p }) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition active:scale-[.98] disabled:opacity-50 disabled:pointer-events-none focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-brand-400';
  const sizes = { sm: 'text-sm px-3 py-1.5', md: 'text-sm px-4 py-2.5', lg: 'text-base px-5 py-3' };
  const variants = {
    primary: 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm shadow-brand-600/20',
    ghost: 'text-ink-600 hover:bg-ink-100',
    outline: 'border border-ink-200 text-ink-700 hover:bg-ink-50 bg-white',
    danger: 'bg-white text-brand-700 border border-brand-200 hover:bg-brand-50',
    dark: 'bg-ink-900 text-white hover:bg-ink-800',
  };
  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} disabled={loading || p.disabled} {...p}>
      {loading && <Spinner className="w-4 h-4" />}{children}
    </button>
  );
}

export function Spinner({ className = 'w-5 h-5' }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Card({ className = '', children }) {
  return <div className={`bg-white rounded-2xl shadow-card border border-ink-100 ${className}`}>{children}</div>;
}

export function Field({ label, error, hint, children }) {
  return (
    <label className="block">
      {label && <span className="block text-sm font-medium text-ink-700 mb-1.5">{label}</span>}
      {children}
      {error ? <span className="mt-1 block text-xs text-brand-600">{error}</span>
        : hint ? <span className="mt-1 block text-xs text-ink-400">{hint}</span> : null}
    </label>
  );
}

const inputBase = 'w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100';
export const Input = (p) => <input {...p} className={`${inputBase} ${p.className || ''}`} />;
export const Select = ({ children, ...p }) => <select {...p} className={`${inputBase} ${p.className || ''}`}>{children}</select>;
export const Textarea = (p) => <textarea {...p} className={`${inputBase} ${p.className || ''}`} />;

export function Badge({ tone = 'gray', children }) {
  const tones = {
    gray: 'bg-ink-100 text-ink-700', green: 'bg-emerald-100 text-emerald-700',
    red: 'bg-brand-100 text-brand-700', amber: 'bg-amber-100 text-amber-700',
    blue: 'bg-sky-100 text-sky-700', violet: 'bg-violet-100 text-violet-700',
  };
  return <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  if (!open) return null;
  const widths = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink-950/40 backdrop-blur-sm animate-fade-up" onClick={onClose} />
      <div className={`relative w-full ${widths[size]} bg-white rounded-2xl shadow-soft border border-ink-100 animate-fade-up`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-ink-100">
          <h3 className="font-bold text-ink-900">{title}</h3>
          <button onClick={onClose} className="text-ink-400 hover:text-ink-700 p-1 rounded-lg hover:bg-ink-100"><Icon.Close /></button>
        </div>
        <div className="px-6 py-5 max-h-[70vh] overflow-y-auto">{children}</div>
        {footer && <div className="flex justify-end gap-2 px-6 py-4 border-t border-ink-100 bg-ink-50/60 rounded-b-2xl">{footer}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ icon: I = Icon.Search, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="w-14 h-14 rounded-2xl bg-ink-100 flex items-center justify-center text-ink-400 mb-4"><I className="w-7 h-7" /></div>
      <p className="font-semibold text-ink-800">{title}</p>
      {subtitle && <p className="text-sm text-ink-500 mt-1 max-w-sm">{subtitle}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Pagination({ page, totalPages, total, onPage }) {
  if (totalPages <= 1) return <div className="text-xs text-ink-500 px-1 py-3">{total} record{total === 1 ? '' : 's'}</div>;
  return (
    <div className="flex items-center justify-between gap-3 px-1 py-3">
      <span className="text-xs text-ink-500">Page <b className="text-ink-700">{page}</b> of {totalPages} · {total} records</span>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}><Icon.ChevronL className="w-4 h-4" /></Button>
        {Array.from({ length: totalPages }).slice(0, 6).map((_, i) => {
          const n = i + 1;
          return (
            <button key={n} onClick={() => onPage(n)}
              className={`w-9 h-9 rounded-lg text-sm font-semibold transition ${n === page ? 'bg-brand-600 text-white' : 'text-ink-600 hover:bg-ink-100'}`}>{n}</button>
          );
        })}
        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)}><Icon.ChevronR className="w-4 h-4" /></Button>
      </div>
    </div>
  );
}
