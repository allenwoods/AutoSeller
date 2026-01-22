import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '@/api/client';
import type { Customer, Product, Strategy, AutomationLevel, AutomationLevelConfig, ChecklistItem } from '@/types';
import { cn } from '@/lib/utils';

export function ConversationPreparePage() {
  const { customerId } = useParams<{ customerId: string }>();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [, setStrategies] = useState<Strategy[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<number[]>([]);
  const [selectedStrategy, setSelectedStrategy] = useState<Strategy | null>(null);
  const [automationLevel, setAutomationLevel] = useState<AutomationLevel>('L3');
  const [automationLevels, setAutomationLevels] = useState<AutomationLevelConfig[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!customerId) return;

    setLoading(true);
    Promise.all([
      api.getCustomer(parseInt(customerId)),
      api.getProducts(),
      api.getStrategies({ is_active: true }),
      api.getAutomationLevels(),
    ])
      .then(async ([c, p, s, levels]) => {
        setCustomer(c);
        setProducts(p);
        setStrategies(s);
        setAutomationLevels(levels);
        // Pre-select products customer is interested in
        setSelectedProducts(c.product_ids);
        // Select first strategy by default
        if (s.length > 0) setSelectedStrategy(s[0]);

        // Create a conversation to get the checklist
        const conversation = await api.createConversation({
          customer_id: c.id,
          strategy_id: s.length > 0 ? s[0].id : undefined,
          product_ids: c.product_ids,
        });
        setConversationId(conversation.id);
        setChecklist(conversation.checklist);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [customerId]);

  const toggleProduct = (productId: number) => {
    setSelectedProducts((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const toggleChecklist = (id: number) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, is_completed: !item.is_completed } : item
      )
    );
  };

  const handleStartCall = async () => {
    if (!customer || !conversationId) return;

    try {
      await api.startCall(conversationId);
      navigate(`/conversation/ongoing/${conversationId}`);
    } catch (error) {
      console.error('Failed to start call:', error);
    }
  };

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

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border px-4 md:px-8 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-2 rounded-full hover:bg-muted text-muted-foreground transition-colors"
          >
            <span className="material-icons-round">arrow_back</span>
          </button>
          <h1 className="font-bold text-lg text-foreground">Call Preparation</h1>
          <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shadow-lg ring-2 ring-card">
            AS
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar px-4 md:px-8 py-5 pb-32 md:pb-24 max-w-5xl mx-auto w-full">
        {/* Desktop: Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
          {/* Left Column - Customer, AI Insight, Products */}
          <div className="lg:col-span-3 space-y-5">
            {/* Customer Brief */}
            <section className="bg-card rounded-xl p-4 shadow-sm border border-border">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    {customer.avatar_url ? (
                      <img
                        src={customer.avatar_url}
                        alt={customer.name}
                        className="w-12 h-12 rounded-full object-cover border-2 border-card shadow-sm"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center text-lg font-bold text-muted-foreground">
                        {customer.name.split(' ').map(n => n[0]).join('')}
                      </div>
                    )}
                    <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-card"></div>
                  </div>
                  <div>
                    <h2 className="font-bold text-foreground">{customer.name}</h2>
                    <p className="text-xs text-muted-foreground">{customer.occupation} at {customer.company}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Opportunity</span>
                  <p className="text-sm font-semibold text-primary">Enterprise Plan</p>
                </div>
              </div>
              <div className="h-px bg-border my-3"></div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Deal Value</span>
                <span className="font-mono font-bold text-foreground">${customer.deal_value?.toLocaleString()}</span>
              </div>
            </section>

            {/* AI Insight */}
            {customer.sensitive_points.length > 0 && (
              <section className="bg-orange-50 dark:bg-orange-900/20 border-l-4 border-orange-500 rounded-r-xl p-4 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <span className="material-icons-round text-6xl text-orange-500">warning</span>
                </div>
                <div className="relative z-10">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="material-icons-round text-orange-600 dark:text-orange-400 text-sm">smart_toy</span>
                    <h3 className="font-bold text-orange-800 dark:text-orange-300 text-sm uppercase tracking-wide">AI Insight</h3>
                  </div>
                  <p className="text-foreground text-sm leading-relaxed font-medium">
                    "{customer.vibe_summary}"
                  </p>
                  <div className="mt-3 flex items-start space-x-2">
                    <span className="material-icons-round text-green-600 dark:text-green-400 text-lg">lightbulb</span>
                    <p className="text-sm text-muted-foreground">
                      <span className="font-semibold text-green-700 dark:text-green-400">Recommendation:</span>{' '}
                      Switch to <span className="text-primary font-bold">Female Voice</span> (Empathetic Persona).
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Products to Sell */}
            <section>
              <div className="flex justify-between items-end mb-3 px-1">
                <h3 className="font-bold text-foreground text-sm uppercase tracking-wide opacity-70">Products to Sell</h3>
                <span className="text-[10px] font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                  {selectedProducts.length} Selected
                </span>
              </div>
              <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-3 gap-3">
                {products.map((product) => {
                  const isSelected = selectedProducts.includes(product.id);
                  return (
                    <button
                      key={product.id}
                      onClick={() => toggleProduct(product.id)}
                      className={cn(
                        'bg-card rounded-xl p-2 border-2 shadow-sm relative group transition-all',
                        isSelected ? 'border-primary shadow-md' : 'border-border hover:border-primary/50 opacity-80 hover:opacity-100'
                      )}
                    >
                      {isSelected && (
                        <div className="absolute -top-1.5 -right-1.5 bg-primary text-primary-foreground rounded-full p-0.5 shadow-sm z-10">
                          <span className="material-icons-round text-xs font-bold">check</span>
                        </div>
                      )}
                      <div className={cn(
                        'aspect-square rounded-lg bg-muted mb-2 overflow-hidden relative',
                        !isSelected && 'grayscale-[20%]'
                      )}>
                        {product.image_url && (
                          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-bold text-foreground truncate">{product.name}</p>
                        <p className="text-[10px] text-muted-foreground">${product.price}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Column - Strategy, Automation, Checklist */}
          <div className="lg:col-span-2 space-y-5">
            {/* Current Strategy */}
            {selectedStrategy && (
              <section className="bg-card rounded-xl p-5 shadow-sm border border-border">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-foreground flex items-center gap-2">
                    <span className="material-icons-round text-primary text-base">strategy</span>
                    Current Strategy
                  </h3>
                  <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-md font-medium">
                    {selectedStrategy.turn_rate}% Conversion
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted border border-border">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center text-purple-600 dark:text-purple-300">
                      <span className="material-icons-round">record_voice_over</span>
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-sm">{selectedStrategy.persona_name}</p>
                      <p className="text-xs text-muted-foreground">{selectedStrategy.voice_type} • {selectedStrategy.tone}</p>
                    </div>
                  </div>
                  <button className="text-xs font-semibold text-primary hover:text-primary/80 transition-colors">Change</button>
                </div>
              </section>
            )}

            {/* Automation Level */}
            <section className="bg-card rounded-xl p-5 shadow-sm border border-border">
              <h3 className="font-bold text-foreground mb-3 text-sm">Agent Autonomy Level</h3>
              <div className="grid grid-cols-3 gap-2 p-1 bg-muted rounded-lg">
                {automationLevels.map((level) => (
                  <button
                    key={level.level}
                    onClick={() => setAutomationLevel(level.level)}
                    className={cn(
                      'relative flex flex-col items-center justify-center py-2 rounded-md transition-all',
                      automationLevel === level.level
                        ? 'bg-card shadow-sm text-primary font-bold ring-1 ring-black/5 dark:ring-white/10'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <span className="text-sm">{level.level}</span>
                    <span className={cn(
                      'text-[10px]',
                      automationLevel === level.level ? 'text-primary/80' : 'opacity-70'
                    )}>
                      {level.name}
                    </span>
                    {automationLevel === level.level && (
                      <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                    )}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs text-center text-muted-foreground">
                {automationLevels.find(l => l.level === automationLevel)?.description}
              </p>
            </section>

            {/* Checklist */}
            <section>
              <h3 className="font-bold text-foreground mb-3 px-1 text-sm uppercase tracking-wide opacity-70">Call Checklist</h3>
              <div className="space-y-2">
                {checklist.map((item) => (
                  <label
                    key={item.id}
                    className="flex items-center p-3 bg-card rounded-xl border border-transparent hover:border-border transition-colors cursor-pointer group"
                  >
                    <input
                      type="checkbox"
                      checked={item.is_completed}
                      onChange={() => toggleChecklist(item.id)}
                      className="form-checkbox h-5 w-5 text-primary rounded border-border focus:ring-primary focus:ring-offset-0"
                    />
                    <span className={cn(
                      'ml-3 text-sm transition-colors',
                      item.is_completed
                        ? 'text-muted-foreground line-through decoration-muted-foreground opacity-70'
                        : 'text-foreground group-hover:text-foreground'
                    )}>
                      {item.text}
                    </span>
                  </label>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Footer CTA */}
      <footer className="fixed bottom-0 left-0 right-0 bg-card/90 backdrop-blur-xl border-t border-border p-4 pb-6 md:pb-4 z-50">
        <div className="flex gap-3 max-w-5xl mx-auto">
          <button className="p-4 rounded-2xl bg-muted text-muted-foreground hover:bg-muted/80 transition-colors">
            <span className="material-icons-round">edit_note</span>
          </button>
          <button
            onClick={handleStartCall}
            className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl py-4 px-6 font-bold text-lg shadow-lg shadow-emerald-500/30 flex items-center justify-center space-x-2 transform active:scale-[0.98] transition-all"
          >
            <span className="material-icons-round">phone_in_talk</span>
            <span>Good idea, Call now</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
