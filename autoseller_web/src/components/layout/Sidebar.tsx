import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface NavItem {
  path: string;
  icon: string;
  label: string;
}

const navItems: NavItem[] = [
  { path: '/', icon: 'home', label: 'Home' },
  { path: '/customers', icon: 'people', label: 'Customers' },
  { path: '/products', icon: 'inventory_2', label: 'Products' },
  { path: '/strategies', icon: 'lightbulb', label: 'Strategies' },
];

const bottomNavItems: NavItem[] = [
  { path: '/settings', icon: 'settings', label: 'Settings' },
  { path: '/more', icon: 'more_horiz', label: 'More' },
];

export function Sidebar() {
  return (
    <aside className="hidden md:flex md:flex-col md:w-60 md:fixed md:inset-y-0 bg-card border-r border-border">
      {/* Logo */}
      <div className="flex items-center gap-3 h-16 px-6 border-b border-border">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-indigo-400 flex items-center justify-center">
          <span className="material-icons-round text-white text-lg">auto_awesome</span>
        </div>
        <span className="font-bold text-lg text-foreground">AutoSeller</span>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )
            }
          >
            <span className="material-icons-round text-xl">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom Navigation */}
      <div className="px-3 py-4 border-t border-border space-y-1">
        {bottomNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )
            }
          >
            <span className="material-icons-round text-xl">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>

      {/* User Profile */}
      <div className="px-4 py-4 border-t border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-indigo-400 p-[2px]">
            <div className="w-full h-full rounded-full bg-card flex items-center justify-center">
              <span className="material-icons-round text-muted-foreground text-lg">person</span>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">OPC Founder</p>
            <p className="text-xs text-muted-foreground truncate">founder@example.com</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
