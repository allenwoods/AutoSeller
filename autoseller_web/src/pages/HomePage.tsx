import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout';
import api from '@/api/client';
import type { DailyBriefing, DashboardStats, SmartAction, IntentAnalysisResponse } from '@/types';

export function HomePage() {
  const navigate = useNavigate();
  const [briefing, setBriefing] = useState<DailyBriefing | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [actions, setActions] = useState<SmartAction[]>([]);
  const [intent, setIntent] = useState('');
  const [intentAnalysis, setIntentAnalysis] = useState<IntentAnalysisResponse | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    Promise.all([
      api.getDailyBriefing(),
      api.getDashboardStats(),
      api.getSmartActions(),
    ]).then(([b, s, a]) => {
      setBriefing(b);
      setStats(s);
      setActions(a);
    }).catch(console.error);
  }, []);

  const handleActionClick = (action: SmartAction) => {
    if (action.customer_id) {
      navigate(`/customers/${action.customer_id}`);
    }
  };

  const handleIntentSubmit = async () => {
    if (!intent.trim()) return;

    setIsAnalyzing(true);
    try {
      const analysis = await api.analyzeIntent(intent);
      setIntentAnalysis(analysis);
    } catch (error) {
      console.error('Failed to analyze intent:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.shiftKey) {
      e.preventDefault();
      handleIntentSubmit();
    }
  };

  const handleStartConversation = (customerId: number) => {
    // Navigate to customer detail with intent to start conversation
    navigate(`/customers/${customerId}`, {
      state: {
        fromIntent: true,
        recommendedProducts: intentAnalysis?.recommended_products,
        recommendedStrategy: intentAnalysis?.recommended_strategies?.[0],
      }
    });
  };

  return (
    <div className="min-h-screen">
      <Header showSettings />

      <div className="px-5 md:px-8 pt-6 pb-8 max-w-7xl mx-auto">
        {/* Desktop: Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Left Column - Intent + Briefing */}
          <div className="lg:col-span-2 space-y-6">
            {/* Intent Input Section */}
            <section>
              <h1 className="text-2xl md:text-3xl font-bold mb-4 text-foreground leading-tight">
                What do you want to <span className="text-primary">sell?</span>
              </h1>
              <div className="bg-card rounded-2xl p-4 shadow-sm border border-border relative group focus-within:ring-2 focus-within:ring-ring/20 focus-within:border-primary">
                <textarea
                  value={intent}
                  onChange={(e) => setIntent(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Who to sell? Why people buy? How much will they pay?"
                  className="w-full bg-transparent border-none p-0 text-base resize-none focus:ring-0 min-h-[100px] lg:min-h-[120px] text-foreground placeholder-muted-foreground mb-12"
                />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between border-t border-border pt-3">
                  <div className="flex items-center space-x-1">
                    <button className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-primary transition-colors">
                      <span className="material-icons-round text-xl">attach_file</span>
                    </button>
                    <button className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-primary transition-colors">
                      <span className="material-icons-round text-xl">image</span>
                    </button>
                    <button className="p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-primary transition-colors">
                      <span className="material-icons-round text-xl">link</span>
                    </button>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-medium text-muted-foreground hidden sm:inline-block">shift + enter</span>
                    <button
                      onClick={handleIntentSubmit}
                      disabled={isAnalyzing || !intent.trim()}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground p-2 rounded-xl shadow-lg transition-transform active:scale-95 flex items-center justify-center w-10 h-10 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className={`material-icons-round text-xl ${isAnalyzing ? 'animate-spin' : ''}`}>
                        {isAnalyzing ? 'sync' : 'send'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <button className="flex items-center space-x-1.5 px-3 py-1.5 bg-card border border-border rounded-lg text-xs font-medium text-foreground shadow-sm hover:border-primary transition-colors">
                  <span className="material-icons-round text-sm text-primary">psychology</span>
                  <span>Deep research</span>
                </button>
                <button className="flex items-center space-x-1.5 px-3 py-1.5 bg-card border border-border rounded-lg text-xs font-medium text-foreground shadow-sm hover:border-primary transition-colors">
                  <span className="material-icons-round text-sm text-secondary">auto_graph</span>
                  <span>Auto-Optimize</span>
                </button>
              </div>

              {/* Intent Analysis Results */}
              {intentAnalysis && (
                <div className="mt-4 bg-card rounded-2xl p-4 shadow-sm border border-border space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                      <span className="material-icons-round text-primary text-lg">smart_toy</span>
                      AI Analysis
                    </h3>
                    <button
                      onClick={() => setIntentAnalysis(null)}
                      className="p-1 rounded-full hover:bg-muted transition"
                    >
                      <span className="material-icons-round text-muted-foreground text-sm">close</span>
                    </button>
                  </div>

                  {/* Summary */}
                  <p className="text-sm text-muted-foreground">{intentAnalysis.suggested_approach}</p>

                  {/* Key Insights */}
                  {intentAnalysis.key_insights.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Key Insights</h4>
                      <div className="flex flex-wrap gap-2">
                        {intentAnalysis.key_insights.map((insight, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-lg"
                          >
                            {insight}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recommended Customers */}
                  {intentAnalysis.recommended_customers.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                        Recommended Customers ({intentAnalysis.recommended_customers.length})
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {intentAnalysis.recommended_customers.slice(0, 3).map((customerId) => (
                          <button
                            key={customerId}
                            onClick={() => handleStartConversation(customerId)}
                            className="flex items-center gap-2 bg-muted hover:bg-muted/80 px-3 py-2 rounded-lg transition group"
                          >
                            <span className="material-icons-round text-primary text-sm">person</span>
                            <span className="text-xs font-medium text-foreground">Customer #{customerId}</span>
                            <span className="material-icons-round text-muted-foreground group-hover:text-primary text-sm">arrow_forward</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quick Action */}
                  <button
                    onClick={() => {
                      if (intentAnalysis.recommended_customers.length > 0) {
                        handleStartConversation(intentAnalysis.recommended_customers[0]);
                      }
                    }}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-2.5 px-4 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition"
                  >
                    <span className="material-icons-round text-lg">call</span>
                    Start Selling Now
                  </button>
                </div>
              )}
            </section>

            {/* Daily Briefing */}
            {briefing && (
              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-bold text-foreground">Daily Briefing</h2>
                  <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-md">New Insights</span>
                </div>
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-10 -mt-10 blur-xl"></div>
                  <div className="relative z-10">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                        <span className="material-icons-round text-xl">tips_and_updates</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm opacity-90">Hot Lead Opportunity</h3>
                        <p className="text-xs text-indigo-100 mt-1">
                          {briefing.hot_leads_count} customers in the "{briefing.segment}" segment are showing high engagement. Try the "{briefing.recommended_strategy}" strategy.
                        </p>
                      </div>
                    </div>
                    <div className="h-px bg-white/20 my-3"></div>
                    <div className="flex items-center justify-between text-xs font-medium text-indigo-100">
                      <span>Communication Style Tip: {briefing.communication_tip}</span>
                      <button className="flex items-center gap-1 hover:text-white transition-colors">
                        View Full Brief <span className="material-icons-round text-sm">arrow_forward</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Dashboard Stats - Desktop: inline, Mobile: below */}
            {stats && (
              <section className="lg:hidden">
                <h2 className="text-lg font-bold text-foreground mb-4">Dashboard</h2>
                <DashboardStatsGrid stats={stats} />
              </section>
            )}
          </div>

          {/* Right Column - Smart Actions + Stats (Desktop only) */}
          <div className="space-y-6">
            {/* Smart Actions */}
            {actions.length > 0 && (
              <section>
                <h2 className="text-lg font-bold text-foreground mb-4">Smart Actions</h2>
                <div className="grid grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
                  {actions.map((action) => (
                    <button
                      key={action.id}
                      onClick={() => handleActionClick(action)}
                      className="bg-card p-4 rounded-xl shadow-sm border border-border hover:border-primary/50 transition-all text-left"
                    >
                      <span className="material-icons-round text-primary text-2xl mb-2 block">{action.icon}</span>
                      <p className="text-sm font-semibold text-foreground">{action.title}</p>
                      <p className="text-xs text-muted-foreground">{action.subtitle}</p>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Dashboard Stats - Desktop only in sidebar */}
            {stats && (
              <section className="hidden lg:block">
                <h2 className="text-lg font-bold text-foreground mb-4">Dashboard</h2>
                <DashboardStatsGrid stats={stats} />
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Extracted component for reusability
function DashboardStatsGrid({ stats }: { stats: DashboardStats }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {/* Active Items & Countries */}
      <div className="col-span-2 bg-card p-5 rounded-2xl shadow-sm border border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-500/10 rounded-xl text-blue-600">
            <span className="material-icons-round text-2xl">inventory_2</span>
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{stats.active_items}</p>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Active Items</p>
          </div>
        </div>
        <div className="h-10 w-px bg-border"></div>
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-500/10 rounded-xl text-purple-600">
            <span className="material-icons-round text-2xl">public</span>
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground">{stats.countries}</p>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Countries</p>
          </div>
        </div>
      </div>

      {/* Turn Rate */}
      <div className="bg-card p-4 rounded-2xl shadow-sm border border-border flex flex-col justify-between">
        <div className="flex justify-between items-start mb-2">
          <p className="text-xs font-medium text-muted-foreground">Turn Rate</p>
          <span className="material-icons-round text-green-500 text-sm bg-green-500/10 rounded-full p-0.5">trending_up</span>
        </div>
        <div>
          <h3 className="text-2xl font-bold text-foreground">{stats.turn_rate}%</h3>
          <p className="text-[10px] text-green-500 font-medium mt-1">+{stats.turn_rate_change}% this week</p>
        </div>
      </div>

      {/* Positive Rating */}
      <div className="bg-card p-4 rounded-2xl shadow-sm border border-border flex flex-col justify-between">
        <div className="flex justify-between items-start mb-2">
          <p className="text-xs font-medium text-muted-foreground">Positive Rating</p>
          <span className="material-icons-round text-green-500 text-sm bg-green-500/10 rounded-full p-0.5">trending_up</span>
        </div>
        <div>
          <h3 className="text-2xl font-bold text-foreground">{stats.positive_rating}%</h3>
          <p className="text-[10px] text-green-500 font-medium mt-1">Excellent feedback</p>
        </div>
      </div>

      {/* Service Calls */}
      <div className="col-span-2 bg-card p-4 rounded-2xl shadow-sm border border-border flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1">Service Calls</p>
          <h3 className="text-2xl font-bold text-foreground">{stats.service_calls}</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-destructive bg-destructive/10 px-2 py-1 rounded-lg flex items-center gap-1">
            <span className="material-icons-round text-sm">trending_down</span>
            <span>{stats.service_calls_change}%</span>
          </span>
        </div>
      </div>
    </div>
  );
}
