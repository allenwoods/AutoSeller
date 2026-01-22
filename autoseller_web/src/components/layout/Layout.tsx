import { Outlet } from 'react-router-dom';
import { TabBar } from './TabBar';
import { Sidebar } from './Sidebar';

export function Layout() {
  return (
    <div className="min-h-screen bg-background">
      {/* Desktop Sidebar - hidden on mobile */}
      <Sidebar />

      {/* Main content area - offset by sidebar on desktop */}
      <div className="md:pl-60">
        <main className="pb-24 md:pb-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile TabBar - hidden on desktop */}
      <TabBar />
    </div>
  );
}
