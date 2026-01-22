import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '@/api/client';
import type { Customer, Product } from '@/types';
import { cn } from '@/lib/utils';

const temperatureColors = {
  hot: 'from-red-500 to-orange-400',
  warm: 'from-yellow-400 to-amber-400',
  cold: 'from-blue-400 to-cyan-400',
};

export function CustomerDetailPage() {
  const { customerId } = useParams<{ customerId: string }>();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!customerId) return;

    setLoading(true);
    Promise.all([
      api.getCustomer(parseInt(customerId)),
      api.getProducts(),
    ])
      .then(([c, p]) => {
        setCustomer(c);
        // Filter products that the customer is interested in
        setProducts(p.filter(prod => c.product_ids.includes(prod.id)));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [customerId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="material-icons-round text-4xl text-muted-foreground animate-spin">sync</span>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Customer not found</p>
      </div>
    );
  }

  const handleStartCall = () => {
    navigate(`/conversation/prepare/${customer.id}`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-card/90 backdrop-blur-md px-4 md:px-8 py-3 border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 rounded-full hover:bg-muted text-muted-foreground transition-colors"
          >
            <span className="material-icons-round text-2xl">arrow_back</span>
          </button>
          <div className="flex-1 max-w-md">
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-muted-foreground">
                <span className="material-icons-round text-xl">search</span>
              </span>
              <input
                type="text"
                placeholder="Search customer..."
                className="w-full py-2 pl-10 pr-4 bg-muted border-none rounded-full text-sm focus:ring-2 focus:ring-ring text-foreground placeholder-muted-foreground"
              />
            </div>
          </div>
          <button className="w-9 h-9 rounded-full bg-muted overflow-hidden flex-shrink-0 border-2 border-card md:hidden">
            <span className="material-icons-round text-muted-foreground text-2xl">account_circle</span>
          </button>
        </div>
      </header>

      <main className="px-5 md:px-8 pt-6 pb-24 md:pb-8 max-w-7xl mx-auto">
        {/* Desktop: Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left Column - Profile + Vibe + Actions */}
          <div className="lg:col-span-1 space-y-6">
            {/* Profile Card */}
            <section className="bg-card rounded-xl p-5 shadow-sm border border-border relative overflow-hidden">
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
              <div className="flex flex-col items-center text-center relative z-10">
                <div className={cn(
                  'w-24 h-24 rounded-full p-1 bg-gradient-to-tr mb-3 shadow-lg',
                  temperatureColors[customer.temperature]
                )}>
                  <div className="w-full h-full rounded-full bg-card p-1">
                    {customer.avatar_url ? (
                      <img
                        src={customer.avatar_url}
                        alt={customer.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full rounded-full bg-muted flex items-center justify-center text-2xl font-bold text-muted-foreground">
                        {customer.name.split(' ').map(n => n[0]).join('')}
                      </div>
                    )}
                  </div>
                </div>
                <h1 className="text-xl font-bold text-foreground">{customer.name}</h1>
                <p className="text-sm text-muted-foreground mb-4">
                  {customer.occupation} {customer.company && `• ${customer.company}`}
                </p>

                {/* Relationship Temperature */}
                <div className="w-full bg-muted rounded-lg p-3 border border-border">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Relationship Temp</span>
                    <div className="flex items-center text-secondary text-sm font-bold">
                      {customer.close_probability}%
                      <span className="material-icons-round text-base ml-0.5">trending_up</span>
                    </div>
                  </div>
                  <div className="w-full bg-border rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-blue-400 to-primary h-2.5 rounded-full transition-all"
                      style={{ width: `${customer.close_probability}%` }}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Vibe Summary */}
            {customer.vibe_summary && (
              <section className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-4 border border-indigo-100 dark:border-indigo-800/50">
                <div className="flex items-start gap-3">
                  <span className="material-icons-round text-primary text-xl mt-0.5">psychology</span>
                  <div>
                    <h3 className="text-sm font-bold text-indigo-900 dark:text-indigo-100 mb-1">Vibe Summary</h3>
                    <p className="text-xs text-indigo-800 dark:text-indigo-200 leading-relaxed">
                      {customer.vibe_summary}
                    </p>
                    {customer.sensitive_points.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {customer.sensitive_points.map((point, idx) => (
                          <span key={idx} className="text-[10px] bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded">
                            ⚠️ {point}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* Agent Buttons */}
            <section className="grid grid-cols-3 gap-3">
              <button className="flex flex-col items-center justify-center p-4 bg-card rounded-xl border border-border shadow-sm hover:shadow-md hover:border-primary/50 transition-all group">
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-2 group-hover:bg-blue-200 dark:group-hover:bg-blue-900/50 transition-colors">
                  <span className="material-icons-round text-xl">lightbulb</span>
                </div>
                <span className="text-xs font-semibold text-foreground">Daily Tips</span>
              </button>
              <button className="flex flex-col items-center justify-center p-4 bg-card rounded-xl border border-border shadow-sm hover:shadow-md hover:border-primary/50 transition-all group">
                <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 dark:text-orange-400 mb-2 group-hover:bg-orange-200 dark:group-hover:bg-orange-900/50 transition-colors">
                  <span className="material-icons-round text-xl">question_answer</span>
                </div>
                <span className="text-xs font-semibold text-foreground">FAQ</span>
              </button>
              <button
                onClick={handleStartCall}
                className="flex flex-col items-center justify-center p-4 bg-gradient-to-br from-primary to-indigo-700 rounded-xl shadow-md hover:shadow-lg transition-all group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white mb-2">
                  <span className="material-icons-round text-xl">smart_toy</span>
                </div>
                <span className="text-xs font-bold text-white">Auto Seller</span>
              </button>
            </section>
          </div>

          {/* Right Column - Products + History */}
          <div className="lg:col-span-2 space-y-6">
            {/* Available Items */}
            {products.length > 0 && (
              <section>
                <div className="flex justify-between items-end mb-3">
                  <h2 className="text-lg font-bold text-foreground">Available Items</h2>
                  <div className="flex gap-2 text-muted-foreground">
                    <button className="p-1 hover:text-primary transition-colors">
                      <span className="material-icons-round text-lg">sort</span>
                    </button>
                    <button className="p-1 hover:text-primary transition-colors">
                      <span className="material-icons-round text-lg">filter_list</span>
                    </button>
                  </div>
                </div>
                {/* Mobile: horizontal scroll, Desktop: grid */}
                <div className="flex lg:grid lg:grid-cols-2 xl:grid-cols-3 overflow-x-auto lg:overflow-visible gap-4 pb-4 lg:pb-0 -mx-5 px-5 lg:mx-0 lg:px-0 no-scrollbar snap-x snap-mandatory lg:snap-none">
                  {products.map((product) => (
                    <div
                      key={product.id}
                      className="snap-center shrink-0 w-40 lg:w-auto bg-card rounded-xl shadow-sm border border-border overflow-hidden group cursor-pointer"
                      onClick={() => navigate(`/products/${product.id}`)}
                    >
                      <div className="h-24 lg:h-32 bg-muted relative">
                        {product.image_url && (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        )}
                        <div className="absolute top-2 right-2 bg-secondary text-secondary-foreground text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
                          {Math.round(80 + Math.random() * 18)}% Match
                        </div>
                      </div>
                      <div className="p-3">
                        <h3 className="text-sm font-semibold text-foreground truncate">{product.name}</h3>
                        <p className="text-xs text-muted-foreground mt-1">${product.price.toFixed(2)}</p>
                        <button className="mt-2 w-full py-1.5 text-xs font-medium text-primary bg-primary/10 rounded hover:bg-primary/20 transition-colors">
                          Recommend
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* History */}
            {customer.history.length > 0 && (
              <section>
                <h2 className="text-lg font-bold text-foreground mb-3">History</h2>
                <div className="bg-card rounded-xl shadow-sm border border-border p-4 space-y-4">
                  {customer.history.map((event, idx) => (
                    <div
                      key={event.id}
                      className={cn(
                        'relative pl-4 border-l-2',
                        idx === customer.history.length - 1 && customer.temperature === 'hot'
                          ? 'border-red-400'
                          : idx === 0
                          ? 'border-primary'
                          : 'border-muted'
                      )}
                    >
                      <div
                        className={cn(
                          'absolute -left-[5px] top-0 w-2.5 h-2.5 rounded-full ring-4 ring-card',
                          idx === customer.history.length - 1 && customer.temperature === 'hot'
                            ? 'bg-red-400'
                            : idx === 0
                            ? 'bg-primary'
                            : 'bg-muted-foreground'
                        )}
                      />
                      <p className="text-xs text-muted-foreground mb-1">
                        {new Date(event.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                      <p className={cn(
                        'text-sm font-medium',
                        idx === customer.history.length - 1 && customer.temperature === 'hot'
                          ? 'text-red-500'
                          : 'text-blue-500'
                      )}>
                        {event.description}
                      </p>
                      {event.notes && (
                        <p className="text-xs text-muted-foreground mt-1">{event.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
