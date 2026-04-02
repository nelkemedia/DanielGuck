import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Leaf, CalendarDays, Bell, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const nav = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/inventory', icon: Leaf, label: 'Bestand' },
  { to: '/calendar', icon: CalendarDays, label: 'Kalender' },
  { to: '/reminders', icon: Bell, label: 'Erinnerungen' },
  { to: '/settings', icon: Settings, label: 'Einstellungen' },
];

export function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t bg-card">
      <div className="flex">
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex flex-1 flex-col items-center gap-0.5 py-2 text-xs transition-colors',
                isActive ? 'text-primary' : 'text-muted-foreground'
              )
            }
          >
            <Icon className="h-5 w-5" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
