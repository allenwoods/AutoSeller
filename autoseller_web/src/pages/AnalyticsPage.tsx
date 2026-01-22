import { useState, useEffect } from 'react';
import { Header } from '@/components/layout';
import api from '@/api/client';
import type { DashboardStats } from '@/types';
import { cn } from '@/lib/utils';

export function AnalyticsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDashboardStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header title="Analytics" showBack />
        <div className="flex items-center justify-center py-20">
          <span className="material-icons-round text-4xl text-muted-foreground animate-spin">sync</span>
        </div>
      </div>
    );
  }

  const metrics = [
    {
      label: 'Active Items',
      value: stats?.active_items || 0,
      icon: 'inventory_2',
      color: 'text-blue-500',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    },
    {
      label: 'Countries',
      value: stats?.countries || 0,
      icon: 'public',
      color: 'text-green-500',
      bgColor: 'bg-green-100 dark:bg-green-900/30',
    },
    {
      label: 'Total Products',
      value: stats?.total_products || 0,
      icon: 'shopping_bag',
      color: 'text-purple-500',
      bgColor: 'bg-purple-100 dark:bg-purple-900/30',
    },
    {
      label: 'Active Strategies',
      value: stats?.active_strategies || 0,
      icon: 'lightbulb',
      color: 'text-amber-500',
      bgColor: 'bg-amber-100 dark:bg-amber-900/30',
    },
  ];

  const performanceMetrics = [
    {
      label: 'Turn Rate',
      value: `${stats?.turn_rate || 0}%`,
      change: stats?.turn_rate_change ? `${stats.turn_rate_change > 0 ? '+' : ''}${stats.turn_rate_change}%` : null,
      trend: (stats?.turn_rate_change || 0) >= 0 ? 'up' : 'down',
    },
    {
      label: 'Positive Rating',
      value: `${stats?.positive_rating || 0}%`,
      change: null,
      trend: 'up',
    },
    {
      label: 'Service Calls',
      value: stats?.service_calls || 0,
      change: stats?.service_calls_change ? `${stats.service_calls_change}%` : null,
      trend: (stats?.service_calls_change || 0) >= 0 ? 'up' : 'down',
    },
  ];

  return (
    <div className="min-h-screen">
      <Header title="Analytics" showBack />

      <main className="px-4 md:px-8 pt-6 pb-24 md:pb-8 max-w-5xl mx-auto">
        {/* Overview Cards */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-foreground mb-4">Overview</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="bg-card rounded-xl p-4 shadow-sm border border-border"
              >
                <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center mb-3', metric.bgColor)}>
                  <span className={cn('material-icons-round', metric.color)}>{metric.icon}</span>
                </div>
                <p className="text-2xl font-bold text-foreground">{metric.value}</p>
                <p className="text-sm text-muted-foreground">{metric.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Performance Metrics */}
        <section className="mb-8">
          <h2 className="text-lg font-bold text-foreground mb-4">Performance</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {performanceMetrics.map((metric) => (
              <div
                key={metric.label}
                className="bg-card rounded-xl p-5 shadow-sm border border-border"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-muted-foreground">{metric.label}</p>
                  {metric.change && (
                    <div className={cn(
                      'flex items-center gap-1 text-xs font-medium',
                      metric.trend === 'up' ? 'text-green-500' : 'text-red-500'
                    )}>
                      <span className="material-icons-round text-sm">
                        {metric.trend === 'up' ? 'trending_up' : 'trending_down'}
                      </span>
                      {metric.change}
                    </div>
                  )}
                </div>
                <p className="text-3xl font-bold text-foreground">{metric.value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Placeholder for Charts */}
        <section>
          <h2 className="text-lg font-bold text-foreground mb-4">Trends</h2>
          <div className="bg-card rounded-xl p-8 shadow-sm border border-border">
            <div className="flex flex-col items-center justify-center text-center py-8">
              <span className="material-icons-round text-5xl text-muted-foreground mb-4">insights</span>
              <p className="text-muted-foreground mb-2">Detailed analytics coming soon</p>
              <p className="text-sm text-muted-foreground">Charts and trends will be available here</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
