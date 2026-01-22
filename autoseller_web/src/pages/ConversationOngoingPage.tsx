import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '@/api/client';
import type { Conversation, Customer, CueResponse, CallPhase, AgentChatResponse } from '@/types';
import { cn } from '@/lib/utils';

const phaseOrder: CallPhase[] = ['opening', 'discovery', 'presentation', 'objection', 'closing'];

export function ConversationOngoingPage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const navigate = useNavigate();

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [messages, setMessages] = useState<{ role: 'agent' | 'customer'; content: string; emotion?: string }[]>([]);
  const [simulatedResponses, setSimulatedResponses] = useState<string[]>([]);
  const [cue, setCue] = useState<CueResponse | null>(null);
  const [agentResponse, setAgentResponse] = useState<AgentChatResponse | null>(null);
  const [countdown, setCountdown] = useState(3);
  const [callDuration, setCallDuration] = useState(0);
  const [currentPhase] = useState<CallPhase>('opening');
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const cueTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!conversationId) return;

    setLoading(true);
    Promise.all([
      api.getConversation(parseInt(conversationId)),
      api.getDemoMessages(),
      api.getSimulatedResponses(),
    ])
      .then(async ([c, demoMsgs, simResponses]) => {
        setConversation(c);
        setSimulatedResponses(simResponses);
        const cust = await api.getCustomer(c.customer_id);
        setCustomer(cust);

        // Initialize with demo messages from backend
        setMessages(demoMsgs.map(m => ({
          role: m.role,
          content: m.content,
          emotion: m.emotion,
        })));

        // Show cue for last customer message using agent API
        const lastCustomerMsg = demoMsgs.filter(m => m.role === 'customer').pop();
        if (lastCustomerMsg) {
          // Use agent API for smarter responses
          try {
            const agentResp = await api.agentChat({
              message: lastCustomerMsg.content,
              customer_id: c.customer_id,
              product_ids: c.product_ids,
              strategy_id: c.strategy_id || undefined,
              conversation_id: c.id,
            });
            setAgentResponse(agentResp);

            // Also set cue for UI compatibility
            setCue({
              cue_type: agentResp.detected_intent,
              trigger_reason: agentResp.reasoning.split(' | ')[0] || 'AI Analysis',
              suggested_response: agentResp.suggested_response,
              confidence: agentResp.confidence * 100,
              auto_play_seconds: 3,
            });
            setCountdown(3);
          } catch {
            // Fallback to basic cue API
            const cueResp = await api.getCue(c.id, lastCustomerMsg.content);
            setCue(cueResp);
            setCountdown(3);
          }
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));

    // Start call timer
    timerRef.current = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (cueTimerRef.current) clearInterval(cueTimerRef.current);
    };
  }, [conversationId]);

  // Countdown for cue
  useEffect(() => {
    if (!cue || countdown <= 0) return;

    cueTimerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Auto-send in L3 mode
          handleUseCue();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (cueTimerRef.current) clearInterval(cueTimerRef.current);
    };
  }, [cue]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleUseCue = () => {
    if (!cue) return;

    setMessages((prev) => [
      ...prev,
      { role: 'agent', content: cue.suggested_response },
    ]);
    setCue(null);

    // Simulate customer response after delay (for demo purposes)
    setTimeout(async () => {
      const randomMessage = simulatedResponses[Math.floor(Math.random() * simulatedResponses.length)] || "I'll think about it.";
      setMessages((prev) => [
        ...prev,
        { role: 'customer', content: randomMessage },
      ]);

      // Get new cue using agent API
      if (conversationId && conversation) {
        try {
          const agentResp = await api.agentChat({
            message: randomMessage,
            customer_id: conversation.customer_id,
            product_ids: conversation.product_ids,
            strategy_id: conversation.strategy_id || undefined,
            conversation_id: conversation.id,
          });
          setAgentResponse(agentResp);

          setCue({
            cue_type: agentResp.detected_intent,
            trigger_reason: agentResp.reasoning.split(' | ')[0] || 'AI Analysis',
            suggested_response: agentResp.suggested_response,
            confidence: agentResp.confidence * 100,
            auto_play_seconds: 3,
          });
          setCountdown(3);
        } catch {
          // Fallback to basic cue API
          const newCue = await api.getCue(parseInt(conversationId), randomMessage);
          setCue(newCue);
          setCountdown(3);
        }
      }
    }, 2000);
  };

  const handleEndCall = async () => {
    if (conversation) {
      await api.endCall(conversation.id);
      navigate(`/conversation/analyze/${conversation.id}`);
    }
  };

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    setMessages((prev) => [...prev, { role: 'agent', content: inputText }]);
    setInputText('');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="material-icons-round text-4xl text-muted-foreground animate-spin">sync</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <header className="bg-card shadow-sm z-20 px-4 md:px-8 pt-4 pb-3 border-b border-border flex-none">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-3">
              <button
                onClick={handleEndCall}
                className="p-1 rounded-full hover:bg-muted transition"
              >
                <span className="material-icons-round text-muted-foreground">arrow_back</span>
              </button>
              <div>
                <h1 className="text-sm font-semibold text-foreground leading-tight">Live: {customer?.name}</h1>
                <p className="text-xs text-muted-foreground">
                  Strategy: <span className="text-primary font-medium">Aggressive Growth</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-red-50 dark:bg-red-900/30 px-3 py-1 rounded-full border border-red-100 dark:border-red-900">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              <span className="text-xs font-mono font-medium text-red-600 dark:text-red-400">{formatDuration(callDuration)}</span>
            </div>
          </div>

          {/* Phase Indicator */}
          <div className="flex items-center justify-between gap-1 px-1">
            {phaseOrder.map((phase, idx) => {
              const phaseIdx = phaseOrder.indexOf(currentPhase);
              const isActive = idx === phaseIdx;
              const isComplete = idx < phaseIdx;
              return (
                <div
                  key={phase}
                  className={cn(
                    'h-1 flex-1 rounded-full transition-all',
                    isComplete
                      ? 'bg-primary'
                      : isActive
                      ? 'bg-amber-400 animate-pulse-slow'
                      : 'bg-muted'
                  )}
                />
              );
            })}
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground mt-1 px-1">
            <span>Open</span>
            <span className={cn(currentPhase === 'objection' && 'font-bold text-amber-500')}>Objection</span>
            <span>Close</span>
          </div>
        </div>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto no-scrollbar p-4 md:px-8 space-y-4 pb-48">
        <div className="max-w-4xl mx-auto">
          {/* Context Cards */}
          <div className="space-y-3 opacity-70">
            <div className="flex items-center justify-center">
              <span className="text-xs font-medium text-muted-foreground bg-muted px-3 py-1 rounded-full">Call Preparation</span>
            </div>
            <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-800/50 rounded-xl p-3 flex gap-3">
              <span className="material-icons-round text-orange-500 text-xl mt-0.5">history_edu</span>
              <p className="text-xs text-orange-800 dark:text-orange-200 leading-relaxed">
                <span className="font-bold">History:</span> Last call hung up immediately on{' '}
                <span className="bg-orange-200 dark:bg-orange-800 px-1 rounded text-[10px] uppercase font-bold">Male Voice</span>.
                System automatically switched to <span className="text-primary font-bold">Female Voice</span>.
              </p>
            </div>
            <div className="bg-primary/10 border border-primary/20 rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-icons-round text-primary text-xl">check_circle</span>
                <span className="text-xs font-medium text-primary">Context Loaded: Selling "SaaS Bundle A"</span>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="relative flex py-4 items-center">
            <div className="flex-grow border-t border-border"></div>
            <span className="flex-shrink-0 mx-4 text-muted-foreground text-[10px] uppercase tracking-wider">Conversation Begin</span>
            <div className="flex-grow border-t border-border"></div>
          </div>

          {/* Message Bubbles */}
          <div className="space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={cn('flex', msg.role === 'agent' ? 'justify-end' : 'justify-start')}>
                {msg.role === 'customer' && (
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold mr-2 self-end mb-1">
                    {customer?.name.split(' ').map(n => n[0]).join('')}
                  </div>
                )}
                <div
                  className={cn(
                    'max-w-[80%] md:max-w-[60%] relative',
                    msg.role === 'agent'
                      ? 'bg-primary text-primary-foreground rounded-2xl rounded-tr-sm px-4 py-3 shadow-md'
                      : msg.emotion === 'frustrated'
                      ? ''
                      : 'bg-card border border-border text-foreground rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm'
                  )}
                >
                  {msg.emotion === 'frustrated' && (
                    <div className="relative">
                      <div className="absolute -inset-1 bg-red-500/20 blur-md rounded-2xl animate-pulse"></div>
                      <div className="relative bg-card border border-red-200 dark:border-red-900/50 text-foreground rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
                        <p className="text-sm font-medium">
                          {msg.content.includes('waste') && (
                            <>
                              {msg.content.split('waste')[0]}
                              <span className="bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 px-1 rounded">waste my time</span>
                              {msg.content.split('waste my time')[1]}
                            </>
                          ) || msg.content}
                        </p>
                      </div>
                      <div className="absolute -top-3 left-0 bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                        <span className="material-icons-round text-[10px]">warning</span> Frustrated
                      </div>
                    </div>
                  )}
                  {msg.emotion !== 'frustrated' && (
                    <p className="text-sm">{msg.content}</p>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </main>

      {/* Sub-1s Cue Panel */}
      {cue && (
        <div className="absolute bottom-20 md:bottom-24 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:max-w-2xl z-30">
          <div className="bg-card rounded-2xl shadow-xl border border-primary/30 overflow-hidden ring-1 ring-primary/20 backdrop-blur-xl">
            <div className="bg-gradient-to-r from-primary/10 to-transparent p-3 flex justify-between items-center border-b border-border">
              <div className="flex items-center gap-2">
                <span className="material-icons-round text-primary text-base animate-spin" style={{ animationDuration: '3s' }}>smart_toy</span>
                <span className="text-xs font-bold text-primary tracking-wide uppercase">
                  {agentResponse ? `AI ${agentResponse.emotion_match}` : 'AI Rebuttal'} • {cue.trigger_reason}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {agentResponse && (
                  <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded">
                    {Math.round(agentResponse.confidence * 100)}% confident
                  </span>
                )}
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <span className="material-icons-round text-[10px]">timer</span>
                  <span>Auto-play in {countdown}s</span>
                </div>
              </div>
            </div>
            <div className="p-4">
              <p className="text-sm text-muted-foreground mb-1 text-xs uppercase tracking-wide font-semibold">Suggested Response:</p>
              <p className="text-base font-medium text-foreground leading-snug mb-2">
                "{cue.suggested_response}"
              </p>
              {agentResponse && (
                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-border">
                  <span className="text-[10px] text-muted-foreground">Intent:</span>
                  <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded capitalize">{agentResponse.detected_intent}</span>
                  <span className="text-[10px] text-muted-foreground ml-2">Next:</span>
                  <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded capitalize">{agentResponse.recommended_next_action.replace('_', ' ')}</span>
                </div>
              )}
            </div>
            <div className="relative h-12 flex">
              <div className="absolute bottom-0 left-0 h-1 bg-muted w-full z-0"></div>
              <div className="absolute bottom-0 left-0 h-1 bg-primary w-full z-10 animate-countdown origin-left"></div>
              <button
                onClick={() => setCue(null)}
                className="flex-1 flex items-center justify-center gap-2 text-muted-foreground hover:bg-muted border-r border-border z-20 text-sm font-medium transition"
              >
                <span className="material-icons-round text-sm">edit</span> Edit
              </button>
              <button
                onClick={handleUseCue}
                className="flex-[2] flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary z-20 text-sm font-bold transition group"
              >
                <span className="material-icons-round group-hover:scale-110 transition-transform">play_arrow</span>
                Use This (Space)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer Input */}
      <footer className="bg-card border-t border-border p-3 pb-6 md:pb-4 z-40">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <button className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-primary transition">
            <span className="material-icons-round">add</span>
          </button>
          <div className="flex-1 relative">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type or speak manually..."
              className="w-full bg-muted border-none rounded-full py-2.5 pl-4 pr-10 text-sm text-foreground focus:ring-2 focus:ring-ring placeholder-muted-foreground"
            />
            <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-primary transition">
              <span className="material-icons-round text-lg">mic</span>
            </button>
          </div>
          <button
            onClick={handleEndCall}
            className="w-10 h-10 rounded-full bg-red-500 text-white flex items-center justify-center shadow-lg shadow-red-500/30 hover:bg-red-600 transition transform active:scale-95"
          >
            <span className="material-icons-round text-xl">call_end</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
