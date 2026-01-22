import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface TabItem {
  path: string;
  icon: string;
  label: string;
}

const tabs: TabItem[] = [
  { path: '/', icon: 'home', label: 'Home' },
  { path: '/customers', icon: 'people', label: 'Customers' },
  { path: '/products', icon: 'inventory_2', label: 'Products' },
  { path: '/strategies', icon: 'lightbulb', label: 'Strategies' },
  { path: '/more', icon: 'more_horiz', label: 'More' },
];

export function TabBar() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-lg border-t border-border pb-safe pt-2 px-2 z-50 md:hidden">
      <div className="flex justify-around items-center h-16">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center w-full h-full gap-1 transition-colors',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )
            }
          >
            <span className="material-icons-round text-2xl">{tab.icon}</span>
            <span className="text-[10px] font-medium">{tab.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
