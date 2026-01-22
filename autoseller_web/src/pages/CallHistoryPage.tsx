import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout';
import api from '@/api/client';
import type { Conversation, Customer } from '@/types';
import { cn } from '@/lib/utils';

const stageConfig: Record<string, { label: string; color: string; bgColor: string }> = {
  preparation: { label: 'Preparing', color: 'text-blue-600', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
  ongoing: { label: 'In Progress', color: 'text-yellow-600', bgColor: 'bg-yellow-100 dark:bg-yellow-900/30' },
  analyze: { label: 'Completed', color: 'text-green-600', bgColor: 'bg-green-100 dark:bg-green-900/30' },
};

export function CallHistoryPage() {
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [customers, setCustomers] = useState<Record<number, Customer>>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'completed' | 'ongoing'>('all');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getConversations(),
      api.getCustomers(),
    ])
      .then(([convs, custs]) => {
        setConversations(convs);
        const custMap: Record<number, Customer> = {};
        custs.forEach(c => { custMap[c.id] = c; });
        setCustomers(custMap);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return 'Not started';
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  const filteredConversations = conversations.filter(conv => {
    if (filter === 'completed') return conv.stage === 'analyze';
    if (filter === 'ongoing') return conv.stage === 'ongoing' || conv.stage === 'preparation';
    return true;
  });

  const handleConversationClick = (conv: Conversation) => {
    if (conv.stage === 'analyze') {
      navigate(`/conversation/analyze/${conv.id}`);
    } else if (conv.stage === 'ongoing') {
      navigate(`/conversation/ongoing/${conv.id}`);
    } else {
      navigate(`/conversation/prepare/${conv.customer_id}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header title="Call History" showBack />
        <div className="flex items-center justify-center py-20">
          <span className="material-icons-round text-4xl text-muted-foreground animate-spin">sync</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header title="Call History" showBack />

      <main className="px-4 md:px-8 pt-4 pb-24 md:pb-8 max-w-5xl mx-auto">
        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          {(['all', 'completed', 'ongoing'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                filter === f
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              )}
            >
              {f === 'all' ? 'All' : f === 'completed' ? 'Completed' : 'In Progress'}
            </button>
          ))}
        </div>

        {/* Conversations List */}
        {filteredConversations.length === 0 ? (
          <div className="text-center py-12">
            <span className="material-icons-round text-5xl text-muted-foreground mb-4">phone_disabled</span>
            <p className="text-muted-foreground">No calls found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredConversations.map((conv) => {
              const customer = customers[conv.customer_id];
              const stage = stageConfig[conv.stage] || stageConfig.preparation;

              return (
                <button
                  key={conv.id}
                  onClick={() => handleConversationClick(conv)}
                  className="w-full bg-card rounded-xl p-4 shadow-sm border border-border flex items-center gap-4 hover:border-primary/50 transition-all text-left"
                >
                  {/* Avatar */}
                  <div className="relative">
                    {customer?.avatar_url ? (
                      <img
                        src={customer.avatar_url}
                        alt={customer.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-lg font-bold text-muted-foreground">
                        {customer?.name?.split(' ').map(n => n[0]).join('') || '?'}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-foreground truncate">
                        {customer?.name || 'Unknown Customer'}
                      </p>
                      <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', stage.bgColor, stage.color)}>
                        {stage.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <span className="material-icons-round text-sm">schedule</span>
                        {formatDuration(conv.duration_seconds)}
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="material-icons-round text-sm">calendar_today</span>
                        {formatDate(conv.started_at)}
                      </span>
                    </div>
                  </div>

                  {/* Score (if completed) */}
                  {conv.stage === 'analyze' && conv.score_cards.length > 0 && (
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Avg Score</p>
                      <p className="text-lg font-bold text-primary">
                        {Math.round(conv.score_cards.reduce((sum, s) => sum + s.score, 0) / conv.score_cards.length)}%
                      </p>
                    </div>
                  )}

                  <span className="material-icons-round text-muted-foreground">chevron_right</span>
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
