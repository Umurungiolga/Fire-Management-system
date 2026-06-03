import { Icon } from './Icons';

// Search input + optional filter slots, used above data tables.
export function SearchBar({ value, onChange, placeholder = 'Search…' }) {
  return (
    <div className="relative flex-1 min-w-[180px]">
      <Icon.Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="w-full rounded-xl border border-ink-200 bg-white pl-9 pr-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-100" />
    </div>
  );
}
