import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout';
import api from '@/api/client';
import type { Strategy } from '@/types';
import { cn } from '@/lib/utils';

const healthColors = (health: number) => {
  if (health >= 70) return { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', label: 'Healthy' };
  if (health >= 50) return { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400', label: 'Review' };
  return { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400', label: 'Needs Optimization' };
};

export function StrategiesPage() {
  const navigate = useNavigate();
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getStrategies({ is_active: true })
      .then(setStrategies)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen">
      <Header />

      <main className="px-4 md:px-8 pt-4 pb-24 md:pb-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl md:text-2xl font-bold text-foreground">Strategies</h1>
          <span className="text-sm text-muted-foreground">{strategies.length} active</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <span className="material-icons-round text-4xl text-muted-foreground animate-spin">sync</span>
          </div>
        ) : strategies.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <span className="material-icons-round text-4xl mb-2 block">lightbulb</span>
            <p>No strategies found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {strategies.map((strategy) => {
              const health = healthColors(strategy.health);
              return (
                <div
                  key={strategy.id}
                  onClick={() => navigate(`/strategies/${strategy.id}`)}
                  className="bg-card rounded-xl p-4 shadow-sm border border-border cursor-pointer hover:border-primary/50 transition-all"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="material-icons-round text-primary">trending_up</span>
                      <h3 className="font-bold text-foreground">{strategy.name}</h3>
                    </div>
                    <span className={cn('text-xs font-medium px-2 py-1 rounded-md', health.bg, health.text)}>
                      {health.label}
                    </span>
                  </div>

                  {strategy.description && (
                    <p className="text-sm text-muted-foreground mb-3">{strategy.description}</p>
                  )}

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Total Sell</p>
                      <p className="font-bold text-foreground">${strategy.total_sell.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Cost</p>
                      <p className="font-bold text-foreground">${strategy.total_cost.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Reach-out</p>
                      <p className="font-bold text-foreground">{strategy.reach_out_count.toLocaleString()} calls</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Turn Rate</p>
                      <p className="font-bold text-foreground flex items-center gap-1">
                        {strategy.turn_rate}%
                        <span className="material-icons-round text-green-500 text-sm">trending_up</span>
                      </p>
                    </div>
                  </div>

                  {/* Health Progress Bar */}
                  <div className="mt-4">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-muted-foreground">Strategy Effectiveness</span>
                      <span className="text-xs font-bold text-foreground">{strategy.health}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                      <div
                        className={cn(
                          'h-2 rounded-full transition-all',
                          strategy.health >= 70 ? 'bg-green-500' : strategy.health >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                        )}
                        style={{ width: `${strategy.health}%` }}
                      />
                    </div>
                  </div>

                  {/* A/B Test hint */}
                  {strategy.ab_test && (
                    <div className="mt-3 text-xs text-muted-foreground">
                      A/B Test: {strategy.ab_test.variant_a.is_winner ? strategy.ab_test.variant_a.name : strategy.ab_test.variant_b.name} winning with {Math.max(strategy.ab_test.variant_a.conversion_rate, strategy.ab_test.variant_b.conversion_rate)}% conversion
                    </div>
                  )}

                  {/* Linked Products */}
                  {strategy.product_ids.length > 0 && (
                    <div className="mt-3 flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-muted-foreground">Linked Items:</span>
                      {strategy.product_ids.slice(0, 3).map((id) => (
                        <span key={id} className="text-xs bg-muted px-2 py-0.5 rounded">
                          Product {id}
                        </span>
                      ))}
                      {strategy.product_ids.length > 3 && (
                        <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                          +{strategy.product_ids.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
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
