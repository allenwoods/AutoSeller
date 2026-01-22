import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomerCard } from '@/components/customers/CustomerCard';
import api from '@/api/client';
import type { Customer, Temperature } from '@/types';
import { cn } from '@/lib/utils';

const filters = [
  { value: null, label: 'All', color: 'hover:bg-muted' },
  { value: 'hot', label: 'Hot Leads', color: 'hover:bg-red-50 hover:text-red-600' },
  { value: 'warm', label: 'Warm', color: 'hover:bg-yellow-50 hover:text-yellow-600' },
  { value: 'cold', label: 'Cold', color: 'hover:bg-blue-50 hover:text-blue-600' },
] as const;

export function CustomersPage() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Temperature | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    api.getCustomers({
      temperature: filter || undefined,
      search: search || undefined,
    })
      .then(setCustomers)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter, search]);

  return (
    <div className="min-h-screen">
      {/* Header with search */}
      <header className="sticky top-0 z-20 bg-background px-4 md:px-8 py-3 border-b border-border md:border-none">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            {/* Mobile menu button - hidden on desktop */}
            <button className="p-2 -ml-2 text-foreground rounded-full hover:bg-muted transition md:hidden">
              <span className="material-icons-round text-2xl">menu</span>
            </button>

            {/* Page title for desktop */}
            <h1 className="hidden md:block text-2xl font-bold text-foreground">Customers</h1>

            {/* Search */}
            <div className="relative flex-1 md:max-w-md md:ml-auto">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <span className="material-icons-round text-muted-foreground text-xl">search</span>
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customers..."
                className="w-full py-2.5 pl-10 pr-4 rounded-full border-none bg-card shadow-sm text-sm focus:ring-2 focus:ring-primary text-foreground placeholder-muted-foreground"
              />
            </div>

            {/* User avatar - mobile only */}
            <button className="p-1 rounded-full bg-muted overflow-hidden shrink-0 md:hidden">
              <span className="material-icons-round text-3xl text-muted-foreground">account_circle</span>
            </button>
          </div>

          {/* Filter Pills */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
            {filters.map((f) => (
              <button
                key={f.value ?? 'all'}
                onClick={() => setFilter(f.value)}
                className={cn(
                  'px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition',
                  filter === f.value
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : `bg-card border border-border text-muted-foreground ${f.color}`
                )}
              >
                {f.value === 'hot' && '🔥 '}
                {f.value === 'warm' && '⚡ '}
                {f.value === 'cold' && '❄️ '}
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Customer List */}
      <main className="px-4 md:px-8 pt-4 pb-8 max-w-7xl mx-auto">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <span className="material-icons-round text-4xl text-muted-foreground animate-spin">sync</span>
          </div>
        ) : customers.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <span className="material-icons-round text-4xl mb-2 block">person_off</span>
            <p>No customers found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {customers.map((customer) => (
              <CustomerCard
                key={customer.id}
                customer={customer}
                onClick={() => navigate(`/customers/${customer.id}`)}
              />
            ))}
          </div>
        )}
      </main>

      {/* FAB - Mobile: bottom-right, Desktop: top-right of content */}
      <button className="fixed right-4 bottom-20 md:bottom-8 md:right-8 shadow-lg shadow-primary/40 bg-primary text-primary-foreground p-4 rounded-full z-20 hover:scale-105 transition active:scale-95 flex items-center justify-center">
        <span className="material-icons-round text-2xl">add</span>
      </button>
    </div>
  );
}
