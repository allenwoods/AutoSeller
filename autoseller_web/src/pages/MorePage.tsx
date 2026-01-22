import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout';
import api from '@/api/client';
import type { MenuItem } from '@/types';

export function MorePage() {
  const navigate = useNavigate();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMenuItems()
      .then(setMenuItems)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header title="More" />
        <div className="flex items-center justify-center py-20">
          <span className="material-icons-round text-4xl text-muted-foreground animate-spin">sync</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header title="More" />

      <main className="px-4 md:px-8 pt-4 pb-24 md:pb-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {menuItems.map((item, idx) => (
            <button
              key={idx}
              onClick={() => navigate(item.path)}
              className="w-full bg-card rounded-xl p-4 shadow-sm border border-border flex items-center gap-4 hover:border-primary/50 transition-all text-left"
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <span className="material-icons-round">{item.icon}</span>
              </div>
              <div className="flex-1">
                <p className="font-semibold text-foreground">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.description}</p>
              </div>
              <span className="material-icons-round text-muted-foreground">chevron_right</span>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
