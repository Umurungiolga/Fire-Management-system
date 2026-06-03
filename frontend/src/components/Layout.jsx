import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useToast } from './Toast';
import { Icon } from './Icons';
import NotificationBell from './NotificationBell';

const NAV = [
  { to: '/', label: 'Dashboard', icon: Icon.Dashboard, roles: ['admin', 'inspector', 'user'] },
  { to: '/extinguishers', label: 'Extinguishers', icon: Icon.Extinguisher, roles: ['admin', 'inspector', 'user'] },
  { to: '/inspections', label: 'Inspections', icon: Icon.Calendar, roles: ['admin', 'inspector', 'user'] },
  { to: '/maintenance', label: 'Maintenance', icon: Icon.Wrench, roles: ['admin', 'inspector', 'user'] },
  { to: '/reports', label: 'Reports', icon: Icon.Chart, roles: ['admin', 'inspector', 'user'] },
  { to: '/users', label: 'Users', icon: Icon.Users, roles: ['admin'] },
  { to: '/profile', label: 'My Profile', icon: Icon.User, roles: ['admin', 'inspector', 'user'] },
];

const roleTone = { admin: 'text-amber-300', inspector: 'text-sky-300', user: 'text-emerald-300' };

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const items = NAV.filter((n) => n.roles.includes(user?.role));

  const doLogout = async () => {
    const name = user?.firstName;
    await logout();
    toast.info(`Goodbye, ${name}! You have been signed out.`);
    navigate('/login');
  };

  const Sidebar = (
    <aside className="flex flex-col w-72 shrink-0 bg-ink-900 text-ink-100 h-full">
      <div className="flex items-center gap-3 px-6 h-16 border-b border-white/10">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-900/40">
          <Icon.Flame className="w-5 h-5 text-white" />
        </div>
        <div className="leading-tight">
          <p className="font-extrabold tracking-tight text-white">TZW <span className="text-brand-400">LTD</span></p>
          <p className="text-[10px] uppercase tracking-widest text-ink-400">Fire Safety</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-ink-500">Menu</p>
        {items.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive ? 'bg-brand-600 text-white shadow-sm shadow-brand-900/40' : 'text-ink-300 hover:text-white hover:bg-white/5'
              }`
            }>
            <n.icon className="w-5 h-5" />{n.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10">
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/5">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-ink-600 to-ink-800 flex items-center justify-center font-bold text-white">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.firstName} {user?.lastName}</p>
            <p className={`text-[11px] font-medium capitalize ${roleTone[user?.role]}`}>{user?.role}</p>
          </div>
          <button onClick={doLogout} title="Log out" className="p-2 rounded-lg text-ink-400 hover:text-white hover:bg-white/10"><Icon.Logout className="w-5 h-5" /></button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-ink-50">
      <div className="hidden lg:block">{Sidebar}</div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/50" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full animate-fade-up">{Sidebar}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 shrink-0 bg-white/80 backdrop-blur border-b border-ink-100 flex items-center gap-3 px-4 lg:px-8">
          <button className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-ink-100" onClick={() => setOpen(true)}><Icon.Menu /></button>
          <div className="flex items-center gap-2 text-ink-400 text-sm">
            <Icon.Shield className="w-4 h-4 text-emerald-500" />
            <span className="hidden sm:inline">Secure session, JWT authenticated</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden sm:inline text-sm text-ink-500">{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            <NotificationBell />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
