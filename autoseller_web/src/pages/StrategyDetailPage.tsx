import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '@/api/client';
import type { Strategy, AutomationLevel, NodeType } from '@/types';
import { cn } from '@/lib/utils';

const healthConfig = (health: number) => {
  if (health >= 70) return { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', barColor: 'bg-green-500', label: 'Healthy' };
  if (health >= 50) return { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400', barColor: 'bg-yellow-500', label: 'Review' };
  return { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400', barColor: 'bg-red-500', label: 'Needs Optimization' };
};

const automationConfig: Record<AutomationLevel, { icon: string; color: string; label: string; description: string }> = {
  L2: { icon: 'pan_tool', color: 'text-blue-500', label: 'Assist Mode', description: 'Suggestions appear, manual confirmation required' },
  L3: { icon: 'smart_toy', color: 'text-purple-500', label: 'Auto-Pilot', description: 'Auto-send after 3s unless canceled' },
  L4: { icon: 'rocket_launch', color: 'text-red-500', label: 'Full AI', description: 'Instant auto-send, notification only' },
};

const nodeTypeConfig: Record<NodeType, { icon: string; color: string }> = {
  opening: { icon: 'play_circle', color: 'text-green-500' },
  question: { icon: 'help', color: 'text-blue-500' },
  script: { icon: 'description', color: 'text-purple-500' },
  closing: { icon: 'check_circle', color: 'text-orange-500' },
};

export function StrategyDetailPage() {
  const { strategyId } = useParams<{ strategyId: string }>();
  const navigate = useNavigate();
  const [strategy, setStrategy] = useState<Strategy | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!strategyId) return;

    setLoading(true);
    api.getStrategy(parseInt(strategyId))
      .then(setStrategy)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [strategyId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="material-icons-round text-4xl text-muted-foreground animate-spin">sync</span>
      </div>
    );
  }

  if (!strategy) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Strategy not found</p>
      </div>
    );
  }

  const health = healthConfig(strategy.health);
  const automation = automationConfig[strategy.automation_level];
  const roi = strategy.total_cost > 0 ? ((strategy.total_sell - strategy.total_cost) / strategy.total_cost * 100).toFixed(1) : 'N/A';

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
          <h1 className="flex-1 text-lg font-bold text-foreground truncate">{strategy.name}</h1>
          <button className="p-2 rounded-full hover:bg-muted text-muted-foreground transition-colors">
            <span className="material-icons-round text-xl">edit</span>
          </button>
        </div>
      </header>

      <main className="px-5 md:px-8 pt-6 pb-24 md:pb-8 max-w-7xl mx-auto">
        {/* Desktop: Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left Column - Overview, Metrics, Automation */}
          <div className="lg:col-span-1 space-y-6">
            {/* Overview Card */}
            <section className="bg-card rounded-xl p-5 shadow-sm border border-border">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold text-foreground">{strategy.name}</h2>
                  {strategy.description && (
                    <p className="text-sm text-muted-foreground mt-1">{strategy.description}</p>
                  )}
                </div>
                <span className={cn('text-xs font-medium px-2 py-1 rounded-md', health.bg, health.text)}>
                  {health.label}
                </span>
              </div>

              {/* Health Progress */}
              <div className="mb-4">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-muted-foreground">Strategy Effectiveness</span>
                  <span className="text-sm font-bold text-foreground">{strategy.health}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
                  <div
                    className={cn('h-2.5 rounded-full transition-all', health.barColor)}
                    style={{ width: `${strategy.health}%` }}
                  />
                </div>
              </div>

              {/* Persona Info */}
              {(strategy.persona_name || strategy.voice_type || strategy.tone) && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted rounded-lg px-3 py-2">
                  <span className="material-icons-round text-primary text-lg">record_voice_over</span>
                  <span>
                    {strategy.persona_name && <strong>{strategy.persona_name}</strong>}
                    {strategy.voice_type && ` - ${strategy.voice_type}`}
                    {strategy.tone && ` (${strategy.tone})`}
                  </span>
                </div>
              )}
            </section>

            {/* Performance Metrics */}
            <section className="bg-card rounded-xl p-4 shadow-sm border border-border">
              <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                <span className="material-icons-round text-primary text-lg">bar_chart</span>
                Performance Metrics
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted rounded-lg p-3">
                  <span className="text-xs text-muted-foreground">Total Sales</span>
                  <p className="text-lg font-bold text-green-500 mt-1">${strategy.total_sell.toLocaleString()}</p>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <span className="text-xs text-muted-foreground">Total Cost</span>
                  <p className="text-lg font-bold text-foreground mt-1">${strategy.total_cost.toLocaleString()}</p>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <span className="text-xs text-muted-foreground">ROI</span>
                  <p className={cn('text-lg font-bold mt-1', parseFloat(String(roi)) > 0 ? 'text-green-500' : 'text-foreground')}>
                    {roi}%
                  </p>
                </div>
                <div className="bg-muted rounded-lg p-3">
                  <span className="text-xs text-muted-foreground">Turn Rate</span>
                  <p className="text-lg font-bold text-foreground mt-1 flex items-center gap-1">
                    {strategy.turn_rate}%
                    <span className="material-icons-round text-green-500 text-sm">trending_up</span>
                  </p>
                </div>
                <div className="bg-muted rounded-lg p-3 col-span-2">
                  <span className="text-xs text-muted-foreground">Reach-out Count</span>
                  <p className="text-lg font-bold text-foreground mt-1">{strategy.reach_out_count.toLocaleString()} calls</p>
                </div>
              </div>
            </section>

            {/* Automation Level */}
            <section className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-4 border border-indigo-100 dark:border-indigo-800/50">
              <h3 className="text-sm font-bold text-indigo-900 dark:text-indigo-100 mb-3 flex items-center gap-2">
                <span className={cn('material-icons-round text-lg', automation.color)}>{automation.icon}</span>
                Automation Level: {strategy.automation_level}
              </h3>
              <p className="text-sm text-indigo-800 dark:text-indigo-200">
                <strong>{automation.label}</strong> - {automation.description}
              </p>
            </section>

            {/* Action Buttons */}
            <section className="grid grid-cols-2 gap-3">
              <button className="flex items-center justify-center gap-2 p-4 bg-card rounded-xl border border-border shadow-sm hover:shadow-md hover:border-primary/50 transition-all">
                <span className="material-icons-round text-primary text-xl">play_circle</span>
                <span className="font-semibold text-foreground text-sm">Run Strategy</span>
              </button>
              <button className="flex items-center justify-center gap-2 p-4 bg-gradient-to-br from-primary to-indigo-700 rounded-xl shadow-md hover:shadow-lg transition-all text-white">
                <span className="material-icons-round text-xl">science</span>
                <span className="font-semibold text-sm">New A/B Test</span>
              </button>
            </section>
          </div>

          {/* Right Column - A/B Test, Decision Tree, Profiles */}
          <div className="lg:col-span-2 space-y-6">
            {/* A/B Test Results */}
            {strategy.ab_test && (
              <section className="bg-card rounded-xl p-4 shadow-sm border border-border">
                <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <span className="material-icons-round text-primary text-lg">science</span>
                  A/B Test Results
                  <span className="text-xs text-muted-foreground ml-auto">
                    Confidence: {strategy.ab_test.confidence}%
                  </span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[strategy.ab_test.variant_a, strategy.ab_test.variant_b].map((variant, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        'rounded-lg p-3 border-2 transition-all',
                        variant.is_winner
                          ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                          : 'border-border bg-muted'
                      )}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-bold text-foreground">{variant.name}</span>
                        {variant.is_winner && (
                          <span className="material-icons-round text-green-500 text-sm">emoji_events</span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">{variant.description}</p>
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Conversion</span>
                          <span className="font-medium text-foreground">{variant.conversion_rate}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Response</span>
                          <span className="font-medium text-foreground">{variant.response_rate}%</span>
                        </div>
                        {variant.avg_call_duration && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Avg Duration</span>
                            <span className="font-medium text-foreground">{variant.avg_call_duration}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Decision Tree */}
            {strategy.decision_tree.length > 0 && (
              <section className="bg-card rounded-xl p-4 shadow-sm border border-border">
                <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <span className="material-icons-round text-primary text-lg">account_tree</span>
                  Decision Tree
                </h3>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                  {strategy.decision_tree.map((node) => (
                    <div key={node.id} className="bg-muted rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={cn('material-icons-round text-sm', nodeTypeConfig[node.node_type].color)}>
                          {nodeTypeConfig[node.node_type].icon}
                        </span>
                        <span className="text-xs font-medium text-muted-foreground uppercase">
                          {node.node_type}
                        </span>
                        {node.duration_hint && (
                          <span className="text-xs text-muted-foreground ml-auto">
                            {node.duration_hint}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-foreground">{node.text}</p>
                      {node.vibe_tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {node.vibe_tags.map((tag, i) => (
                            <span key={i} className="text-[10px] bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                      {node.conditions.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-border">
                          <span className="text-[10px] text-muted-foreground uppercase">Triggers:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {node.conditions.map((cond, i) => (
                              <span key={i} className="text-[10px] bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300 px-2 py-0.5 rounded">
                                "{cond.trigger_phrase}" → {cond.next_node_id}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Target Profiles */}
            {strategy.target_profiles.length > 0 && (
              <section>
                <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <span className="material-icons-round text-muted-foreground text-lg">people</span>
                  Target Profiles
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {strategy.target_profiles.map((profile, idx) => (
                    <div key={idx} className="bg-card rounded-xl p-4 shadow-sm border border-border text-center">
                      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-2">
                        <span className="material-icons-round text-primary text-2xl">
                          {profile.icon || 'person'}
                        </span>
                      </div>
                      <h4 className="font-bold text-foreground text-sm">{profile.name}</h4>
                      {profile.description && (
                        <p className="text-xs text-muted-foreground mt-1">{profile.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Linked Products */}
            {strategy.product_ids.length > 0 && (
              <section>
                <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <span className="material-icons-round text-muted-foreground text-lg">inventory_2</span>
                  Linked Products
                </h3>
                <div className="flex flex-wrap gap-2">
                  {strategy.product_ids.map((id) => (
                    <button
                      key={id}
                      onClick={() => navigate(`/products/${id}`)}
                      className="text-sm bg-muted hover:bg-primary/10 text-foreground px-3 py-2 rounded-lg transition-colors flex items-center gap-2"
                    >
                      <span className="material-icons-round text-sm text-primary">inventory_2</span>
                      Product {id}
                    </button>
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
