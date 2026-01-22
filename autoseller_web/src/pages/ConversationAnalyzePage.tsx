import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '@/api/client';
import type { Conversation, Customer } from '@/types';
import { cn } from '@/lib/utils';

const scoreColors: Record<string, string> = {
  amber: 'text-amber-500',
  orange: 'text-orange-500',
  red: 'text-red-500',
  green: 'text-green-500',
};

const scoreIcons: Record<string, string> = {
  warning: 'warning',
  mood_bad: 'mood_bad',
  trending_down: 'trending_down',
  trending_up: 'trending_up',
};

export function ConversationAnalyzePage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const navigate = useNavigate();

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!conversationId) return;

    setLoading(true);
    api.getConversation(parseInt(conversationId))
      .then(async (c) => {
        setConversation(c);
        const cust = await api.getCustomer(c.customer_id);
        setCustomer(cust);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [conversationId]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')} min`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="material-icons-round text-4xl text-muted-foreground animate-spin">sync</span>
      </div>
    );
  }

  if (!conversation || !customer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Conversation not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-50 flex items-center bg-background px-4 md:px-8 py-4 justify-between border-b border-border">
        <button
          onClick={() => navigate('/')}
          className="text-foreground flex size-12 shrink-0 items-center justify-center cursor-pointer hover:bg-muted rounded-full transition-colors"
        >
          <span className="material-icons-round">arrow_back</span>
        </button>
        <div className="flex flex-col items-center">
          <h2 className="text-foreground text-lg font-bold leading-tight tracking-tight">Call Review</h2>
          <p className="text-muted-foreground text-xs font-medium">Today, 10:23 AM</p>
        </div>
        <button className="text-foreground flex size-12 shrink-0 items-center justify-center cursor-pointer hover:bg-muted rounded-full transition-colors">
          <span className="material-icons-round">more_horiz</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pb-40 md:pb-32">
        <div className="max-w-5xl mx-auto">
          {/* Desktop: Two column layout */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8 p-4 md:px-8">
            {/* Left Column - Profile, Scores, Chart */}
            <div className="lg:col-span-3 space-y-6">
              {/* Profile Header */}
              <div className="flex items-center gap-4">
                <div
                  className="bg-center bg-no-repeat aspect-square bg-cover rounded-full h-16 w-16 shadow-inner border-2 border-card"
                  style={{ backgroundImage: `url(${customer.avatar_url || ''})` }}
                />
                <div className="flex flex-col justify-center flex-1">
                  <p className="text-foreground text-xl font-bold leading-tight">Call with {customer.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="bg-primary/20 text-primary text-xs font-bold px-2 py-0.5 rounded-full">Sales Demo</span>
                    <p className="text-muted-foreground text-sm font-normal">{formatDuration(conversation.duration_seconds)}</p>
                  </div>
                </div>
              </div>

              {/* Score Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {conversation.score_cards.map((card, idx) => (
                  <div key={idx} className="flex flex-col gap-3 rounded-xl p-4 bg-card border border-border shadow-sm">
                    <div className="flex items-center justify-between">
                      <p className="text-muted-foreground text-xs font-bold uppercase tracking-wider">{card.category}</p>
                      <span className={cn('material-icons-round text-lg', scoreColors[card.color || 'amber'])}>
                        {scoreIcons[card.icon || 'warning']}
                      </span>
                    </div>
                    <div>
                      <p className="text-foreground text-2xl font-bold leading-none">{card.score}%</p>
                      <p className={cn('text-xs font-medium mt-1', scoreColors[card.color || 'amber'])}>{card.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Emotion Flow Chart */}
              <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
                <div className="flex justify-between items-center mb-4">
                  <p className="text-foreground text-base font-bold leading-normal">Emotion Flow Curve</p>
                  <div className="flex items-center gap-1 bg-red-500/10 px-2 py-1 rounded text-red-600 dark:text-red-400">
                    <span className="material-icons-round text-[16px]">priority_high</span>
                    <span className="text-xs font-bold">Negative Trend</span>
                  </div>
                </div>
                <div className="relative w-full h-[160px]">
                  {/* SVG Chart */}
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 400 150" fill="none" preserveAspectRatio="none">
                    {/* Grid lines */}
                    <line x1="0" y1="37.5" x2="400" y2="37.5" stroke="#334155" strokeOpacity="0.2" strokeDasharray="4 4" />
                    <line x1="0" y1="75" x2="400" y2="75" stroke="#334155" strokeOpacity="0.2" strokeDasharray="4 4" />
                    <line x1="0" y1="112.5" x2="400" y2="112.5" stroke="#334155" strokeOpacity="0.2" strokeDasharray="4 4" />
                    {/* Gradient Area */}
                    <path
                      d="M0 60 C50 50, 80 40, 120 70 C160 100, 180 130, 220 135 C260 140, 300 100, 350 80 L400 70 V150 H0 Z"
                      fill="url(#chartGradient)"
                      opacity="0.4"
                    />
                    {/* Main Line */}
                    <path
                      d="M0 60 C50 50, 80 40, 120 70 C160 100, 180 130, 220 135 C260 140, 300 100, 350 80 L400 70"
                      stroke="hsl(var(--primary))"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    {/* Dark Moment Point */}
                    <circle cx="220" cy="135" r="5" fill="#EF4444" stroke="hsl(var(--card))" strokeWidth="2" />
                    {/* Gradients */}
                    <defs>
                      <linearGradient id="chartGradient" x1="200" y1="0" x2="200" y2="150" gradientUnits="userSpaceOnUse">
                        <stop stopColor="hsl(var(--primary))" stopOpacity="0.5" />
                        <stop offset="1" stopColor="hsl(var(--primary))" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                  </svg>
                  {/* Dark Moment Label */}
                  <div className="absolute top-[85%] left-[55%] -translate-x-1/2 bg-red-600 text-white text-[10px] px-2 py-0.5 rounded shadow-lg font-bold whitespace-nowrap">
                    04:12 Alert
                  </div>
                </div>
                <div className="flex justify-between mt-4 px-2">
                  <p className="text-muted-foreground text-xs font-bold uppercase tracking-wider">Opening</p>
                  <p className="text-muted-foreground text-xs font-bold uppercase tracking-wider">Mid-Call</p>
                  <p className="text-muted-foreground text-xs font-bold uppercase tracking-wider">Closing</p>
                </div>
              </div>
            </div>

            {/* Right Column - Critical Alert, AI Suggestions */}
            <div className="lg:col-span-2 space-y-6">
              {/* Critical Alert */}
              {conversation.critical_moments.length > 0 && (
                <section>
                  <h3 className="text-foreground text-lg font-bold leading-tight pb-3">Critical Alert</h3>
                  <div className="space-y-3">
                    {conversation.critical_moments.map((moment, idx) => (
                      <div key={idx} className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-xl p-4 flex gap-4 items-start">
                        <div className="bg-red-100 dark:bg-red-500/20 rounded-full p-2 text-red-600 dark:text-red-400 shrink-0">
                          <span className="material-icons-round">report_problem</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-center mb-1">
                            <p className="text-red-800 dark:text-red-200 text-xs font-bold uppercase tracking-wide">
                              Dark Moment • {moment.timestamp}
                            </p>
                          </div>
                          {moment.quote && <p className="text-foreground font-medium text-lg">"{moment.quote}"</p>}
                          <p className="text-muted-foreground text-sm mt-1">{moment.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* AI Suggestions */}
              {conversation.ai_suggestions.length > 0 && (
                <section>
                  <div className="flex justify-between items-end mb-3">
                    <h3 className="text-foreground text-lg font-bold leading-tight">AI Agent Suggestions</h3>
                    <span className="text-primary text-sm font-bold">{conversation.ai_suggestions.length} Actions</span>
                  </div>
                  <div className="space-y-3">
                    {conversation.ai_suggestions.map((suggestion) => (
                      <div key={suggestion.id} className="bg-card rounded-xl p-4 shadow-sm flex gap-4 items-center border border-border hover:border-primary/50 transition-colors cursor-pointer">
                        <div className="bg-primary/10 text-primary p-3 rounded-full shrink-0 flex items-center justify-center">
                          <span className="material-icons-round">{suggestion.icon || 'auto_fix_high'}</span>
                        </div>
                        <div className="flex-1">
                          <p className="text-foreground text-sm font-bold">{suggestion.title}</p>
                          <p className="text-muted-foreground text-xs mt-0.5">{suggestion.description}</p>
                        </div>
                        <div className="shrink-0">
                          <span className="material-icons-round text-muted-foreground">chevron_right</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border p-4 pb-8 md:pb-4 shadow-lg z-50">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-3">
          <button className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 md:py-3 text-primary-foreground font-bold text-base shadow-lg shadow-primary/30 hover:bg-primary/90 transition-all active:scale-[0.98]">
            <span className="material-icons-round">auto_fix_high</span>
            Apply to Strategy
          </button>
          <div className="flex gap-3">
            <button className="flex flex-1 md:flex-none items-center justify-center gap-2 rounded-xl bg-muted px-4 py-3 text-foreground font-bold text-sm hover:bg-muted/80 transition-colors">
              <span className="material-icons-round text-[20px]">play_circle</span>
              Replay
            </button>
            <button className="flex flex-1 md:flex-none items-center justify-center gap-2 rounded-xl bg-muted px-4 py-3 text-foreground font-bold text-sm hover:bg-muted/80 transition-colors">
              <span className="material-icons-round text-[20px]">ios_share</span>
              Share
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
