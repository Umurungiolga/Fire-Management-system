// Lightweight inline icon set (stroke-based, inherits currentColor).
const S = ({ children, className = 'w-5 h-5', ...p }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
       strokeLinecap="round" strokeLinejoin="round" className={className} {...p}>{children}</svg>
);

export const Icon = {
  Flame: (p) => <S {...p}><path d="M8.5 14.5A4 4 0 0 0 12 21a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5.5 2.5-1.5 3-1.5 3 .5-3-1.5-6-4.5-7.5C9 7 9 9.5 7.5 11A4.5 4.5 0 0 0 6 14a4 4 0 0 0 2.5 3.5"/></S>,
  Dashboard: (p) => <S {...p}><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></S>,
  Extinguisher: (p) => <S {...p}><path d="M9 8h6v11a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2V8Z"/><path d="M9 8a3 3 0 0 1 6 0"/><path d="M14 5l3-1.5M14 7l2.5 0"/><path d="M11 5V3.5"/></S>,
  Calendar: (p) => <S {...p}><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/></S>,
  Wrench: (p) => <S {...p}><path d="M14.7 6.3a4 4 0 0 0-5.3 5L4 16.7a2 2 0 1 0 2.8 2.8L12.3 14a4 4 0 0 0 5-5.3l-2.5 2.5-2.5-.7-.7-2.5 2.6-2.7Z"/></S>,
  Chart: (p) => <S {...p}><path d="M3 3v18h18"/><path d="M7 15l3-4 3 2 4-6"/></S>,
  Users: (p) => <S {...p}><circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 5.5a3 3 0 0 1 0 5.8M21 20a6 6 0 0 0-5-5.9"/></S>,
  User: (p) => <S {...p}><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></S>,
  Bell: (p) => <S {...p}><path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 20a2 2 0 0 0 4 0"/></S>,
  Logout: (p) => <S {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></S>,
  Plus: (p) => <S {...p}><path d="M12 5v14M5 12h14"/></S>,
  Search: (p) => <S {...p}><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></S>,
  Edit: (p) => <S {...p}><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"/></S>,
  Trash: (p) => <S {...p}><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></S>,
  Close: (p) => <S {...p}><path d="M18 6 6 18M6 6l12 12"/></S>,
  Check: (p) => <S {...p}><path d="M20 6 9 17l-5-5"/></S>,
  Alert: (p) => <S {...p}><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/></S>,
  Download: (p) => <S {...p}><path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/></S>,
  Shield: (p) => <S {...p}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3Z"/><path d="m9 12 2 2 4-4"/></S>,
  Clock: (p) => <S {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></S>,
  ChevronL: (p) => <S {...p}><path d="m15 18-6-6 6-6"/></S>,
  ChevronR: (p) => <S {...p}><path d="m9 18 6-6-6-6"/></S>,
  Menu: (p) => <S {...p}><path d="M4 6h16M4 12h16M4 18h16"/></S>,
  Eye: (p) => <S {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></S>,
};
