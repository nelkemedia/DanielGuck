import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Leaf, CalendarDays, Bell, Settings, FlowerIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const nav = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/inventory', icon: Leaf, label: 'Mein Bestand' },
  { to: '/calendar', icon: CalendarDays, label: 'Kalender' },
  { to: '/reminders', icon: Bell, label: 'Erinnerungen' },
  { to: '/settings', icon: Settings, label: 'Einstellungen' },
];

export function Sidebar() {
  return (
    <aside className="hidden md:flex flex-col w-56 shrink-0 border-r bg-card h-screen sticky top-0">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-5 border-b">
        <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
          <FlowerIcon className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <p className="font-semibold text-sm leading-none">Pflanzendatenbank</p>
          <p className="text-xs text-muted-foreground mt-0.5">Mein Grünes</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
