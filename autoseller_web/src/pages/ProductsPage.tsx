import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout';
import api from '@/api/client';
import type { Product, Trend } from '@/types';
import { cn } from '@/lib/utils';

const trendIcons: Record<Trend, { icon: string; color: string }> = {
  up: { icon: 'trending_up', color: 'text-green-500' },
  down: { icon: 'trending_down', color: 'text-red-500' },
  stable: { icon: 'trending_flat', color: 'text-muted-foreground' },
};

export function ProductsPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search] = useState('');

  useEffect(() => {
    setLoading(true);
    api.getProducts({ search: search || undefined })
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [search]);

  return (
    <div className="min-h-screen">
      <Header />

      <main className="px-4 md:px-8 pt-4 pb-24 md:pb-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl md:text-2xl font-bold text-foreground">Products</h1>
          <span className="text-sm text-muted-foreground">{products.length} items</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <span className="material-icons-round text-4xl text-muted-foreground animate-spin">sync</span>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <span className="material-icons-round text-4xl mb-2 block">inventory_2</span>
            <p>No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {products.map((product) => (
              <div
                key={product.id}
                onClick={() => navigate(`/products/${product.id}`)}
                className="bg-card rounded-xl p-4 shadow-sm border border-border cursor-pointer hover:border-primary/50 transition-all"
              >
                <div className="flex gap-4">
                  <div className="w-20 h-20 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                    {product.image_url && (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs text-muted-foreground">{product.category}</span>
                        <h3 className="font-bold text-foreground">{product.name}</h3>
                      </div>
                      <span className={cn('material-icons-round', trendIcons[product.trend].color)}>
                        {trendIcons[product.trend].icon}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-bold text-foreground">${product.price}</span>
                      {product.original_price && product.original_price > product.price && (
                        <span className="text-sm text-muted-foreground line-through">${product.original_price}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span>Revenue: ${product.revenue.toLocaleString()}</span>
                      <span>Turn Rate: {product.turn_rate}%</span>
                    </div>
                    {product.pain_points.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {product.pain_points.slice(0, 2).map((point, idx) => (
                          <span key={idx} className="text-[10px] bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded">
                            {point}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* FAB */}
      <button className="fixed right-4 bottom-20 md:bottom-8 md:right-8 shadow-lg shadow-primary/40 bg-primary text-primary-foreground p-4 rounded-full z-20 hover:scale-105 transition active:scale-95 flex items-center justify-center">
        <span className="material-icons-round text-2xl">add</span>
      </button>
    </div>
  );
}
