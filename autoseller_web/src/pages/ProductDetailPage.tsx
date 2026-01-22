import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '@/api/client';
import type { Product, Trend, Status, Frequency } from '@/types';
import { cn } from '@/lib/utils';

const trendConfig: Record<Trend, { icon: string; color: string; label: string }> = {
  up: { icon: 'trending_up', color: 'text-green-500', label: 'Rising' },
  down: { icon: 'trending_down', color: 'text-red-500', label: 'Declining' },
  stable: { icon: 'trending_flat', color: 'text-muted-foreground', label: 'Stable' },
};

const statusConfig: Record<Status, { color: string; bgColor: string; label: string }> = {
  good: { color: 'text-green-600 dark:text-green-400', bgColor: 'bg-green-100 dark:bg-green-900/30', label: 'Good' },
  average: { color: 'text-yellow-600 dark:text-yellow-400', bgColor: 'bg-yellow-100 dark:bg-yellow-900/30', label: 'Average' },
  poor: { color: 'text-red-600 dark:text-red-400', bgColor: 'bg-red-100 dark:bg-red-900/30', label: 'Poor' },
};

const frequencyConfig: Record<Frequency, { color: string; label: string }> = {
  high: { color: 'text-red-500', label: 'High' },
  medium: { color: 'text-yellow-500', label: 'Medium' },
  low: { color: 'text-green-500', label: 'Low' },
};

export function ProductDetailPage() {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!productId) return;

    setLoading(true);
    api.getProduct(parseInt(productId))
      .then(setProduct)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [productId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="material-icons-round text-4xl text-muted-foreground animate-spin">sync</span>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Product not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-card/90 backdrop-blur-md px-4 md:px-8 py-3 border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 rounded-full hover:bg-muted text-muted-foreground transition-colors"
          >
            <span className="material-icons-round text-2xl">arrow_back</span>
          </button>
          <h1 className="flex-1 text-lg font-bold text-foreground truncate">{product.name}</h1>
          <button className="p-2 rounded-full hover:bg-muted text-muted-foreground transition-colors">
            <span className="material-icons-round text-xl">edit</span>
          </button>
        </div>
      </header>

      <main className="px-5 md:px-8 pt-6 pb-24 md:pb-8 max-w-7xl mx-auto">
        {/* Desktop: Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left Column - Image & Basic Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* Product Image & Basic Info */}
            <section className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
              {product.image_url && (
                <div className="h-48 lg:h-64 bg-muted">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    {product.category && (
                      <span className="text-xs text-muted-foreground uppercase tracking-wide">{product.category}</span>
                    )}
                    <h2 className="text-xl font-bold text-foreground mt-1">{product.name}</h2>
                  </div>
                  <div className={cn('flex items-center gap-1 px-2 py-1 rounded-full', statusConfig[product.status].bgColor)}>
                    <span className={cn('text-xs font-medium', statusConfig[product.status].color)}>
                      {statusConfig[product.status].label}
                    </span>
                  </div>
                </div>

                {product.description && (
                  <p className="text-sm text-muted-foreground mt-2">{product.description}</p>
                )}

                <div className="flex items-center gap-3 mt-4">
                  <span className="text-2xl font-bold text-foreground">${product.price.toFixed(2)}</span>
                  {product.original_price && product.original_price > product.price && (
                    <span className="text-lg text-muted-foreground line-through">${product.original_price.toFixed(2)}</span>
                  )}
                  {product.stock !== undefined && (
                    <span className="ml-auto text-sm text-muted-foreground">
                      Stock: {product.stock}
                    </span>
                  )}
                </div>
              </div>
            </section>

            {/* Performance Metrics */}
            <section className="bg-card rounded-xl p-4 shadow-sm border border-border">
              <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                <span className="material-icons-round text-primary text-lg">analytics</span>
                Performance Metrics
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Revenue</span>
                    <span className={cn('material-icons-round text-sm', trendConfig[product.trend].color)}>
                      {trendConfig[product.trend].icon}
                    </span>
                  </div>
                  <p className="text-lg font-bold text-foreground mt-1">${product.revenue.toLocaleString()}</p>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <span className="text-xs text-muted-foreground">Turn Rate</span>
                  <p className="text-lg font-bold text-foreground mt-1">{product.turn_rate}%</p>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <span className="text-xs text-muted-foreground">Reach Out Count</span>
                  <p className="text-lg font-bold text-foreground mt-1">{product.reach_out_count}</p>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <span className="text-xs text-muted-foreground">Trend</span>
                  <p className={cn('text-lg font-bold mt-1', trendConfig[product.trend].color)}>
                    {trendConfig[product.trend].label}
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column - Scripts, Triggers, Competitors */}
          <div className="lg:col-span-2 space-y-6">
            {/* Pain Points */}
            {product.pain_points.length > 0 && (
              <section className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-4 border border-orange-100 dark:border-orange-800/50">
                <h3 className="text-sm font-bold text-orange-900 dark:text-orange-100 mb-3 flex items-center gap-2">
                  <span className="material-icons-round text-orange-500 text-lg">warning</span>
                  Pain Points
                </h3>
                <div className="flex flex-wrap gap-2">
                  {product.pain_points.map((point, idx) => (
                    <span
                      key={idx}
                      className="text-xs bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 px-3 py-1.5 rounded-full"
                    >
                      {point}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Vibe Scripts */}
            {product.vibe_scripts.length > 0 && (
              <section className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4 border border-purple-100 dark:border-purple-800/50">
                <h3 className="text-sm font-bold text-purple-900 dark:text-purple-100 mb-3 flex items-center gap-2">
                  <span className="material-icons-round text-purple-500 text-lg">campaign</span>
                  Vibe Scripts
                </h3>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                  {product.vibe_scripts.map((script, idx) => (
                    <div key={idx} className="bg-white dark:bg-purple-900/30 rounded-lg p-3 border border-purple-100 dark:border-purple-800/30">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-medium text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/50 px-2 py-0.5 rounded">
                          {script.vibe_type}
                        </span>
                        {script.energy_level && (
                          <span className="text-xs text-muted-foreground">
                            Energy: {script.energy_level}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-purple-800 dark:text-purple-200">{script.script}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* RAG Triggers */}
            {product.rag_triggers.length > 0 && (
              <section className="bg-cyan-50 dark:bg-cyan-900/20 rounded-xl p-4 border border-cyan-100 dark:border-cyan-800/50">
                <h3 className="text-sm font-bold text-cyan-900 dark:text-cyan-100 mb-3 flex items-center gap-2">
                  <span className="material-icons-round text-cyan-500 text-lg">bolt</span>
                  RAG Triggers (Sub-1s Cues)
                </h3>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                  {product.rag_triggers.map((trigger) => (
                    <div key={trigger.id} className="bg-white dark:bg-cyan-900/30 rounded-lg p-3 border border-cyan-100 dark:border-cyan-800/30">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex flex-wrap gap-1">
                          {trigger.keywords.map((keyword, idx) => (
                            <span key={idx} className="text-xs font-medium text-cyan-700 dark:text-cyan-300 bg-cyan-100 dark:bg-cyan-900/50 px-2 py-0.5 rounded">
                              {keyword}
                            </span>
                          ))}
                        </div>
                        <span className={cn('text-xs font-medium', frequencyConfig[trigger.frequency].color)}>
                          {frequencyConfig[trigger.frequency].label}
                        </span>
                      </div>
                      <p className="text-sm text-cyan-800 dark:text-cyan-200">{trigger.response}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Competitors */}
            {product.competitors.length > 0 && (
              <section>
                <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <span className="material-icons-round text-muted-foreground text-lg">groups</span>
                  Competitors
                </h3>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                  {product.competitors.map((competitor, idx) => (
                    <div key={idx} className="bg-card rounded-xl p-4 shadow-sm border border-border">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-bold text-foreground">{competitor.name}</h4>
                        {competitor.price && (
                          <span className="text-sm font-medium text-muted-foreground">${competitor.price}</span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {competitor.strengths.length > 0 && (
                          <div>
                            <span className="text-xs text-green-600 dark:text-green-400 font-medium">Strengths</span>
                            <ul className="mt-1 space-y-1">
                              {competitor.strengths.map((s, i) => (
                                <li key={i} className="text-xs text-muted-foreground flex items-start gap-1">
                                  <span className="material-icons-round text-green-500 text-xs mt-0.5">add</span>
                                  {s}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {competitor.weaknesses.length > 0 && (
                          <div>
                            <span className="text-xs text-red-600 dark:text-red-400 font-medium">Weaknesses</span>
                            <ul className="mt-1 space-y-1">
                              {competitor.weaknesses.map((w, i) => (
                                <li key={i} className="text-xs text-muted-foreground flex items-start gap-1">
                                  <span className="material-icons-round text-red-500 text-xs mt-0.5">remove</span>
                                  {w}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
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
